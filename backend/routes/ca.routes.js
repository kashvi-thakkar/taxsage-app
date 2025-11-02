const express = require('express');
const router = express.Router();
const { findCAs, updateCAProfile, getCADashboard } = require('../controllers/ca.controller.js');
const auth = require('../middleware/auth.js');

// @route   GET api/ca/search
// @desc    Search for CAs based on criteria
// @access  Private
router.get('/search', auth, findCAs);

// @route   PUT api/ca/profile
// @desc    Update CA profile
// @access  Private (CA only)
router.put('/profile', auth, updateCAProfile);

// @route   GET api/ca/dashboard
// @desc    Get CA dashboard data
// @access  Private (CA only)
router.get('/dashboard', auth, getCADashboard);

module.exports = router;