# Data Sculptor - Smart Business Analytics App

Transform raw data (CSV/Excel) into interactive dashboards, AI insights, smart alerts, and forecasts — completely offline and with no coding knowledge required.

## Features

### Core Functionality
- **📤 Data Upload**: Drag & drop CSV/Excel files with automatic parsing and cleaning
- **🤖 AI Insights**: Automated trend detection, anomaly detection, and business recommendations
- **📈 Forecasts**: Predictive analytics using linear regression and moving averages
- **🔔 Smart Alerts**: Real-time monitoring with threshold-based notifications
- **📊 Interactive Dashboard**: KPIs, charts, and visualizations
- **📄 Report Generation**: Export to PDF and Excel formats
- **💬 Chat with Data**: Natural language interface to query your data
- **📡 Offline Mode**: Complete offline functionality with local SQLite storage

### Unique Features
1. **Business Health Meter**: Visual gauge showing overall business performance (0-100%)
2. **Chat Assistant**: Ask questions like "Show me top 5 products by revenue"
3. **Theme Personalization**: Choose from Corporate, Vibrant, or Dark themes
4. **Dark Mode**: Full dark mode support
5. **Smart Data Cleaning**: Automatic duplicate removal and missing value handling

## Tech Stack

### Backend
- **Node.js** + **Express**: REST API server
- **SQLite** (sql.js): Local database for offline storage
- **CSV-Parser** + **XLSX**: File parsing
- **PDFKit** + **ExcelJS**: Report generation
- **Simple-Statistics**: ML forecasting algorithms

### Frontend
- **React** + **Vite**: Modern UI framework
- **Tailwind CSS**: Responsive styling
- **Chart.js**: Data visualization
- **React Router**: Navigation
- **Axios**: API communication
- **React-Dropzone**: File upload

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Quick Start

1. **Install Backend Dependencies**
```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**
```bash
cd frontend
npm install
```

3. **Start Backend Server**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

4. **Start Frontend (in a new terminal)**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

5. **Access the Application**
Open your browser and navigate to `http://localhost:3000`

## Usage Guide

### 1. Upload Data
- Navigate to "Upload Data" page
- Drag and drop a CSV or Excel file (or click to browse)
- Wait for processing (automatic cleaning, insights, and forecasts generation)
- View the data preview

### 2. View Dashboard
- See KPIs: Total datasets, insights, alerts
- Check Business Health Meter score
- Review recent insights and active alerts
- Use quick action buttons

### 3. Explore Insights
- Filter by dataset or severity
- View AI-generated trends, anomalies, and recommendations
- Color-coded severity indicators (high, medium, info)

### 4. Check Forecasts
- View predictions for next month, quarter, and 6 months
- See confidence scores for each forecast
- Interactive charts for trend visualization

### 5. Generate Reports
- Select a dataset
- Download as PDF (executive summary) or Excel (full data)
- Reports include all insights and forecasts

### 6. Chat with Data
- Select a dataset
- Ask questions in natural language
- Get instant answers and charts
- Try quick questions for examples

### 7. Customize Settings
- Toggle dark mode
- Change theme (Corporate, Vibrant, Dark)
- Check offline status
- Manage local storage

## Sample Data

A sample CSV file (`sample_data.csv`) is included in the root directory with:
- Product names
- Revenue, profit, expenses
- Stock levels
- Categories

Use this file to test the application features.

## Project Structure

