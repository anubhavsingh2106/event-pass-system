const mongoose = require('mongoose');

const groupMemberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^[6-9]\d{9}$/.test(v);
      },
      message: 'Invalid Indian phone number'
    }
  },
  aadhaarLast4: {
    type: String,
    required: true,
    length: 4
  }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    required: true,
    default: () => 'BK' + Date.now() + Math.random().toString(36).substr(2, 9)
  },
  
  // Booking Type
  bookingType: {
    type: String,
    enum: ['single', 'group'],
    required: true,
    default: 'single'
  },
  
  // Days Selection
  selectedDays: {
    type: [String],
    enum: ['day1', 'day2'],
    required: true,
    validate: {
      validator: function(v) {
        return v && v.length > 0 && v.length <= 2;
      },
      message: 'Must select at least one day (day1 or day2)'
    }
  },
  
  // Primary Contact (Lead person for group or single person)
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^[6-9]\d{9}$/.test(v);
      },
      message: 'Invalid Indian phone number'
    }
  },
  aadhaarLast4: {
    type: String,
    required: true,
    length: 4
  },
  
  // Group Members (only for group bookings)
  groupMembers: {
    type: [groupMemberSchema],
    default: [],
    validate: {
      validator: function(v) {
        if (this.bookingType === 'group') {
          return v && v.length >= 4 && v.length <= 4; // 4 additional members + 1 lead = 5 total
        }
        return v.length === 0;
      },
      message: 'Group booking must have exactly 4 additional members (5 total including lead)'
    }
  },
  
  // Total People Count
  totalPeople: {
    type: Number,
    required: true,
    default: 1
  },
  
  idProofPath: {
    type: String,
    default: null
  },
  
  status: {
    type: String,
    enum: ['pending', 'paid', 'checked-in', 'checked-out', 'cancelled'],
    default: 'pending'
  },
  
  paymentId: {
    type: String,
    default: null
  },
  
  razorpayOrderId: {
    type: String,
    default: null
  },
  
  qrCode: {
    type: String,
    default: null
  },
  
  amount: {
    type: Number,
    required: true
  },
  
  // Entry/Exit tracking per day
  day1Entry: {
    type: Date,
    default: null
  },
  day1Exit: {
    type: Date,
    default: null
  },
  day2Entry: {
    type: Date,
    default: null
  },
  day2Exit: {
    type: Date,
    default: null
  },
  
  entryTime: {
    type: Date,
    default: null
  },
  exitTime: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Calculate amount based on booking type and days
bookingSchema.pre('validate', function(next) {
  if (this.isNew || this.isModified('bookingType') || this.isModified('selectedDays')) {
    const pricing = {
      day1: { single: 150, group: 600 },
      day2: { single: 200, group: 800 }
    };
    
    let totalAmount = 0;
    
    this.selectedDays.forEach(day => {
      totalAmount += pricing[day][this.bookingType];
    });
    
    this.amount = totalAmount;
    
    // Set total people count
    this.totalPeople = this.bookingType === 'group' ? 5 : 1;
  }
  
  next();
});

// Indexes
bookingSchema.index({ bookingId: 1 }, { unique: true });
bookingSchema.index({ phone: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ bookingType: 1 });
bookingSchema.index({ selectedDays: 1 });

module.exports = mongoose.model('Booking', bookingSchema);