const express = require('express');
const { body } = require('express-validator');
const { auth, requireRole } = require('../middleware/auth');
const {
  createBooking,
  getCustomerBookings,
  getWorkerBookings,
  updateBookingStatus,
  submitFeedback,
  getBooking
} = require('../controllers/bookingController');

const router = express.Router();

// Validation rules
const bookingValidation = [
  body('workerId').isMongoId().withMessage('Valid worker ID is required'),
  body('serviceType').trim().notEmpty().withMessage('Service type is required'),
  body('location.address').trim().notEmpty().withMessage('Address is required'),
  body('location.city').trim().notEmpty().withMessage('City is required'),
  body('location.state').trim().notEmpty().withMessage('State is required'),
  body('location.pincode').trim().isLength({ min: 6, max: 6 }).withMessage('Valid pincode is required'),
  body('schedule.date').isISO8601().withMessage('Valid date is required'),
  body('schedule.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required'),
  body('schedule.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required'),
  body('schedule.duration').isNumeric().isFloat({ min: 1 }).withMessage('Duration must be at least 1 hour'),
  body('pricing.totalAmount').isNumeric().isFloat({ min: 0 }).withMessage('Total amount must be positive'),
  body('pricing.finalAmount').isNumeric().isFloat({ min: 0 }).withMessage('Final amount must be positive')
];

// Protected routes
router.use(auth);

// Customer routes
router.post('/', requireRole(['customer']), bookingValidation, createBooking);
router.get('/customer/my-bookings', requireRole(['customer']), getCustomerBookings);

// Worker routes
router.get('/worker/my-bookings', requireRole(['worker']), getWorkerBookings);

// Common routes
router.get('/:id', getBooking);
router.put('/:id/status', updateBookingStatus);
router.post('/:id/feedback', submitFeedback);

module.exports = router;
