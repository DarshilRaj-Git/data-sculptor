import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Datasets
export const getDatasets = () => api.get('/datasets');
export const getDataset = (id) => api.get(`/datasets/${id}`);
export const getDatasetStats = (id) => api.get(`/datasets/${id}/stats`);

// Upload
export const uploadFile = (formData) => {
  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Insights
export const getInsights = (datasetId) => {
  if (datasetId) {
    return api.get(`/insights/${datasetId}`);
  }
  return api.get('/insights');
};

// Forecasts
export const getForecasts = (datasetId) => {
  if (datasetId) {
    return api.get(`/forecasts/${datasetId}`);
  }
  return api.get('/forecasts');
};

// Alerts
export const getAlerts = (datasetId) => {
  if (datasetId) {
    return api.get(`/alerts/${datasetId}`);
  }
  return api.get('/alerts');
};

export const markAlertAsRead = (id) => api.put(`/alerts/${id}/read`);

// Reports
export const downloadPDFReport = (datasetId) => {
  return api.get(`/reports/pdf/${datasetId}`, {
    responseType: 'blob',
  });
};

export const downloadExcelReport = (datasetId) => {
  return api.get(`/reports/excel/${datasetId}`, {
    responseType: 'blob',
  });
};

// Chat
export const sendChatMessage = (message, datasetId) => {
  return api.post('/chat', { message, datasetId });
};

// Health check
export const checkHealth = () => api.get('/health');

export default api;
