const User = require('../models/User');
const Worker = require('../models/Worker');
const Job = require('../models/Job');
const Booking = require('../models/Booking');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalWorkers,
      totalJobs,
      totalBookings,
      activeWorkers,
      completedJobs,
      totalEarnings,
      recentUsers,
      recentJobs
    ] = await Promise.all([
      User.countDocuments(),
      Worker.countDocuments(),
      Job.countDocuments(),
      Booking.countDocuments(),
      Worker.countDocuments({ isActive: true, 'availability.isAvailable': true }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$pricing.finalAmount' } } }
      ]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      Job.find().sort({ createdAt: -1 }).limit(5).populate('customerId', 'name email')
    ]);

    res.json({
      stats: {
        totalUsers,
        totalWorkers,
        totalJobs,
        totalBookings,
        activeWorkers,
        completedJobs,
        totalEarnings: totalEarnings[0]?.total || 0
      },
      recentUsers,
      recentJobs
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all users with pagination
exports.getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 10, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all workers with details
exports.getWorkers = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, search } = req.query;

    const filter = {};
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) {
      filter.$or = [
        { primarySkill: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    const workers = await Worker.find(filter)
      .populate('userId', 'name email phone address')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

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

// Get all jobs
exports.getJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skillRequired: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(filter)
      .populate('customerId', 'name email phone')
      .populate('assignedWorker', 'userId')
      .populate('assignedWorker.userId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Job.countDocuments(filter);

    res.json({
      jobs,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all bookings
exports.getBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate('customerId', 'name email phone')
      .populate('workerId', 'userId')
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
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user status
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isVerified } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { isVerified },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User status updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update worker status
exports.updateWorkerStatus = async (req, res) => {
  try {
    const { workerId } = req.params;
    const { isActive, verificationStatus } = req.body;

    const updateData = {};
    if (isActive !== undefined) updateData.isActive = isActive;
    if (verificationStatus) updateData.verificationStatus = verificationStatus;

    const worker = await Worker.findByIdAndUpdate(
      workerId,
      updateData,
      { new: true }
    ).populate('userId', 'name email phone');

    if (!worker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    res.json({
      message: 'Worker status updated successfully',
      worker
    });
  } catch (error) {
    console.error('Update worker status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user has active bookings or jobs
    const [activeBookings, activeJobs] = await Promise.all([
      Booking.countDocuments({
        $or: [
          { customerId: userId, status: { $in: ['pending', 'confirmed', 'in_progress'] } },
          { 'workerId.userId': userId, status: { $in: ['pending', 'confirmed', 'in_progress'] } }
        ]
      }),
      Job.countDocuments({
        customerId: userId,
        status: { $in: ['open', 'assigned', 'in_progress'] }
      })
    ]);

    if (activeBookings > 0 || activeJobs > 0) {
      return res.status(400).json({
        message: 'Cannot delete user with active bookings or jobs'
      });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete worker profile if exists
    if (user.role === 'worker') {
      await Worker.findOneAndDelete({ userId });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
