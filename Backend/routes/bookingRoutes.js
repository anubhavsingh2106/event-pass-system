const express = require('express');
const router = express.Router();
const upload = require('../utils/upload');
const {
  createBooking,
  getBooking,
  getAllBookings
} = require('../controllers/bookingController');

// Create new booking
router.post('/create', upload.single('idProof'), createBooking);

// Get booking by ID
router.get('/:bookingId', getBooking);

// Get all bookings
router.get('/', getAllBookings);

module.exports = router;