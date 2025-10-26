import express from 'express';
import { executeQuery } from '../database/init.js';

const router = express.Router();

// Get all datasets
router.get('/', async (req, res) => {
  try {
    const datasets = executeQuery('SELECT * FROM datasets ORDER BY upload_date DESC');
    res.json({ success: true, datasets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get specific dataset
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const datasets = executeQuery('SELECT * FROM datasets WHERE id = ?', [id]);
    
    if (datasets.length === 0) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    // Get cached data
    const cache = executeQuery(
      'SELECT data_value FROM data_cache WHERE dataset_id = ? AND data_key = ?',
      [id, 'cleaned_data']
    );

    const data = cache.length > 0 ? JSON.parse(cache[0].data_value) : [];

    res.json({
      success: true,
      dataset: datasets[0],
      data: data,
      preview: data.slice(0, 100)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dataset statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get cached data
    const cache = executeQuery(
      'SELECT data_value FROM data_cache WHERE dataset_id = ? AND data_key = ?',
      [id, 'cleaned_data']
    );

    if (cache.length === 0) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const data = JSON.parse(cache[0].data_value);
    
    // Calculate basic statistics
    const stats = {
      totalRows: data.length,
      columns: Object.keys(data[0] || {}),
      columnStats: {}
    };

    // Calculate stats for each numeric column
    Object.keys(data[0] || {}).forEach(column => {
      const values = data.map(row => row[column]).filter(v => !isNaN(v) && v !== null);
      
      if (values.length > 0) {
        const numericValues = values.map(Number);
        stats.columnStats[column] = {
          count: values.length,
          sum: numericValues.reduce((a, b) => a + b, 0),
          avg: numericValues.reduce((a, b) => a + b, 0) / values.length,
          min: Math.min(...numericValues),
          max: Math.max(...numericValues)
        };
      }
    });

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
