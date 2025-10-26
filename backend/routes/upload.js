import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import csv from 'csv-parser';
import ExcelJS from 'exceljs'; // ✅ replaced xlsx
import { executeQuery, executeUpdate, saveDatabase } from '../database/init.js';
import { analyzeData } from '../services/insights.js';
import { generateForecasts } from '../services/forecasts.js';
import { checkAlerts } from '../services/alerts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  },
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Parse CSV file
async function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

// ✅ Secure Excel parser using ExcelJS
async function parseExcel(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.worksheets[0];
  const data = [];

  // Get headers
  const headers = worksheet.getRow(1).values.slice(1);

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber !== 1) {
      const rowData = {};
      row.values.slice(1).forEach((value, i) => {
        rowData[headers[i] || `Column${i + 1}`] = value ?? 'N/A';
      });
      data.push(rowData);
    }
  });

  return data;
}

// Clean data: remove duplicates and handle missing values
function cleanData(data) {
  const seen = new Set();
  const cleaned = data.filter(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  cleaned.forEach(row => {
    Object.keys(row).forEach(key => {
      if (row[key] === null || row[key] === undefined || row[key] === '') {
        const otherValues = cleaned.map(r => r[key]).filter(v => v !== null && v !== undefined && v !== '');
        if (otherValues.length > 0 && !isNaN(otherValues[0])) {
          row[key] = 0;
        } else {
          row[key] = 'N/A';
        }
      }
    });
  });

  return cleaned;
}

// Upload endpoint
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const fileExt = path.extname(fileName).toLowerCase();

    // Parse file based on extension
    let data;
    if (fileExt === '.csv') {
      data = await parseCSV(filePath);
    } else if (fileExt === '.xlsx' || fileExt === '.xls') {
      data = await parseExcel(filePath); // ✅ now uses ExcelJS
    } else {
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    // Clean data
    const cleanedData = cleanData(data);

    // Save dataset metadata
    const sql = `
      INSERT INTO datasets (name, file_path, rows_count, columns_count, file_size)
      VALUES (?, ?, ?, ?, ?)
    `;
    executeUpdate(sql, [
      fileName,
      filePath,
      cleanedData.length,
      Object.keys(cleanedData[0] || {}).length,
      req.file.size
    ]);

    const datasets = executeQuery('SELECT * FROM datasets ORDER BY id DESC LIMIT 1');
    const datasetId = datasets[0].id;

    // Cache cleaned data
    executeUpdate(
      'INSERT INTO data_cache (dataset_id, data_key, data_value) VALUES (?, ?, ?)',
      [datasetId, 'cleaned_data', JSON.stringify(cleanedData)]
    );

    // Generate analytics
    await analyzeData(datasetId, cleanedData);
    await generateForecasts(datasetId, cleanedData);
    await checkAlerts(datasetId, cleanedData);

    res.json({
      success: true,
      message: 'File uploaded and processed successfully',
      dataset: {
        id: datasetId,
        name: fileName,
        rows: cleanedData.length,
        columns: Object.keys(cleanedData[0] || {}).length,
        preview: cleanedData.slice(0, 10)
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Failed to process file',
      message: error.message
    });
  }
});

export default router;