```
Data Sculptor/
├── backend/
│   ├── database/
│   │   └── init.js              # Database initialization
│   ├── routes/
│   │   ├── upload.js            # File upload endpoint
│   │   ├── datasets.js          # Dataset management
│   │   ├── insights.js          # Insights API
│   │   ├── forecasts.js         # Forecasts API
│   │   ├── alerts.js            # Alerts API
│   │   ├── reports.js           # Report generation
│   │   └── chat.js              # Chat interface
│   ├── services/
│   │   ├── insights.js          # AI insights engine
│   │   ├── forecasts.js         # Forecasting algorithms
│   │   └── alerts.js            # Alert detection
│   ├── server.js                # Main Express server
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx       # Main layout with sidebar
│   │   │   ├── Chart.jsx        # Chart wrapper component
│   │   │   └── BusinessHealthMeter.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Home dashboard
│   │   │   ├── Upload.jsx       # File upload page
│   │   │   ├── Insights.jsx     # AI insights page
│   │   │   ├── Forecasts.jsx    # Forecasts page
│   │   │   ├── Reports.jsx      # Reports page
│   │   │   ├── Chat.jsx         # Chat interface
│   │   │   └── Settings.jsx     # Settings page
│   │   ├── utils/
│   │   │   └── api.js           # API client
│   │   ├── App.jsx              # Main app component
│   │   └── main.jsx             # Entry point
│   └── package.json
│
└── sample_data.csv              # Sample dataset for testing
```

## API Endpoints

### Datasets
- `GET /api/datasets` - Get all datasets
- `GET /api/datasets/:id` - Get specific dataset
- `GET /api/datasets/:id/stats` - Get dataset statistics

### Upload
- `POST /api/upload` - Upload and process file

### Insights
- `GET /api/insights` - Get all insights
- `GET /api/insights/:datasetId` - Get insights for dataset

### Forecasts
- `GET /api/forecasts` - Get all forecasts
- `GET /api/forecasts/:datasetId` - Get forecasts for dataset

### Alerts
- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/:datasetId` - Get alerts for dataset
- `PUT /api/alerts/:id/read` - Mark alert as read

### Reports
- `GET /api/reports/pdf/:datasetId` - Download PDF report
- `GET /api/reports/excel/:datasetId` - Download Excel report

### Chat
- `POST /api/chat` - Send chat message

### Health
- `GET /api/health` - Check server status

## Features in Detail

### AI Insights Engine
- **Trend Analysis**: Detects increases/decreases over time
- **Outlier Detection**: Identifies unusual values using statistical methods
- **Performance Metrics**: Calculates totals, averages, and summaries
- **Category Analysis**: Finds most common categories
- **Data Quality**: Reports missing values and completeness

### Forecasting Module
- **Linear Regression**: Predicts future values based on trends
- **Moving Average**: Smooths data for better predictions
- **Confidence Scores**: R-squared based reliability indicators
- **Multi-period**: Next month, quarter, and 6-month forecasts

### Alert System
- **Profit Monitoring**: Alerts for negative or low profits
- **Sales Tracking**: Detects significant drops or spikes
- **Inventory Alerts**: Low stock warnings
- **Expense Monitoring**: Unusual cost increases
- **Anomaly Detection**: Statistical outlier identification

### Business Health Meter
Calculates a 0-100% score based on:
- Critical alert count (negative impact)
- Warning alert count (moderate impact)
- Positive insights (bonus points)
- Color-coded: Green (80+), Yellow (60-79), Orange (40-59), Red (<40)

## Offline Mode

The application works completely offline after initial setup:
- All data stored in local SQLite database
- No cloud API dependencies
- Offline badge displays when disconnected
- Local storage for settings and preferences

## Troubleshooting

### Backend won't start
- Check if port 5000 is already in use
- Ensure Node.js v18+ is installed
- Run `npm install` in backend directory

### Frontend won't start
- Check if port 3000 is already in use
- Ensure dependencies are installed
- Clear browser cache

### File upload fails
- Check file format (CSV, XLS, XLSX only)
- Ensure file size is under 50MB
- Verify backend server is running

### Charts not displaying
- Check browser console for errors
- Ensure Chart.js is properly loaded
- Refresh the page

## Future Enhancements

- Voice command mode
- Multi-language support
- Advanced ML models (ARIMA, Prophet)
- Real-time data streaming
- Collaborative features
- Mobile app version
- Custom alert thresholds

## License

MIT License - Feel free to use and modify for your projects.

## Support

For issues or questions, please check:
1. This README
2. Sample data for testing
3. Browser console for errors
4. Backend terminal for server logs

---

**Data Sculptor** - Empowering businesses with data-driven insights!
