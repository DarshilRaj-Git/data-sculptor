import express from 'express';
import { executeQuery } from '../database/init.js';

const router = express.Router();

// Get insights for a dataset
router.get('/:datasetId', async (req, res) => {
  try {
    const { datasetId } = req.params;
    const insights = executeQuery(
      'SELECT * FROM insights WHERE dataset_id = ? ORDER BY created_at DESC',
      [datasetId]
    );
    
    res.json({ success: true, insights });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all insights
router.get('/', async (req, res) => {
  try {
    const insights = executeQuery(
      'SELECT i.*, d.name as dataset_name FROM insights i JOIN datasets d ON i.dataset_id = d.id ORDER BY i.created_at DESC'
    );
    
    res.json({ success: true, insights });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
