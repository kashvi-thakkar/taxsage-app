import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const CAReview = () => {
  const navigate = useNavigate();
  const { filingId } = useParams();
  const [reviewData, setReviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [comments, setComments] = useState('');
  const [actionItems, setActionItems] = useState([]);
  const [newActionItem, setNewActionItem] = useState('');

  useEffect(() => {
    // Fetch filing details from backend
    const fetchFiling = async () => {
      try {
        const res = await fetch(`/api/tax/review/${filingId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setReviewData(data);
          setActionItems((data.caReview && data.caReview.comments) ? data.caReview.comments.map((c, i) => ({ id: i+1, text: c.comment, completed: !!c.resolved })) : []);
        } else {
          console.error('Failed to fetch filing:', data.message || data);
        }
      } catch (err) {
        console.error('Error fetching filing for review:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFiling();
  }, [filingId]);

  const handleApprove = () => {
    if (!window.confirm('Are you sure you want to approve this filing? This action cannot be undone.')) return;
    (async () => {
      try {
        const res = await fetch(`/api/tax/review/${filingId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ action: 'approve', comments })
        });
        const data = await res.json();
        if (res.ok) {
          alert('Filing approved successfully!');
          navigate('/ca/dashboard');
        } else {
          alert(data.message || 'Failed to approve filing');
        }
      } catch (err) {
        console.error('Error approving filing:', err);
        alert('Error approving filing');
      }
    })();
  };

  const handleRequestChanges = () => {
    if (!comments.trim()) {
      alert('Please add comments explaining what changes are required.');
      return;
    }

    if (!window.confirm('Send change request to client?')) return;

    (async () => {
      try {
        const res = await fetch(`/api/tax/review/${filingId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ action: 'request_changes', comments })
        });
        const data = await res.json();
        if (res.ok) {
          alert('Change request sent to client successfully!');
          navigate('/ca/dashboard');
        } else {
          alert(data.message || 'Failed to send change request');
        }
      } catch (err) {
        console.error('Error requesting changes:', err);
        alert('Error requesting changes');
      }
    })();
  };

  const handleAddActionItem = () => {
    if (newActionItem.trim()) {
      setActionItems([
        ...actionItems,
        {
          id: actionItems.length + 1,
          text: newActionItem,
          completed: false
        }
      ]);
      setNewActionItem('');
    }
  };

  const toggleActionItem = (id) => {
    setActionItems(actionItems.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7DD] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#80A1BA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading filing details...</p>
        </div>
      </div>
    );
  }

  if (!reviewData) {
    return (
      <div className="min-h-screen bg-[#FFF7DD] flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📄</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Filing Not Found</h3>
          <p className="text-gray-500 mb-4">The requested filing could not be found.</p>
          <button
            onClick={() => navigate('/ca/dashboard')}
            className="bg-[#80A1BA] text-white px-6 py-3 rounded-xl font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7DD]">
      {/* Header */}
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
                <h1 className="text-2xl font-bold text-gray-900">Review Filing</h1>
                <p className="text-sm text-gray-500">
                  {reviewData.filingType} - {reviewData.assessmentYear}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(reviewData.priority)}`}>
                {reviewData.priority} priority
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
                {reviewData.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Client Info Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Client Information</h2>
                <button className="text-[#80A1BA] hover:text-[#6d8da4] font-medium">
                  Contact Client
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Client Name</p>
                  <p className="font-semibold text-gray-900">{reviewData.clientName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">PAN Number</p>
                  <p className="font-mono font-semibold text-gray-900">{reviewData.pan}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-semibold text-gray-900">{reviewData.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-semibold text-gray-900">{reviewData.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Submitted Date</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(reviewData.submittedDate).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Due Date</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(reviewData.dueDate).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'documents', label: 'Documents' },
                    { id: 'calculations', label: 'Tax Calculations' },
                    { id: 'actions', label: 'Action Items' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === tab.id
                          ? 'border-[#80A1BA] text-[#80A1BA]'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-xl p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">Income Details</h4>
                        {Object.entries(reviewData.incomeDetails).map(([key, value]) => (
                          <div key={key} className="flex justify-between py-2 border-b border-gray-200 last:border-b-0">
                            <span className="text-sm text-gray-600 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}:
                            </span>
                            <span className="font-semibold text-gray-900">
                              ₹{value.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">Deductions</h4>
                        {Object.entries(reviewData.deductions).map(([key, value]) => (
                          <div key={key} className="flex justify-between py-2 border-b border-gray-200 last:border-b-0">
                            <span className="text-sm text-gray-600 capitalize">
                              {key.replace(/([A-Z])/g, ' $1').trim()}:
                            </span>
                            <span className="font-semibold text-gray-900">
                              ₹{value.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Documents Tab */}
                {activeTab === 'documents' && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-4">Uploaded Documents</h3>
                    {reviewData.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                            <span className="text-red-600 font-semibold">PDF</span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{doc.name}</p>
                            <p className="text-sm text-gray-500">
                              Uploaded: {new Date(doc.uploadedDate).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                            View
                          </button>
                          <button className="px-4 py-2 border border-[#80A1BA] text-[#80A1BA] rounded-xl text-sm font-medium hover:bg-blue-50 transition-colors">
                            Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Calculations Tab */}
                {activeTab === 'calculations' && (
                  <div className="space-y-6">
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h4 className="font-semibold text-gray-900 mb-4">Tax Computation</h4>
                      {Object.entries(reviewData.taxComputation).map(([key, value]) => (
                        <div key={key} className="flex justify-between py-3 border-b border-gray-200 last:border-b-0">
                          <span className="text-sm text-gray-600 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>
                          <span className={`font-semibold ${
                            key === 'balanceTax' && value > 0 ? 'text-red-600' : 'text-gray-900'
                          }`}>
                            ₹{value.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Items Tab */}
                {activeTab === 'actions' && (
                  <div className="space-y-6">
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        value={newActionItem}
                        onChange={(e) => setNewActionItem(e.target.value)}
                        placeholder="Add new action item..."
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#80A1BA] focus:border-[#80A1BA] transition-colors"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddActionItem()}
                      />
                      <button
                        onClick={handleAddActionItem}
                        className="px-6 py-3 bg-[#80A1BA] text-white rounded-xl font-medium hover:shadow-lg transition-all"
                      >
                        Add
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      {actionItems.map((item) => (
                        <div key={item.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleActionItem(item.id)}
                            className="w-5 h-5 text-[#80A1BA] rounded focus:ring-[#80A1BA]"
                          />
                          <span className={`flex-1 ${item.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                            {item.text}
                          </span>
                          <button className="text-red-500 hover:text-red-700 transition-colors">
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Review Actions */}
          <div className="space-y-6">
            {/* Review Comments */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Review Comments</h3>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Add your review comments, observations, or required changes..."
                rows="6"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#80A1BA] focus:border-[#80A1BA] transition-colors resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Review Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleApprove}
                  className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors hover:shadow-lg"
                >
                  ✅ Approve Filing
                </button>
                <button
                  onClick={handleRequestChanges}
                  className="w-full bg-yellow-500 text-white py-3 rounded-xl font-medium hover:bg-yellow-600 transition-colors hover:shadow-lg"
                >
                  📝 Request Changes
                </button>
                <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors">
                  💬 Contact Client
                </button>
                <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors">
                  ⏰ Set Reminder
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Filing Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Days until due:</span>
                  <span className="font-semibold text-gray-900">
                    {Math.ceil((new Date(reviewData.dueDate) - new Date()) / (1000 * 60 * 60 * 24))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Documents:</span>
                  <span className="font-semibold text-gray-900">{reviewData.documents.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Action Items:</span>
                  <span className="font-semibold text-gray-900">
                    {actionItems.filter(item => !item.completed).length} pending
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CAReview;