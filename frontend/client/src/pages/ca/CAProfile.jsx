import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext.jsx';

const CAProfile = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext); // Added logout
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    icaiNumber: user?.icaiNumber || '',
    phone: '',
    experience: '',
    specialization: [],
    firmName: ''
  });

  const handleSave = () => {
    // Save profile logic here
    setIsEditing(false);
    alert('Profile updated successfully!');
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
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
                <h1 className="text-2xl font-bold text-gray-900">CA Profile</h1>
                <p className="text-sm text-gray-500">Manage your professional profile</p>
              </div>
            </div>
            <button 
              onClick={handleSignOut}
              className="text-red-600 hover:text-red-800 transition-colors font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* ... rest of your profile component remains the same ... */}
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <div className="flex items-center space-x-6 mb-8">
            <div className="w-24 h-24 bg-gradient-to-r from-[#80A1BA] to-[#91C4C3] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-2xl">
                {user?.name?.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{user?.name}</h2>
              <p className="text-gray-600">ICAI Number: {user?.icaiNumber}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                disabled={!isEditing}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={profileData.email}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ICAI Number</label>
              <input
                type="text"
                value={profileData.icaiNumber}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                disabled={!isEditing}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50"
              />
            </div>
          </div>

          <div className="mt-8 flex space-x-4">
            {isEditing ? (
              <>
                <button onClick={handleSave} className="bg-[#80A1BA] text-white px-6 py-3 rounded-xl font-medium">
                  Save Changes
                </button>
                <button onClick={() => setIsEditing(false)} className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-medium">
                  Cancel
                </button>
              </>
            ) : (
              <button onClick={() => setIsEditing(true)} className="bg-[#80A1BA] text-white px-6 py-3 rounded-xl font-medium">
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CAProfile;