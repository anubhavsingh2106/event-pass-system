const express = require('express');
const router = express.Router();
const {
  createPaymentOrder,
  verifyPayment,
  getPaymentStatus
} = require('../controllers/paymentController');

// Create payment order
router.post('/create-order', createPaymentOrder);

// Verify payment
router.post('/verify', verifyPayment);

// Get payment status
router.get('/status/:bookingId', getPaymentStatus);

module.exports = router;