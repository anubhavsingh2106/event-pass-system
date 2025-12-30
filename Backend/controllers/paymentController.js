const Booking = require('../models/Booking');
const { generateQR } = require('../utils/qrGenerator');

// Note: This is a simplified version. For production, integrate actual Razorpay SDK
// Install: npm install razorpay

// Create payment order (Demo - replace with real Razorpay)
const createPaymentOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Booking already paid'
      });
    }

    // DEMO MODE - In production, create actual Razorpay order here
    /* 
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    const order = await razorpay.orders.create({
      amount: booking.amount * 100, // amount in paise
      currency: 'INR',
      receipt: bookingId,
      notes: {
        bookingId: booking.bookingId,
        name: booking.name
      }
    });

    booking.razorpayOrderId = order.id;
    await booking.save();

    res.json({
      success: true,
      orderId: order.id,
      amount: booking.amount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID
    });
    */

    // DEMO MODE RESPONSE
    const demoOrderId = 'order_' + Date.now();
    booking.razorpayOrderId = demoOrderId;
    await booking.save();

    res.json({
      success: true,
      orderId: demoOrderId,
      amount: booking.amount,
      currency: 'INR',
      message: 'Demo mode - Payment order created'
    });

  } catch (error) {
    console.error('Create Payment Order Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order'
    });
  }
};

// Verify payment and generate QR
const verifyPayment = async (req, res) => {
  try {
    const { 
      bookingId, 
      paymentId, 
      orderId, 
      signature 
    } = req.body;

    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // DEMO MODE - In production, verify Razorpay signature
    /*
    const crypto = require('crypto');
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(orderId + '|' + paymentId)
      .digest('hex');

    if (generatedSignature !== signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }
    */

    // Update booking status
    booking.status = 'paid';
    booking.paymentId = paymentId || 'PAY_' + Date.now();

    // Generate QR code
    const qrData = JSON.stringify({
      bookingId: booking.bookingId,
      name: booking.name,
      phone: booking.phone,
      timestamp: Date.now()
    });

    const qrCode = await generateQR(qrData);
    booking.qrCode = qrCode;

    await booking.save();

    res.json({
      success: true,
      message: 'Payment verified successfully',
      booking: {
        bookingId: booking.bookingId,
        name: booking.name,
        status: booking.status,
        qrCode: booking.qrCode,
        paymentId: booking.paymentId
      }
    });

  } catch (error) {
    console.error('Verify Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment'
    });
  }
};

// Get payment status
const getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      status: booking.status,
      paymentId: booking.paymentId,
      qrCode: booking.qrCode
    });

  } catch (error) {
    console.error('Get Payment Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment status'
    });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  getPaymentStatus
};