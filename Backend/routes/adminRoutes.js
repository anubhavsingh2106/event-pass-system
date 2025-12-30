const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth'); // Add this
const {
  verifyQRCode,
  getDashboardStats,
  searchAttendees,
  getRecentActivity
} = require('../controllers/adminController');

// All admin routes are now protected
router.post('/verify-qr', authMiddleware, verifyQRCode);
router.get('/stats', authMiddleware, getDashboardStats);
router.get('/search', authMiddleware, searchAttendees);
router.get('/activity', authMiddleware, getRecentActivity);

module.exports = router;