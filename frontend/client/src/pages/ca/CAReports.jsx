import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CAReports = () => {
  const navigate = useNavigate();
  const [selectedReport, setSelectedReport] = useState('');

  const reports = [
    { id: 'client_list', name: 'Client List', description: 'Complete list of all clients' },
    { id: 'filing_status', name: 'Filing Status Report', description: 'Status of all tax filings' },
    { id: 'revenue', name: 'Revenue Report', description: 'Revenue analysis and trends' },
    { id: 'pending_reviews', name: 'Pending Reviews', description: 'All pending tax filing reviews' }
  ];

  const generateReport = () => {
    if (selectedReport) {
      alert(`Generating ${selectedReport} report...`);
      // Report generation logic here
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7DD]">
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate('/ca/dashboard')}
                className="flex items-center text-gray-500 hover:text-[#80A1BA] transition-colors font-medium"
              >
                ← Back to Dashboard
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
                <p className="text-sm text-gray-500">Generate professional reports</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Available Reports</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {reports.map(report => (
              <div 
                key={report.id}
                className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                  selectedReport === report.id 
                    ? 'border-[#80A1BA] bg-blue-50' 
                    : 'border-gray-200 hover:border-[#80A1BA]'
                }`}
                onClick={() => setSelectedReport(report.id)}
              >
                <h3 className="font-bold text-gray-900 mb-2">{report.name}</h3>
                <p className="text-gray-600 text-sm">{report.description}</p>
              </div>
            ))}
          </div>

          <div className="flex space-x-4">
            <button 
              onClick={generateReport}
              disabled={!selectedReport}
              className="bg-[#80A1BA] text-white px-6 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Generate Report
            </button>
            <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-medium">
              Export Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CAReports;