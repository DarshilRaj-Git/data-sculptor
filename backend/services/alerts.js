import { executeUpdate } from '../database/init.js';
import * as stats from 'simple-statistics';

// Check for alerts based on thresholds and patterns
export async function checkAlerts(datasetId, data) {
  try {
    if (!data || data.length === 0) {
      return;
    }

    const alerts = [];
    const columns = Object.keys(data[0]);

    // Identify numeric columns
    const numericColumns = columns.filter(col => {
      return data.every(row => row[col] === null || row[col] === undefined || !isNaN(row[col]));
    });

    for (const column of numericColumns) {
      const values = data.map(row => parseFloat(row[column]) || 0).filter(v => !isNaN(v));
      
      if (values.length < 2) continue;

      const mean = stats.mean(values);
      const stdDev = stats.standardDeviation(values);
      const latest = values[values.length - 1];

      // Profit alerts
      if (column.toLowerCase().includes('profit')) {
        if (latest < 0) {
          alerts.push({
            type: 'profit_negative',
            message: `⚠️ Alert: ${column} is negative (${latest.toFixed(2)}). Immediate attention required!`,
            threshold: 0,
            severity: 'urgent'
          });
        } else if (latest < mean * 0.5) {
          alerts.push({
            type: 'profit_low',
            message: `⚠️ ${column} dropped below 50% of average. Current: ${latest.toFixed(2)}, Average: ${mean.toFixed(2)}`,
            threshold: mean * 0.5,
            severity: 'warning'
          });
        }
      }

      // Revenue/Sales alerts
      if (column.toLowerCase().includes('revenue') || column.toLowerCase().includes('sales')) {
        if (values.length >= 2) {
          const previous = values[values.length - 2];
          const change = ((latest - previous) / previous) * 100;

          if (change < -15) {
            alerts.push({
              type: 'sales_drop',
              message: `📉 ${column} dropped by ${Math.abs(change).toFixed(1)}% from previous period. Consider marketing initiatives.`,
              threshold: -15,
              severity: 'warning'
            });
          } else if (change > 20) {
            alerts.push({
              type: 'sales_spike',
              message: `📈 Great news! ${column} increased by ${change.toFixed(1)}%. Maintain this momentum!`,
              threshold: 20,
              severity: 'good'
            });
          }
        }
      }

      // Inventory/Stock alerts
      if (column.toLowerCase().includes('stock') || column.toLowerCase().includes('inventory')) {
        const threshold = mean * 0.3;
        if (latest < threshold) {
          alerts.push({
            type: 'stock_low',
            message: `📦 Low stock alert: ${column} is ${latest.toFixed(0)} units. Recommended reorder threshold: ${threshold.toFixed(0)}`,
            threshold: threshold,
            severity: 'warning'
          });
        }
      }

      // Expense alerts
      if (column.toLowerCase().includes('expense') || column.toLowerCase().includes('cost')) {
        if (values.length >= 2) {
          const previous = values[values.length - 2];
          const change = ((latest - previous) / previous) * 100;

          if (change > 20) {
            alerts.push({
              type: 'expense_spike',
              message: `💰 ${column} increased by ${change.toFixed(1)}%. Review spending patterns to optimize costs.`,
              threshold: 20,
              severity: 'warning'
            });
          }
        }
      }

      // Anomaly detection
      const zScore = Math.abs((latest - mean) / stdDev);
      if (zScore > 2.5) {
        alerts.push({
          type: 'anomaly',
          message: `🔍 Unusual value detected in ${column}: ${latest.toFixed(2)}. This deviates significantly from normal patterns.`,
          threshold: 2.5,
          severity: 'info'
        });
      }
    }

    // Data completeness alerts
    const missingPercentage = (data.filter(row => 
      Object.values(row).some(val => val === null || val === undefined || val === '' || val === 'N/A')
    ).length / data.length) * 100;

    if (missingPercentage > 10) {
      alerts.push({
        type: 'data_quality',
        message: `📊 ${missingPercentage.toFixed(1)}% of records have missing data. Consider data quality improvements.`,
        threshold: 10,
        severity: 'warning'
      });
    }

    // Save alerts to database
    for (const alert of alerts) {
      executeUpdate(
        'INSERT INTO alerts (dataset_id, alert_type, message, threshold, severity) VALUES (?, ?, ?, ?, ?)',
        [datasetId, alert.type, alert.message, alert.threshold || 0, alert.severity]
      );
    }

    console.log(`✅ Generated ${alerts.length} alerts for dataset ${datasetId}`);
    return alerts;

  } catch (error) {
    console.error('Error checking alerts:', error);
    throw error;
  }
}

// Get alert severity color
export function getAlertColor(severity) {
  const colors = {
    urgent: '#DC2626',
    warning: '#F59E0B',
    info: '#3B82F6',
    good: '#10B981'
  };
  return colors[severity] || colors.info;
}
