import { executeUpdate } from '../database/init.js';
import * as stats from 'simple-statistics';

// Analyze data and generate insights
export async function analyzeData(datasetId, data) {
  try {
    if (!data || data.length === 0) {
      return;
    }

    const insights = [];
    const columns = Object.keys(data[0]);

    // Identify numeric columns
    const numericColumns = columns.filter(col => {
      return data.every(row => row[col] === null || row[col] === undefined || !isNaN(row[col]));
    });

    // Analyze each numeric column
    for (const column of numericColumns) {
      const values = data.map(row => parseFloat(row[column]) || 0).filter(v => v !== 0);
      
      if (values.length < 2) continue;

      // Calculate statistics
      const mean = stats.mean(values);
      const stdDev = stats.standardDeviation(values);
      const min = Math.min(...values);
      const max = Math.max(...values);

      // Trend analysis (if data has time series)
      if (values.length > 10) {
        const recent = values.slice(-Math.floor(values.length / 3));
        const older = values.slice(0, Math.floor(values.length / 3));
        
        const recentMean = stats.mean(recent);
        const olderMean = stats.mean(older);
        const change = ((recentMean - olderMean) / olderMean) * 100;

        if (Math.abs(change) > 10) {
          const direction = change > 0 ? 'increased' : 'decreased';
          const severity = Math.abs(change) > 20 ? 'high' : 'medium';
          
          insights.push({
            type: 'trend',
            message: `${column} has ${direction} by ${Math.abs(change).toFixed(1)}% recently. ${change > 0 ? 'This is a positive trend!' : 'Consider investigating the decline.'}`,
            severity: severity
          });
        }
      }

      // Detect outliers
      const outliers = values.filter(v => Math.abs(v - mean) > 2 * stdDev);
      if (outliers.length > 0) {
        insights.push({
          type: 'anomaly',
          message: `Found ${outliers.length} outlier(s) in ${column}. These values deviate significantly from the average.`,
          severity: 'warning'
        });
      }

      // Performance insights
      if (column.toLowerCase().includes('revenue') || column.toLowerCase().includes('sales')) {
        const total = values.reduce((a, b) => a + b, 0);
        insights.push({
          type: 'performance',
          message: `Total ${column}: $${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}. Average per entry: $${mean.toFixed(2)}.`,
          severity: 'info'
        });
      }

      // Profit margin analysis
      if (column.toLowerCase().includes('profit')) {
        if (mean < 0) {
          insights.push({
            type: 'alert',
            message: `Warning: Average profit is negative (${mean.toFixed(2)}). Immediate action required!`,
            severity: 'high'
          });
        } else if (mean < 5) {
          insights.push({
            type: 'recommendation',
            message: `Profit margins are low (${mean.toFixed(2)}%). Consider cost optimization strategies.`,
            severity: 'medium'
          });
        }
      }
    }

    // Category analysis (for categorical columns)
    const categoricalColumns = columns.filter(col => !numericColumns.includes(col));
    for (const column of categoricalColumns) {
      const uniqueValues = [...new Set(data.map(row => row[column]))];
      
      if (uniqueValues.length > 1 && uniqueValues.length < 20) {
        // Find most common category
        const counts = {};
        data.forEach(row => {
          counts[row[column]] = (counts[row[column]] || 0) + 1;
        });
        
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        const topCategory = sorted[0];
        
        insights.push({
          type: 'category_analysis',
          message: `Most common ${column}: "${topCategory[0]}" (${((topCategory[1] / data.length) * 100).toFixed(1)}% of total).`,
          severity: 'info'
        });
      }
    }

    // Data quality insights
    const missingDataCounts = columns.map(col => {
      const missing = data.filter(row => row[col] === null || row[col] === undefined || row[col] === '' || row[col] === 'N/A').length;
      return { column: col, missing };
    }).filter(item => item.missing > 0);

    if (missingDataCounts.length > 0) {
      const totalMissing = missingDataCounts.reduce((sum, item) => sum + item.missing, 0);
      insights.push({
        type: 'data_quality',
        message: `Data quality note: ${totalMissing} missing values found across ${missingDataCounts.length} columns.`,
        severity: 'warning'
      });
    }

    // Save insights to database
    for (const insight of insights) {
      executeUpdate(
        'INSERT INTO insights (dataset_id, type, message, severity) VALUES (?, ?, ?, ?)',
        [datasetId, insight.type, insight.message, insight.severity]
      );
    }

    console.log(`✅ Generated ${insights.length} insights for dataset ${datasetId}`);
    return insights;

  } catch (error) {
    console.error('Error analyzing data:', error);
    throw error;
  }
}

// Generate business recommendations
export function generateRecommendations(data) {
  const recommendations = [];

  // Revenue optimization
  if (data.some(row => row.revenue)) {
    const avgRevenue = data.reduce((sum, row) => sum + (parseFloat(row.revenue) || 0), 0) / data.length;
    recommendations.push({
      title: 'Revenue Optimization',
      message: `Focus on high-revenue products. Current average: $${avgRevenue.toFixed(2)}`,
      priority: 'high'
    });
  }

  return recommendations;
}
