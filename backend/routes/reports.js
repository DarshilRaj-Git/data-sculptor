import express from 'express';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { executeQuery } from '../database/init.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// Generate PDF report
router.get('/pdf/:datasetId', async (req, res) => {
  try {
    const { datasetId } = req.params;
    
    // Get dataset info
    const datasets = executeQuery('SELECT * FROM datasets WHERE id = ?', [datasetId]);
    if (datasets.length === 0) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    const dataset = datasets[0];

    // Get insights
    const insights = executeQuery(
      'SELECT * FROM insights WHERE dataset_id = ? ORDER BY severity DESC',
      [datasetId]
    );

    // Get forecasts
    const forecasts = executeQuery(
      'SELECT * FROM forecasts WHERE dataset_id = ? LIMIT 10',
      [datasetId]
    );

    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-${dataset.name}.pdf`);
    
    doc.pipe(res);

    // Title
    doc.fontSize(24).text('Data Sculptor Business Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Dataset: ${dataset.name}`, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(2);

    // Dataset Overview
    doc.fontSize(16).text('Dataset Overview');
    doc.fontSize(12);
    doc.text(`Rows: ${dataset.rows_count}`);
    doc.text(`Columns: ${dataset.columns_count}`);
    doc.text(`Upload Date: ${new Date(dataset.upload_date).toLocaleDateString()}`);
    doc.moveDown();

    // Insights Section
    doc.fontSize(16).text('Key Insights');
    doc.fontSize(12);
    if (insights.length > 0) {
      insights.forEach((insight, idx) => {
        doc.text(`${idx + 1}. [${insight.severity.toUpperCase()}] ${insight.message}`);
      });
    } else {
      doc.text('No insights generated yet.');
    }
    doc.moveDown();

    // Forecasts Section
    doc.fontSize(16).text('Forecasts');
    doc.fontSize(12);
    if (forecasts.length > 0) {
      forecasts.forEach((forecast, idx) => {
        doc.text(`${idx + 1}. ${forecast.category} - ${forecast.period}: ${forecast.predicted_value.toFixed(2)}`);
      });
    } else {
      doc.text('No forecasts available.');
    }
    doc.moveDown();

    // Summary
    doc.fontSize(16).text('Summary');
    doc.fontSize(12);
    doc.text('This report provides an overview of your business data. Regular analysis helps identify trends and opportunities for growth.');

    doc.end();

  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate Excel report
router.get('/excel/:datasetId', async (req, res) => {
  try {
    const { datasetId } = req.params;
    
    // Get dataset info
    const datasets = executeQuery('SELECT * FROM datasets WHERE id = ?', [datasetId]);
    if (datasets.length === 0) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    const dataset = datasets[0];

    // Get data from cache
    const cache = executeQuery(
      'SELECT data_value FROM data_cache WHERE dataset_id = ? AND data_key = ?',
      [datasetId, 'cleaned_data']
    );
    const data = cache.length > 0 ? JSON.parse(cache[0].data_value) : [];

    // Get insights
    const insights = executeQuery(
      'SELECT * FROM insights WHERE dataset_id = ?',
      [datasetId]
    );

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    
    // Data sheet
    const dataSheet = workbook.addWorksheet('Data');
    if (data.length > 0) {
      const columns = Object.keys(data[0]).map(key => ({ header: key, key: key, width: 15 }));
      dataSheet.columns = columns;
      dataSheet.addRows(data);
    }

    // Insights sheet
    const insightsSheet = workbook.addWorksheet('Insights');
    insightsSheet.columns = [
      { header: 'Type', key: 'type', width: 15 },
      { header: 'Message', key: 'message', width: 50 },
      { header: 'Severity', key: 'severity', width: 12 }
    ];
    insightsSheet.addRows(insights);

    // Send file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=report-${dataset.name}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Excel generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
