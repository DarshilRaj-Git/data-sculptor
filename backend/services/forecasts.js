import { executeUpdate } from '../database/init.js';
import * as stats from 'simple-statistics';

// Generate forecasts using linear regression and moving averages
export async function generateForecasts(datasetId, data) {
  try {
    if (!data || data.length < 5) {
      console.log('Not enough data for forecasting');
      return;
    }

    const columns = Object.keys(data[0]);
    const numericColumns = columns.filter(col => {
      return data.every(row => row[col] === null || row[col] === undefined || !isNaN(row[col]));
    });

    // Find date column (if exists)
    const dateColumns = columns.filter(col => 
      col.toLowerCase().includes('date') || 
      col.toLowerCase().includes('month') || 
      col.toLowerCase().includes('period')
    );

    for (const column of numericColumns) {
      const values = data.map(row => parseFloat(row[column]) || 0).filter(v => !isNaN(v));
      
      if (values.length < 5) continue;

      // Linear Regression Forecast
      const points = values.map((value, index) => [index, value]);
      
      try {
        const regression = stats.linearRegression(points);
        const regressionLine = stats.linearRegressionLine(regression);

        // Forecast next 3 periods
        const nextPeriods = ['Next Month', 'Next Quarter', 'Next 6 Months'];
        const forecastSteps = [1, 3, 6];

        for (let i = 0; i < forecastSteps.length; i++) {
          const step = forecastSteps[i];
          const predictedValue = regressionLine(values.length + step);
          
          // Calculate confidence based on R-squared
          const rSquared = stats.rSquared(points, regressionLine);
          const confidence = Math.max(0, Math.min(1, rSquared)) * 100;

          executeUpdate(
            'INSERT INTO forecasts (dataset_id, category, period, predicted_value, confidence) VALUES (?, ?, ?, ?, ?)',
            [datasetId, column, nextPeriods[i], predictedValue, confidence]
          );
        }

        // Moving Average Forecast
        const windowSize = Math.min(3, Math.floor(values.length / 3));
        if (windowSize >= 2) {
          const recentValues = values.slice(-windowSize);
          const movingAvg = stats.mean(recentValues);

          executeUpdate(
            'INSERT INTO forecasts (dataset_id, category, period, predicted_value, confidence) VALUES (?, ?, ?, ?, ?)',
            [datasetId, `${column}_MA`, 'Moving Average Forecast', movingAvg, 75]
          );
        }

      } catch (error) {
        console.error(`Error forecasting ${column}:`, error.message);
      }
    }

    console.log(`✅ Generated forecasts for dataset ${datasetId}`);

  } catch (error) {
    console.error('Error generating forecasts:', error);
    throw error;
  }
}

// Simple exponential smoothing
export function exponentialSmoothing(data, alpha = 0.3) {
  if (data.length === 0) return [];
  
  const smoothed = [data[0]];
  for (let i = 1; i < data.length; i++) {
    smoothed[i] = alpha * data[i] + (1 - alpha) * smoothed[i - 1];
  }
  
  return smoothed;
}

// Detect seasonality
export function detectSeasonality(data, period = 12) {
  if (data.length < period * 2) return false;
  
  const chunks = [];
  for (let i = 0; i < Math.floor(data.length / period); i++) {
    chunks.push(data.slice(i * period, (i + 1) * period));
  }
  
  // Simple correlation check between periods
  const correlations = [];
  for (let i = 1; i < chunks.length; i++) {
    let correlation = 0;
    for (let j = 0; j < period && j < chunks[i].length; j++) {
      correlation += Math.abs(chunks[0][j] - chunks[i][j]);
    }
    correlations.push(correlation / period);
  }
  
  const avgCorrelation = stats.mean(correlations);
  return avgCorrelation < stats.standardDeviation(data) * 0.5;
}
