import { useEffect, useState } from 'react';
import { getDatasets, downloadPDFReport, downloadExcelReport } from '../utils/api';
import { FileText, Download, FileSpreadsheet, Loader } from 'lucide-react';

export default function Reports() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState({});

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      setLoading(true);
      const response = await getDatasets();
      setDatasets(response.data.datasets || []);
    } catch (error) {
      console.error('Error loading datasets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (datasetId, type) => {
    try {
      setDownloading({ ...downloading, [`${datasetId}-${type}`]: true });

      let response;
      let filename;
      
      if (type === 'pdf') {
        response = await downloadPDFReport(datasetId);
        const dataset = datasets.find(d => d.id === datasetId);
        filename = `report-${dataset?.name || datasetId}.pdf`;
      } else {
        response = await downloadExcelReport(datasetId);
        const dataset = datasets.find(d => d.id === datasetId);
        filename = `report-${dataset?.name || datasetId}.xlsx`;
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download report. Please try again.');
    } finally {
      setDownloading({ ...downloading, [`${datasetId}-${type}`]: false });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Reports</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Generate and download comprehensive business reports in PDF or Excel format
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Available Reports</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {datasets.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Download size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Export Formats</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                2
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FileSpreadsheet size={24} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Downloads</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {datasets.length * 2}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports List */}
      {datasets.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Reports Available
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Upload data to generate reports
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {datasets.map((dataset) => (
            <div key={dataset.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {dataset.name}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>{dataset.rows_count} rows</span>
                    <span>•</span>
                    <span>{dataset.columns_count} columns</span>
                    <span>•</span>
                    <span>Uploaded {new Date(dataset.upload_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleDownload(dataset.id, 'pdf')}
                    disabled={downloading[`${dataset.id}-pdf`]}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
                  >
                    {downloading[`${dataset.id}-pdf`] ? (
                      <Loader size={18} className="animate-spin" />
                    ) : (
                      <FileText size={18} />
                    )}
                    <span>PDF</span>
                  </button>

                  <button
                    onClick={() => handleDownload(dataset.id, 'excel')}
                    disabled={downloading[`${dataset.id}-excel`]}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
                  >
                    {downloading[`${dataset.id}-excel`] ? (
                      <Loader size={18} className="animate-spin" />
                    ) : (
                      <FileSpreadsheet size={18} />
                    )}
                    <span>Excel</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <h3 className="text-lg font-semibold mb-3 text-blue-900 dark:text-blue-100">
          Report Contents
        </h3>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span><strong>PDF Reports:</strong> Executive summary with insights, forecasts, and key metrics</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span><strong>Excel Reports:</strong> Full dataset with separate sheets for data and insights</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>All reports include generated insights, forecasts, and alerts</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Reports are generated in real-time and work completely offline</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
