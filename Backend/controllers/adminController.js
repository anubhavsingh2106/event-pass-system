const Booking = require("../models/Booking");

// Verify QR code and mark entry/exit for specific day
const verifyQRCode = async (req, res) => {
  try {
    const { qrData, action, day } = req.body;

    console.log("🔍 QR Verification Request:", { action, day });

    // Parse QR data
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (e) {
      return res.status(400).json({
        success: false,
        message: "Invalid QR code format",
      });
    }

    const { bookingId } = parsedData;
    console.log("📝 Booking ID:", bookingId);

    const booking = await Booking.findOne({ bookingId });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    console.log("📊 Booking Status:", booking.status);
    console.log("📅 Selected Days:", booking.selectedDays);

    // Check if booking is paid
    if (booking.status === "pending") {
      return res.status(400).json({
        success: false,
        message: "Payment not completed. Please complete payment first.",
      });
    }

    // Check if booking includes the specified day
    if (!booking.selectedDays.includes(day)) {
      return res.status(400).json({
        success: false,
        message: `This ticket is not valid for ${day}. Valid for: ${booking.selectedDays.join(
          ", "
        )}`,
      });
    }

    const entryField = `${day}Entry`;
    const exitField = `${day}Exit`;

    // Handle ENTRY
    if (action === "entry") {
      if (booking[entryField]) {
        return res.status(400).json({
          success: false,
          message: `Already checked in for ${day} at ${new Date(
            booking[entryField]
          ).toLocaleString("en-IN")}`,
        });
      }

      booking[entryField] = new Date();
      booking.status = "checked-in";
      await booking.save();

      console.log("✅ Entry marked for", day);

      return res.json({
        success: true,
        message: `Entry marked successfully for ${day}`,
        attendee: {
          bookingId: booking.bookingId,
          name: booking.name,
          phone: booking.phone,
          bookingType: booking.bookingType,
          totalPeople: booking.totalPeople,
          selectedDays: booking.selectedDays,
          status: booking.status,
          entryTime: booking[entryField],
          groupMembers: booking.groupMembers,
        },
      });
    }

    // Handle EXIT
    if (action === "exit") {
      // Check if entry exists for this day
      if (!booking[entryField]) {
        return res.status(400).json({
          success: false,
          message: `Must check in first for ${day}. No entry record found.`,
        });
      }

      // Check if already exited
      if (booking[exitField]) {
        return res.status(400).json({
          success: false,
          message: `Already checked out for ${day} at ${new Date(
            booking[exitField]
          ).toLocaleString("en-IN")}`,
        });
      }

      booking[exitField] = new Date();

      // Check if all selected days are completed (both entry and exit)
      const allDaysCompleted = booking.selectedDays.every((d) => {
        return booking[`${d}Entry`] && booking[`${d}Exit`];
      });

      if (allDaysCompleted) {
        booking.status = "checked-out";
      } else {
        booking.status = "checked-in"; // Still has other days
      }

      await booking.save();

      console.log("✅ Exit marked for", day);

      return res.json({
        success: true,
        message: `Exit marked successfully for ${day}`,
        attendee: {
          bookingId: booking.bookingId,
          name: booking.name,
          phone: booking.phone,
          bookingType: booking.bookingType,
          totalPeople: booking.totalPeople,
          selectedDays: booking.selectedDays,
          status: booking.status,
          exitTime: booking[exitField],
          entryTime: booking[entryField],
          groupMembers: booking.groupMembers,
        },
      });
    }

    res.status(400).json({
      success: false,
      message: 'Invalid action. Must be "entry" or "exit"',
    });
  } catch (error) {
    console.error("❌ Verify QR Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to verify QR code",
      error: error.message,
    });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalRegistrations = await Booking.countDocuments();
    const singleBookings = await Booking.countDocuments({
      bookingType: "single",
    });
    const groupBookings = await Booking.countDocuments({
      bookingType: "group",
    });

    const day1Bookings = await Booking.countDocuments({ selectedDays: "day1" });
    const day2Bookings = await Booking.countDocuments({ selectedDays: "day2" });
    const bothDaysBookings = await Booking.countDocuments({
      selectedDays: { $all: ["day1", "day2"] },
    });

    // Count bookings with at least one entry
    // ✅ DAY-WISE CORRECT STATS LOGIC
    // ✅ FETCH ACTIVE BOOKINGS (MISSING LINE)
    const allActiveBookings = await Booking.find({
      status: { $in: ["paid", "checked-in", "checked-out"] },
    });

    let totalPeople = 0;
    let checkedIn = 0;
    let checkedOut = 0;
    let currentlyInside = 0;

    allActiveBookings.forEach((booking) => {
      totalPeople += booking.totalPeople;

      let hasAnyEntry = false;
      let allDaysExited = true;
      let isInside = false;

      booking.selectedDays.forEach((day) => {
        const entry = booking[`${day}Entry`];
        const exit = booking[`${day}Exit`];

        if (entry) hasAnyEntry = true;
        if (!exit) allDaysExited = false;

        if (entry && !exit) {
          isInside = true;
        }
      });

      if (hasAnyEntry) checkedIn++;
      if (allDaysExited && hasAnyEntry) checkedOut++;

      // 👥 PEOPLE COUNT (FINAL FIX)
      if (isInside) {
        currentlyInside += booking.totalPeople;
      }
    });

    // Calculate revenue
    const revenueResult = await Booking.aggregate([
      { $match: { status: { $in: ["paid", "checked-in", "checked-out"] } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const revenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      success: true,
      stats: {
        totalRegistrations,
        singleBookings,
        groupBookings,

        day1Bookings,
        day2Bookings,
        bothDaysBookings,

        totalPeople,
        checkedIn,
        checkedOut,
        currentlyInside,

        pending: await Booking.countDocuments({ status: "pending" }),
        revenue,
      },
    });
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

// Search attendees
const searchAttendees = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const attendees = await Booking.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { phone: { $regex: query, $options: "i" } },
        { bookingId: { $regex: query, $options: "i" } },
      ],
    }).limit(20);

    res.json({
      success: true,
      attendees,
    });
  } catch (error) {
    console.error("Search Attendees Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search attendees",
    });
  }
};

// Get recent activity
const getRecentActivity = async (req, res) => {
  try {
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select(
        "bookingId name phone bookingType totalPeople selectedDays status createdAt day1Entry day2Entry day1Exit day2Exit"
      );

    res.json({
      success: true,
      recentActivity: recentBookings,
    });
  } catch (error) {
    console.error("Get Recent Activity Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch recent activity",
    });
  }
};

module.exports = {
  verifyQRCode,
  getDashboardStats,
  searchAttendees,
  getRecentActivity,
};
