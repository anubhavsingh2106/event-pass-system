const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  adminLogin,
  verifyToken,
  createDefaultAdmin
} = require('../controllers/authController');

// Public routes
router.post('/login', adminLogin);
router.post('/setup', createDefaultAdmin); // Only works once

// Protected routes
router.get('/verify', authMiddleware, verifyToken);

module.exports = router;