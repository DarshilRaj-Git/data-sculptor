import { useState, useEffect, useRef } from 'react';
import { sendChatMessage, getDatasets } from '../utils/api';
import { MessageSquare, Send, Loader, BarChart3, Database } from 'lucide-react';
import Chart from '../components/Chart';

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your Data Sculptor AI assistant. Ask me anything about your data, like "Show me the top 5 products by revenue" or "What is the total sales?"'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadDatasets();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadDatasets = async () => {
    try {
      const response = await getDatasets();
      const datasetsList = response.data.datasets || [];
      setDatasets(datasetsList);
      if (datasetsList.length > 0) {
        setSelectedDataset(datasetsList[0].id.toString());
      }
    } catch (error) {
      console.error('Error loading datasets:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages([...messages, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await sendChatMessage(input, selectedDataset);
      const { response: aiResponse } = response.data;

      const assistantMessage = {
        role: 'assistant',
        content: aiResponse.content,
        type: aiResponse.type,
        chartData: aiResponse.type === 'chart' ? aiResponse.content : null
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderMessage = (message, index) => {
    if (message.role === 'user') {
      return (
        <div key={index} className="flex justify-end">
          <div className="max-w-[70%] bg-primary-600 text-white rounded-lg px-4 py-3">
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      );
    }

    return (
      <div key={index} className="flex justify-start">
        <div className="max-w-[70%] bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-3">
          {message.type === 'chart' && message.chartData ? (
            <div>
              <p className="text-sm text-gray-900 dark:text-gray-100 mb-4">
                {message.chartData.title}
              </p>
              <div className="h-64 bg-white dark:bg-gray-900 p-4 rounded-lg">
                <Chart
                  type={message.chartData.chartType}
                  data={{
                    labels: message.chartData.data.map(d => d.label),
                    datasets: [{
                      label: message.chartData.title,
                      data: message.chartData.data.map(d => d.value),
                      backgroundColor: [
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(239, 68, 68, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                      ],
                      borderColor: [
                        'rgb(59, 130, 246)',
                        'rgb(16, 185, 129)',
                        'rgb(245, 158, 11)',
                        'rgb(239, 68, 68)',
                        'rgb(139, 92, 246)',
                      ],
                      borderWidth: 2
                    }]
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
              {message.content}
            </p>
          )}
        </div>
      </div>
    );
  };

  const quickQuestions = [
    "Show me the top 5 products by revenue",
    "What is the total sales?",
    "How many rows are in the dataset?",
    "Give me a summary of the data"
  ];

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Chat with Your Data</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Ask questions and get instant insights from your datasets
        </p>
      </div>

      {/* Dataset Selector */}
      <div className="card mb-4">
        <div className="flex items-center gap-4">
          <Database size={20} className="text-gray-600 dark:text-gray-400" />
          <select
            value={selectedDataset}
            onChange={(e) => setSelectedDataset(e.target.value)}
            className="input flex-1"
          >
            {datasets.length === 0 ? (
              <option value="">No datasets available</option>
            ) : (
              datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 card overflow-y-auto space-y-4 mb-4">
        {messages.map((message, index) => renderMessage(message, index))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-3 flex items-center gap-2">
              <Loader size={16} className="animate-spin text-primary-600" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length === 1 && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-700 dark:text-gray-300 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="card">
        <div className="flex items-center gap-3">
          <MessageSquare size={20} className="text-gray-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={datasets.length === 0 ? "Upload data first..." : "Ask me anything about your data..."}
            disabled={loading || datasets.length === 0}
            className="input flex-1"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim() || datasets.length === 0}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
      </div>

      {/* Info */}
      {datasets.length === 0 && (
        <div className="mt-4 card bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            Upload a dataset first to start chatting with your data!
          </p>
        </div>
      )}
    </div>
  );
}
