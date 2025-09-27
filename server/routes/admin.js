const express = require('express');
const { auth, requireRole } = require('../middleware/auth');
const {
  getDashboardStats,
  getUsers,
  getWorkers,
  getJobs,
  getBookings,
  updateUserStatus,
  updateWorkerStatus,
  deleteUser
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(auth);
router.use(requireRole(['admin']));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.put('/users/:userId/status', updateUserStatus);
router.delete('/users/:userId', deleteUser);

// Worker management
router.get('/workers', getWorkers);
router.put('/workers/:workerId/status', updateWorkerStatus);

// Job management
router.get('/jobs', getJobs);

// Booking management
router.get('/bookings', getBookings);

module.exports = router;
