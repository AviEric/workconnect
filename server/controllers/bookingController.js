const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const Job = require('../models/Job');
const { validationResult } = require('express-validator');

// Create new booking
exports.createBooking = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      workerId,
      serviceType,
      location,
      schedule,
      pricing,
      paymentMethod = 'cash',
      notes
    } = req.body;

    // Verify worker exists and is available
    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    if (!worker.isActive || !worker.availability.isAvailable) {
      return res.status(400).json({ message: 'Worker is not available' });
    }

    // Create booking
    const bookingData = {
      customerId: req.user.id,
      workerId,
      serviceType,
      location,
      schedule,
      pricing,
      paymentMethod,
      notes: { customer: notes }
    };

    const booking = new Booking(bookingData);
    await booking.save();

    // Populate the booking with user details
    await booking.populate([
      { path: 'customerId', select: 'name phone' },
      { path: 'workerId', populate: { path: 'userId', select: 'name phone' } }
    ]);

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get bookings for customer
exports.getCustomerBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { customerId: req.user.id };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('workerId', 'userId dailyRate rating')
      .populate('workerId.userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get customer bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get bookings for worker
exports.getWorkerBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { workerId: req.user.workerId };
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('customerId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get worker bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    const isCustomer = booking.customerId.toString() === req.user.id;
    const isWorker = req.user.workerId && booking.workerId.toString() === req.user.workerId.toString();

    if (!isCustomer && !isWorker) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update status and tracking
    booking.status = status;
    booking.tracking.push({
      status,
      timestamp: new Date(),
      notes
    });

    // Add completion date if completed
    if (status === 'completed') {
      booking.completionDate = new Date();
    }

    // Add cancellation details if cancelled
    if (status === 'cancelled') {
      booking.cancelledBy = isCustomer ? 'customer' : 'worker';
      booking.cancellationDate = new Date();
    }

    await booking.save();

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Submit feedback for completed booking
exports.submitFeedback = async (req, res) => {
  try {
    const { rating, review, type } = req.body; // type: 'customer' or 'worker'
    const bookingId = req.params.id;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Can only submit feedback for completed bookings' });
    }

    // Check authorization
    const isCustomer = booking.customerId.toString() === req.user.id;
    const isWorker = req.user.workerId && booking.workerId.toString() === req.user.workerId.toString();

    if ((type === 'customer' && !isCustomer) || (type === 'worker' && !isWorker)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update feedback
    if (type === 'customer') {
      booking.feedback.customerRating = rating;
      booking.feedback.customerReview = review;
    } else {
      booking.feedback.workerRating = rating;
      booking.feedback.workerReview = review;
    }

    booking.feedback.submittedAt = new Date();
    await booking.save();

    // Update worker rating if customer feedback
    if (type === 'customer') {
      await updateWorkerRating(booking.workerId);
    }

    res.json({
      message: 'Feedback submitted successfully',
      booking
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to update worker rating
async function updateWorkerRating(workerId) {
  try {
    const result = await Booking.aggregate([
      { $match: { workerId, 'feedback.customerRating': { $exists: true } } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$feedback.customerRating' },
          count: { $sum: 1 }
        }
      }
    ]);

    if (result.length > 0) {
      await Worker.findByIdAndUpdate(workerId, {
        'rating.average': Math.round(result[0].averageRating * 10) / 10,
        'rating.count': result[0].count
      });
    }
  } catch (error) {
    console.error('Update worker rating error:', error);
  }
}

// Get booking details
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'name phone email')
      .populate('workerId', 'userId dailyRate rating')
      .populate('workerId.userId', 'name phone email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    const isCustomer = booking.customerId._id.toString() === req.user.id;
    const isWorker = req.user.workerId && booking.workerId._id.toString() === req.user.workerId.toString();

    if (!isCustomer && !isWorker) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
