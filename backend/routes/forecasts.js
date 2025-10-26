import express from 'express';
import { executeQuery } from '../database/init.js';

const router = express.Router();

// Get forecasts for a dataset
router.get('/:datasetId', async (req, res) => {
  try {
    const { datasetId } = req.params;
    const forecasts = executeQuery(
      'SELECT * FROM forecasts WHERE dataset_id = ? ORDER BY period ASC',
      [datasetId]
    );
    
    res.json({ success: true, forecasts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all forecasts
router.get('/', async (req, res) => {
  try {
    const forecasts = executeQuery(
      'SELECT f.*, d.name as dataset_name FROM forecasts f JOIN datasets d ON f.dataset_id = d.id ORDER BY f.created_at DESC'
    );
    
    res.json({ success: true, forecasts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
