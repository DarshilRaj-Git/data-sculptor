import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileSpreadsheet, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { uploadFile } from '../utils/api';

export default function Upload() {
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setError(null);
    setUploadResult(null);
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await uploadFile(formData);
      setUploadResult(response.data);
      setPreview(response.data.dataset?.preview || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    maxFiles: 1,
    multiple: false
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upload Data</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Upload your CSV or Excel files to start analyzing your business data
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center gap-4">
          {uploading ? (
            <>
              <Loader size={48} className="text-primary-600 animate-spin" />
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                Processing your file...
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This may take a few moments
              </p>
            </>
          ) : (
            <>
              <div className="p-4 bg-primary-100 dark:bg-primary-900/30 rounded-full">
                <UploadIcon size={48} className="text-primary-600 dark:text-primary-400" />
              </div>
              {isDragActive ? (
                <p className="text-lg font-medium text-primary-600">
                  Drop your file here...
                </p>
              ) : (
                <>
                  <p className="text-lg font-medium text-gray-900 dark:text-white">
                    Drag & drop your file here
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    or click to browse
                  </p>
                </>
              )}
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <FileSpreadsheet size={16} />
                  <span>CSV, XLS, XLSX</span>
                </div>
                <div className="text-gray-400">•</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Max 50MB
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Success Message */}
      {uploadResult && (
        <div className="card border-l-4 border-green-500">
          <div className="flex items-start gap-4">
            <CheckCircle size={24} className="text-green-600 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Upload Successful!
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {uploadResult.message}
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Rows</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {uploadResult.dataset?.rows || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Columns</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {uploadResult.dataset?.columns || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Dataset ID</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    #{uploadResult.dataset?.id || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="card border-l-4 border-red-500">
          <div className="flex items-start gap-4">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Upload Failed
              </h3>
              <p className="text-gray-600 dark:text-gray-400">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Preview Table */}
      {preview && preview.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Data Preview (First 10 rows)
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {Object.keys(preview[0]).map((key) => (
                    <th
                      key={key}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {preview.map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    {Object.values(row).map((value, i) => (
                      <td
                        key={i}
                        className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                      >
                        {value !== null && value !== undefined ? String(value) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!uploadResult && !uploading && (
        <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <h3 className="text-lg font-semibold mb-3 text-blue-900 dark:text-blue-100">
            Getting Started
          </h3>
          <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Upload CSV or Excel files containing your business data</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>Data will be automatically cleaned and processed</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>AI insights and forecasts will be generated automatically</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">•</span>
              <span>All data is stored locally and works offline</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
