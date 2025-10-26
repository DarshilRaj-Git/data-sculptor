import express from 'express';
import { executeQuery } from '../database/init.js';

const router = express.Router();

// Chat with your data endpoint
router.post('/', async (req, res) => {
  try {
    const { message, datasetId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get dataset data
    let data = [];
    if (datasetId) {
      const cache = executeQuery(
        'SELECT data_value FROM data_cache WHERE dataset_id = ? AND data_key = ?',
        [datasetId, 'cleaned_data']
      );
      data = cache.length > 0 ? JSON.parse(cache[0].data_value) : [];
    }

    // Simple NLP-like parsing
    const lowerMessage = message.toLowerCase();
    let response = { type: 'text', content: '' };

    // Handle common queries
    if (lowerMessage.includes('top') && lowerMessage.includes('product')) {
      // Extract number if mentioned
      const numberMatch = lowerMessage.match(/top (\d+)/);
      const topN = numberMatch ? parseInt(numberMatch[1]) : 5;
      
      if (data.length > 0 && data[0].revenue !== undefined) {
        const sorted = [...data].sort((a, b) => (b.revenue || 0) - (a.revenue || 0));
        const topProducts = sorted.slice(0, topN);
        
        response.type = 'chart';
        response.content = {
          chartType: 'bar',
          title: `Top ${topN} Products by Revenue`,
          data: topProducts.map(p => ({
            label: p.product || p.name || 'Unknown',
            value: p.revenue || 0
          }))
        };
      } else {
        response.content = 'I need revenue data to show top products.';
      }
    } else if (lowerMessage.includes('total') && (lowerMessage.includes('sales') || lowerMessage.includes('revenue'))) {
      const revenueKey = data.length > 0 && data[0].revenue !== undefined ? 'revenue' : 
                         data.length > 0 && data[0].sales !== undefined ? 'sales' : null;
      
      if (revenueKey) {
        const total = data.reduce((sum, row) => sum + (parseFloat(row[revenueKey]) || 0), 0);
        response.content = `The total ${revenueKey} is $${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
      } else {
        response.content = 'I couldn\'t find sales or revenue data in the dataset.';
      }
    } else if (lowerMessage.includes('average') || lowerMessage.includes('mean')) {
      if (data.length > 0) {
        const numericColumns = Object.keys(data[0]).filter(key => !isNaN(data[0][key]));
        if (numericColumns.length > 0) {
          const col = numericColumns[0];
          const avg = data.reduce((sum, row) => sum + (parseFloat(row[col]) || 0), 0) / data.length;
          response.content = `The average ${col} is ${avg.toFixed(2)}.`;
        } else {
          response.content = 'No numeric columns found for calculating average.';
        }
      }
    } else if (lowerMessage.includes('how many') || lowerMessage.includes('count')) {
      response.content = `The dataset contains ${data.length} rows.`;
    } else if (lowerMessage.includes('columns') || lowerMessage.includes('fields')) {
      if (data.length > 0) {
        const columns = Object.keys(data[0]).join(', ');
        response.content = `The dataset has these columns: ${columns}`;
      }
    } else if (lowerMessage.includes('summary') || lowerMessage.includes('overview')) {
      if (data.length > 0) {
        const columns = Object.keys(data[0]);
        response.content = `Dataset summary: ${data.length} rows with ${columns.length} columns (${columns.join(', ')}).`;
      }
    } else {
      response.content = 'I can help you analyze your data! Try asking:\n' +
                        '• "Show me the top 5 products by revenue"\n' +
                        '• "What is the total sales?"\n' +
                        '• "How many rows are in the dataset?"\n' +
                        '• "What columns are available?"';
    }

    res.json({ success: true, response });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
