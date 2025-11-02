import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext.jsx';

const logoUrl = require('../assets/logo.png');
const userAvatarUrl = require('../assets/user-avatar.png');
const caAvatarUrl = require('../assets/ca-avatar.png');

const LoginPage = () => {
  const [activeForm, setActiveForm] = useState('user');
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  // State for form data
  const [userData, setUserData] = useState({ email: '', password: '' });
  const [caData, setCaData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // --- Handlers for User Login ---
  const handleUserChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (!userData.email || !userData.password) {
      setError('Email and password are required');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/api/auth/login', {
        email: userData.email,
        password: userData.password
      });

      if (response.data.token) {
        login(response.data.token, {
          id: response.data._id,
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          email: response.data.email,
          pan: response.data.pan
        });
        navigate('/dashboard');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // --- Handlers for CA Login ---
  const handleCaChange = (e) => {
    setCaData({ ...caData, [e.target.name]: e.target.value });
  };

  const handleCaLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    if (!caData.email || !caData.password) {
      setError('Email and password are required');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/api/auth/ca/login', caData);
      
      if (response.data.token) {
        login(response.data.token, {
          id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          icaiNumber: response.data.icaiNumber,
          type: 'ca'
        });
        navigate('/ca/dashboard');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  // Handle tab change - reset error and ensure proper focus management
  const handleTabChange = (tab) => {
    setActiveForm(tab);
    setError('');
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-[#f8fafc] p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border border-[#98c1d9] p-8 space-y-6">
        {/* Logo Section */}
        <div className="flex items-center justify-center space-x-3 mb-6">
          <div className="w-12 h-12 flex items-center justify-center">
            <img src={logoUrl} alt="TaxSage Logo" className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#293241]">TaxSage</h1>
            <p className="text-[#3d5a80] text-sm">Smart Tax Solutions</p>
          </div>
        </div>

        <div className="text-center mb-6">
          <h2 className="text-lg font-semibold text-[#293241] mb-2">Welcome Back</h2>
          <p className="text-sm text-[#3d5a80]">Sign in to your account</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-[#e0fbfc] rounded-lg p-1 border border-[#98c1d9]">
          <button 
            onClick={() => handleTabChange('user')} 
            className={`flex-1 p-3 rounded-md text-sm font-medium transition-all duration-300 ${
              activeForm === 'user' 
                ? 'bg-[#3d5a80] text-white shadow-sm' 
                : 'bg-transparent text-[#3d5a80] hover:bg-[#98c1d9] hover:text-white'
            }`}
          >
            User Login
          </button>
          <button 
            onClick={() => handleTabChange('ca')} 
            className={`flex-1 p-3 rounded-md text-sm font-medium transition-all duration-300 ${
              activeForm === 'ca' 
                ? 'bg-[#3d5a80] text-white shadow-sm' 
                : 'bg-transparent text-[#3d5a80] hover:bg-[#98c1d9] hover:text-white'
            }`}
          >
            CA Login
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        {/* User Login Form */}
        <form 
          onSubmit={handleUserLogin} 
          className={`space-y-4 transition-all duration-300 ${activeForm === 'user' ? 'block opacity-100' : 'hidden opacity-0'}`}
        >
          <div className="flex justify-center mb-4">
            <img 
              src={userAvatarUrl} 
              alt="User Avatar" 
              className="w-20 h-20 rounded-full bg-[#e0fbfc] border-4 border-[#98c1d9] p-2 transition-transform duration-300 hover:scale-105" 
            />
          </div>
          
          <div>
            <label htmlFor="user-email" className="text-sm font-medium text-[#3d5a80] mb-1 block">Email</label>
            <input 
              type="email" 
              name="email" 
              id="user-email" 
              required 
              onChange={handleUserChange} 
              value={userData.email} 
              className="w-full px-3 py-2 border border-[#98c1d9] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3d5a80] focus:border-[#3d5a80] transition-colors" 
              placeholder="you@example.com" 
            />
          </div>
          
          <div>
            <label htmlFor="user-pass" className="text-sm font-medium text-[#3d5a80] mb-1 block">Password</label>
            <input 
              type="password" 
              name="password" 
              id="user-pass" 
              required
              onChange={handleUserChange} 
              value={userData.password} 
              className="w-full px-3 py-2 border border-[#98c1d9] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3d5a80] focus:border-[#3d5a80] transition-colors" 
              placeholder="Enter password" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#3d5a80] text-white font-semibold py-2 px-4 rounded-md hover:bg-[#2d4566] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-[#3d5a80]"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
          
          <p className="text-center text-sm text-[#3d5a80] mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-[#293241] hover:underline hover:text-[#3d5a80] transition-colors">
              Sign up
            </Link>
          </p>
        </form>

        {/* CA Login Form */}
        <form 
          onSubmit={handleCaLogin} 
          className={`space-y-4 transition-all duration-300 ${activeForm === 'ca' ? 'block opacity-100' : 'hidden opacity-0'}`}
        >
          <div className="flex justify-center mb-4">
            <img 
              src={caAvatarUrl} 
              alt="CA Avatar" 
              className="w-20 h-20 rounded-full bg-[#e0fbfc] border-4 border-[#98c1d9] p-2 transition-transform duration-300 hover:scale-105" 
            />
          </div>
          
          <div>
            <label htmlFor="ca-email" className="text-sm font-medium text-[#3d5a80] mb-1 block">CA Email</label>
            <input 
              type="email" 
              name="email" 
              id="ca-email" 
              required 
              onChange={handleCaChange} 
              value={caData.email} 
              className="w-full px-3 py-2 border border-[#98c1d9] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3d5a80] focus:border-[#3d5a80] transition-colors" 
              placeholder="ca@example.com" 
            />
          </div>
          
          <div>
            <label htmlFor="ca-pass" className="text-sm font-medium text-[#3d5a80] mb-1 block">Password</label>
            <input 
              type="password" 
              name="password" 
              id="ca-pass" 
              required 
              onChange={handleCaChange} 
              value={caData.password} 
              className="w-full px-3 py-2 border border-[#98c1d9] rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#3d5a80] focus:border-[#3d5a80] transition-colors" 
              placeholder="Enter password" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#3d5a80] text-white font-semibold py-2 px-4 rounded-md hover:bg-[#2d4566] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed border border-[#3d5a80]"
          >
            {loading ? 'Logging in...' : 'Login as CA'}
          </button>

          <p className="text-center text-sm text-[#3d5a80] mt-6">
            Need help?{' '}
            <button type="button" className="font-semibold text-[#293241] hover:underline hover:text-[#3d5a80] transition-colors bg-transparent border-none cursor-pointer">
              Contact Support
            </button>
          </p>
        </form>
      </div>
    </div>
  );
  };
};

export default LoginPage;