const Worker = require('../models/Worker');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// Get all workers with filtering and pagination
exports.getWorkers = async (req, res) => {
  try {
    const {
      skill,
      city,
      minRate,
      maxRate,
      availability,
      page = 1,
      limit = 10,
      sortBy = 'rating.average',
      sortOrder = 'desc'
    } = req.query;

    const filter = { isActive: true };

    // Apply filters
    if (skill) {
      filter.$or = [
        { primarySkill: { $regex: skill, $options: 'i' } },
        { 'skills.name': { $regex: skill, $options: 'i' } }
      ];
    }

    if (city) {
      filter['userId'] = {
        $in: await User.find({ 'address.city': { $regex: city, $options: 'i' } }).distinct('_id')
      };
    }

    if (minRate || maxRate) {
      filter.dailyRate = {};
      if (minRate) filter.dailyRate.$gte = Number(minRate);
      if (maxRate) filter.dailyRate.$lte = Number(maxRate);
    }

    if (availability === 'true') {
      filter['availability.isAvailable'] = true;
    }

    // Sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const workers = await Worker.find(filter)
      .populate('userId', 'name email phone address profilePicture')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-documents -portfolio');

    const total = await Worker.countDocuments(filter);

    res.json({
      workers,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get workers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single worker by ID
exports.getWorker = async (req, res) => {
  try {
    const worker = await Worker.findOne({ userId: req.params.id })
      .populate('userId', 'name email phone address profilePicture');

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    res.json(worker);
  } catch (error) {
    console.error('Get worker error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create or update worker profile
exports.updateWorkerProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user.id;
    const updateData = req.body;

    // Handle file uploads for documents
    if (req.files) {
      if (req.files.aadhaar) {
        updateData['documents.aadhaar.document'] = req.files.aadhaar[0].path;
      }
      if (req.files.pan) {
        updateData['documents.pan.document'] = req.files.pan[0].path;
      }
    }

    const worker = await Worker.findOneAndUpdate(
      { userId },
      updateData,
      { new: true, upsert: true, runValidators: true }
    ).populate('userId', 'name email phone address profilePicture');

    res.json({
      message: 'Worker profile updated successfully',
      worker
    });
  } catch (error) {
    console.error('Update worker profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get worker dashboard data
exports.getWorkerDashboard = async (req, res) => {
  try {
    const worker = await Worker.findOne({ userId: req.user.id });
    
    if (!worker) {
      return res.status(404).json({ message: 'Worker profile not found' });
    }

    // Get recent bookings and jobs
    const Booking = require('../models/Booking');
    const Job = require('../models/Job');

    const [recentBookings, pendingJobs, earnings] = await Promise.all([
      Booking.find({ workerId: worker._id })
        .populate('customerId', 'name phone')
        .sort({ createdAt: -1 })
        .limit(5),
      Job.find({ 
        'applications.workerId': worker._id,
        'applications.status': 'pending'
      })
        .populate('customerId', 'name phone')
        .sort({ createdAt: -1 })
        .limit(5),
      Booking.aggregate([
        { $match: { workerId: worker._id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$pricing.finalAmount' } } }
      ])
    ]);

    res.json({
      worker,
      dashboard: {
        totalEarnings: earnings[0]?.total || 0,
        completedJobs: worker.completedJobs,
        rating: worker.rating,
        recentBookings,
        pendingJobs
      }
    });
  } catch (error) {
    console.error('Get worker dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update worker availability
exports.updateAvailability = async (req, res) => {
  try {
    const { days, timeSlots, isAvailable } = req.body;
    
    const worker = await Worker.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: {
          'availability.days': days,
          'availability.timeSlots': timeSlots,
          'availability.isAvailable': isAvailable
        }
      },
      { new: true }
    );

    res.json({
      message: 'Availability updated successfully',
      availability: worker.availability
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
