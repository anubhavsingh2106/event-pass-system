const Booking = require('../models/Booking');
const { validateAadhaar } = require('../utils/aadhaarValidator');

// Create new booking
const createBooking = async (req, res) => {
  try {
    console.log('📝 Received booking request:', req.body);
    console.log('📎 File:', req.file);

    const { 
      bookingType, 
      selectedDays, 
      name, 
      phone, 
      aadhaarLast4, 
      aadhaarFull,
      groupMembers 
    } = req.body;

    // Validate required fields
    if (!bookingType || !selectedDays || !name || !phone || !aadhaarLast4) {
      console.error('❌ Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        received: { bookingType, selectedDays, name, phone, aadhaarLast4 }
      });
    }

    // Validate booking type
    if (!['single', 'group'].includes(bookingType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking type. Must be single or group'
      });
    }

    // Parse selectedDays - it might come as string or array
    let daysArray;
    try {
      daysArray = typeof selectedDays === 'string' ? JSON.parse(selectedDays) : selectedDays;
    } catch (e) {
      console.error('❌ Failed to parse selectedDays:', selectedDays);
      return res.status(400).json({
        success: false,
        message: 'Invalid days format'
      });
    }

    console.log('📅 Parsed days:', daysArray);

    // Validate days
    if (!Array.isArray(daysArray) || daysArray.length === 0 || daysArray.length > 2) {
      return res.status(400).json({
        success: false,
        message: 'Must select at least one day (day1 or day2)',
        received: daysArray
      });
    }

    // Validate that days are valid
    const validDays = daysArray.every(day => ['day1', 'day2'].includes(day));
    if (!validDays) {
      return res.status(400).json({
        success: false,
        message: 'Invalid day selection. Must be day1 or day2',
        received: daysArray
      });
    }

    // Validate Aadhaar if full number provided
    if (aadhaarFull) {
      const aadhaarValidation = validateAadhaar(aadhaarFull);
      if (!aadhaarValidation.valid) {
        return res.status(400).json({
          success: false,
          message: `Lead person: ${aadhaarValidation.message}`
        });
      }
    }

    // Validate phone format
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Indian phone number format'
      });
    }

    // Parse and validate group members
    let parsedGroupMembers = [];
    if (bookingType === 'group') {
      try {
        parsedGroupMembers = typeof groupMembers === 'string' 
          ? JSON.parse(groupMembers) 
          : groupMembers || [];
      } catch (e) {
        console.error('❌ Failed to parse groupMembers:', groupMembers);
        return res.status(400).json({
          success: false,
          message: 'Invalid group members format'
        });
      }

      console.log('👥 Parsed group members:', parsedGroupMembers.length);

      if (parsedGroupMembers.length !== 4) {
        return res.status(400).json({
          success: false,
          message: `Group booking must have exactly 4 additional members. Received: ${parsedGroupMembers.length}`
        });
      }

      // Validate each group member
      for (let i = 0; i < parsedGroupMembers.length; i++) {
        const member = parsedGroupMembers[i];
        
        if (!member.name || !member.phone || !member.aadhaarLast4) {
          return res.status(400).json({
            success: false,
            message: `Member ${i + 2}: Missing required details (name, phone, or aadhaar)`
          });
        }

        if (!phoneRegex.test(member.phone)) {
          return res.status(400).json({
            success: false,
            message: `Member ${i + 2}: Invalid phone number (${member.phone})`
          });
        }

        // Validate aadhaar if full number provided
        if (member.aadhaarFull) {
          const validation = validateAadhaar(member.aadhaarFull);
          if (!validation.valid) {
            return res.status(400).json({
              success: false,
              message: `Member ${i + 2}: ${validation.message}`
            });
          }
        }
      }
    }

    // Check for duplicate phone number with active booking
    const existingBooking = await Booking.findOne({ 
      phone, 
      status: { $in: ['pending', 'paid', 'checked-in'] } 
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'A booking already exists with this phone number',
        bookingId: existingBooking.bookingId
      });
    }

    // Create booking
    const bookingData = {
      bookingType,
      selectedDays: daysArray,
      name: name.trim(),
      phone,
      aadhaarLast4,
      idProofPath: req.file ? req.file.path : null
    };

    // Add group members if group booking
    if (bookingType === 'group') {
      bookingData.groupMembers = parsedGroupMembers;
    }

    console.log('💾 Creating booking with data:', bookingData);

    const booking = new Booking(bookingData);
    await booking.save();

    console.log('✅ Booking created successfully:', booking.bookingId);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: {
        bookingId: booking.bookingId,
        bookingType: booking.bookingType,
        selectedDays: booking.selectedDays,
        name: booking.name,
        phone: booking.phone,
        totalPeople: booking.totalPeople,
        status: booking.status,
        amount: booking.amount,
        groupMembers: booking.groupMembers
      }
    });

  } catch (error) {
    console.error('❌ Create Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Get booking by ID
const getBooking = async (req, res) => {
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
      booking
    });

  } catch (error) {
    console.error('Get Booking Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking'
    });
  }
};

// Get all bookings
const getAllBookings = async (req, res) => {
  try {
    const { status, bookingType, day, page = 1, limit = 10 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (bookingType) query.bookingType = bookingType;
    if (day) query.selectedDays = day;

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get All Bookings Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
};

module.exports = {
  createBooking,
  getBooking,
  getAllBookings
};