import express from 'express';
import { executeQuery, executeUpdate } from '../database/init.js';

const router = express.Router();

// Get alerts for a dataset
router.get('/:datasetId', async (req, res) => {
  try {
    const { datasetId } = req.params;
    const alerts = executeQuery(
      'SELECT * FROM alerts WHERE dataset_id = ? ORDER BY created_at DESC',
      [datasetId]
    );
    
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all alerts
router.get('/', async (req, res) => {
  try {
    const alerts = executeQuery(
      'SELECT a.*, d.name as dataset_name FROM alerts a JOIN datasets d ON a.dataset_id = d.id ORDER BY a.created_at DESC'
    );
    
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark alert as read
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    executeUpdate('UPDATE alerts SET is_read = 1 WHERE id = ?', [id]);
    
    res.json({ success: true, message: 'Alert marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
