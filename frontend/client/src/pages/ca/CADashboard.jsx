import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext.jsx';

const CADashboard = () => {
  const navigate = useNavigate();
  const { user, userType, logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalClients: 0,
    pendingRequests: 0,
    pendingReviews: 0,
    completedFilings: 0,
    revenue: 0
  });

  const [recentClients, setRecentClients] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [clientRequests, setClientRequests] = useState([]);

  useEffect(() => {
    loadClientRequests();
    // Mock data - replace with actual API calls
    setStats({
      totalClients: 24,
      pendingRequests: clientRequests.filter(req => req.status === 'pending').length,
      pendingReviews: 8,
      completedFilings: 16,
      revenue: 184000
    });

    setRecentClients([
      {
        id: 1,
        name: 'Rajesh Kumar',
        email: 'rajesh@email.com',
        pan: 'ABCDE1234F',
        status: 'pending_review',
        lastFiling: '2024-03-15'
      },
      {
        id: 2,
        name: 'Priya Sharma',
        email: 'priya@email.com',
        pan: 'FGHIJ5678K',
        status: 'approved',
        lastFiling: '2024-03-12'
      }
    ]);

    setPendingReviews([
      {
        id: 1,
        clientName: 'Rajesh Kumar',
        pan: 'ABCDE1234F',
        submittedDate: '2024-03-15',
        priority: 'high',
        filingId: 'filing_001'
      },
      {
        id: 2,
        clientName: 'Amit Patel',
        pan: 'KLMNO9012P',
        submittedDate: '2024-03-14',
        priority: 'medium',
        filingId: 'filing_002'
      }
    ]);
  }, [clientRequests.length]);

  // Load client requests from localStorage
  const loadClientRequests = () => {
    const storedRequests = JSON.parse(localStorage.getItem('caRequests') || '[]');
    // Filter requests for this specific CA (in real app, filter by CA ID)
    const myRequests = storedRequests.filter(req => req.caId === 1); // Assuming current CA has ID 1
    setClientRequests(myRequests);
    
    // Update stats with real request count
    setStats(prev => ({
      ...prev,
      pendingRequests: myRequests.filter(req => req.status === 'pending').length
    }));
  };

  // Enhanced navigation functions
  const handleReviewFiling = (filingId) => {
    console.log('Reviewing filing:', filingId);
    navigate(`/ca/review/${filingId}`);
  };

  const handleViewClient = (clientId) => {
    console.log('Navigating to clients page for client:', clientId);
    navigate('/ca/clients');
  };

  const handleViewAllClients = () => {
    console.log('Navigating to all clients');
    navigate('/ca/clients');
  };

  const handleViewProfile = () => {
    console.log('Navigating to profile');
    navigate('/ca/profile');
  };

  const handleGenerateReport = () => {
    console.log('Navigating to reports');
    navigate('/ca/reports');
  };

  // UPDATED: Navigate to client requests page
  const handleViewRequests = () => {
    console.log('Navigating to client requests');
    navigate('/ca/requests');
  };

  // UPDATED: Remove Add New Client since we're using request system
  const handleManageClients = () => {
    console.log('Navigating to clients management');
    navigate('/ca/clients');
  };

  const handleSignOut = () => {
    console.log('Signing out...');
    logout();
    navigate('/login');
  };

  // Handle request status updates
  const handleAcceptRequest = (requestId) => {
    const updatedRequests = clientRequests.map(request => 
      request.id === requestId ? { ...request, status: 'accepted' } : request
    );
    setClientRequests(updatedRequests);
    
    // Update localStorage
    const allRequests = JSON.parse(localStorage.getItem('caRequests') || '[]');
    const updatedAllRequests = allRequests.map(req => 
      req.id === requestId ? { ...req, status: 'accepted' } : req
    );
    localStorage.setItem('caRequests', JSON.stringify(updatedAllRequests));
    
    // Update stats
    setStats(prev => ({
      ...prev,
      pendingRequests: updatedRequests.filter(req => req.status === 'pending').length
    }));
  };

  const handleRejectRequest = (requestId) => {
    const updatedRequests = clientRequests.map(request => 
      request.id === requestId ? { ...request, status: 'rejected' } : request
    );
    setClientRequests(updatedRequests);
    
    // Update localStorage
    const allRequests = JSON.parse(localStorage.getItem('caRequests') || '[]');
    const updatedAllRequests = allRequests.map(req => 
      req.id === requestId ? { ...req, status: 'rejected' } : req
    );
    localStorage.setItem('caRequests', JSON.stringify(updatedAllRequests));
    
    // Update stats
    setStats(prev => ({
      ...prev,
      pendingRequests: updatedRequests.filter(req => req.status === 'pending').length
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'action_required': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const pendingRequests = clientRequests.filter(req => req.status === 'pending');

  return (
    <div className="min-h-screen bg-[#FFF7DD]">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">CA</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">CA Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {user?.name || 'CA'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleViewProfile}
                className="flex items-center space-x-2 text-gray-600 hover:text-[#80A1BA] transition-colors px-3 py-2 rounded-lg hover:bg-gray-100"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {user?.name?.split(' ').map(n => n[0]).join('') || 'CA'}
                </div>
                <span>Profile</span>
              </button>
              <button 
                onClick={handleSignOut}
                className="text-gray-600 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation - UPDATED: Added Requests tab */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', action: null },
              { id: 'requests', label: 'Requests', action: handleViewRequests }, // NEW: Requests tab
              { id: 'clients', label: 'Clients', action: handleViewAllClients },
              { id: 'reviews', label: 'Reviews', action: () => pendingReviews.length > 0 && navigate(`/ca/review/${pendingReviews[0].filingId}`) },
              { id: 'reports', label: 'Reports', action: handleGenerateReport }
            ].map((tab) => (
              <button
                key={tab.id}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-[#80A1BA] text-[#80A1BA]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.action) {
                    tab.action();
                  }
                }}
                disabled={tab.id === 'reviews' && pendingReviews.length === 0}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Stats Overview - UPDATED: Added Pending Requests */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 mb-8">
          {[
            { title: 'Total Clients', value: stats.totalClients, icon: '👥', color: 'text-gray-900' },
            { title: 'Pending Requests', value: stats.pendingRequests, icon: '📨', color: 'text-orange-600' },
            { title: 'Pending Reviews', value: stats.pendingReviews, icon: '📋', color: 'text-yellow-600' },
            { title: 'Completed Filings', value: stats.completedFilings, icon: '✅', color: 'text-green-600' },
            { title: 'Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}`, icon: '💰', color: 'text-[#80A1BA]' },
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-xl flex items-center justify-center">
                    <span className="text-xl text-white">{stat.icon}</span>
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{stat.title}</dt>
                    <dd className="flex items-baseline">
                      <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Client Requests - NEW SECTION */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="px-6 py-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">Client Requests</h3>
                <span className="text-sm text-gray-500">{pendingRequests.length} pending</span>
              </div>
              <p className="mt-1 text-sm text-gray-500">New client requests requiring your response</p>
            </div>
            <div className="p-6">
              {pendingRequests.length > 0 ? (
                <div className="space-y-4">
                  {pendingRequests.slice(0, 3).map((request) => (
                    <div key={request.id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-all duration-300">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-900">{request.clientName}</h4>
                          <p className="text-sm text-gray-500">{request.clientEmail}</p>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(request.urgency)}`}>
                          {request.urgency}
                        </span>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-medium">Service:</span> {request.serviceType}
                        </p>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {request.message}
                        </p>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleAcceptRequest(request.id)}
                          className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.id)}
                          className="flex-1 border border-red-600 text-red-600 py-2 px-3 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                  {pendingRequests.length > 3 && (
                    <button 
                      onClick={handleViewRequests}
                      className="w-full text-center text-[#80A1BA] hover:text-[#6d8da4] font-medium py-2 transition-colors"
                    >
                      View All Requests ({pendingRequests.length})
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-5xl mb-3">📨</div>
                  <p className="text-gray-500 font-medium">No pending requests</p>
                  <p className="text-sm text-gray-400 mt-1">New client requests will appear here</p>
                </div>
              )}
            </div>
          </div>

          {/* Pending Reviews */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="px-6 py-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">Pending Reviews</h3>
                <span className="text-sm text-gray-500">{pendingReviews.length} items</span>
              </div>
              <p className="mt-1 text-sm text-gray-500">Tax filings requiring your attention</p>
            </div>
            <div className="p-6">
              {pendingReviews.length > 0 ? (
                <div className="space-y-4">
                  {pendingReviews.map((review) => (
                    <div key={review.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-300">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-xl flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {review.clientName.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{review.clientName}</p>
                          <p className="text-sm text-gray-500">PAN: {review.pan}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleReviewFiling(review.filingId)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] hover:shadow-lg transition-all duration-300 hover:scale-105"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-5xl mb-3">📋</div>
                  <p className="text-gray-500 font-medium">No pending reviews</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Clients */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Recent Clients</h3>
              <button 
                onClick={handleViewAllClients}
                className="text-sm text-[#80A1BA] hover:text-[#6d8da4] font-medium transition-colors"
              >
                View All
              </button>
            </div>
            <p className="mt-1 text-sm text-gray-500">Recently assigned clients</p>
          </div>
          <div className="p-6">
            {recentClients.length > 0 ? (
              <div className="space-y-4">
                {recentClients.map((client) => (
                  <div key={client.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-300">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-xl flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {client.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{client.name}</p>
                        <p className="text-sm text-gray-500">{client.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(client.status)}`}>
                        {client.status.replace('_', ' ')}
                      </span>
                      <button
                        onClick={() => handleViewClient(client.id)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors hover:border-[#80A1BA]"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 text-5xl mb-3">👥</div>
                <p className="text-gray-500 font-medium">No clients assigned</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions - UPDATED: Removed Add New Client, Added View Requests */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-100">
          <div className="px-6 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button 
                onClick={handleViewRequests}
                className="inline-flex items-center justify-center px-6 py-4 border border-transparent text-base font-medium rounded-xl text-white bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <span className="mr-3 text-lg">📨</span>
                View Requests
              </button>
              <button 
                onClick={handleGenerateReport}
                className="inline-flex items-center justify-center px-6 py-4 border border-gray-300 text-base font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors hover:border-[#80A1BA] hover:shadow-md"
              >
                <span className="mr-3 text-lg">📊</span>
                Generate Report
              </button>
              <button 
                onClick={handleManageClients}
                className="inline-flex items-center justify-center px-6 py-4 border border-gray-300 text-base font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors hover:border-[#80A1BA] hover:shadow-md"
              >
                <span className="mr-3 text-lg">👥</span>
                Manage Clients
              </button>
              <button 
                onClick={handleViewProfile}
                className="inline-flex items-center justify-center px-6 py-4 border border-gray-300 text-base font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors hover:border-[#80A1BA] hover:shadow-md"
              >
                <span className="mr-3 text-lg">👤</span>
                My Profile
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CADashboard;