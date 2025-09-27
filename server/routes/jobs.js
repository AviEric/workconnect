const express = require('express');
const { body } = require('express-validator');
const { auth, requireRole } = require('../middleware/auth');
const {
  createJob,
  getJobs,
  getJob,
  applyForJob,
  handleApplication,
  getCustomerJobs
} = require('../controllers/jobController');

const router = express.Router();

// Validation rules
const jobValidation = [
  body('title').trim().isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('skillRequired').trim().notEmpty().withMessage('Skill required is mandatory'),
  body('location.address').trim().notEmpty().withMessage('Address is required'),
  body('location.city').trim().notEmpty().withMessage('City is required'),
  body('location.state').trim().notEmpty().withMessage('State is required'),
  body('location.pincode').trim().isLength({ min: 6, max: 6 }).withMessage('Valid pincode is required'),
  body('schedule.preferredDate').isISO8601().withMessage('Valid date is required'),
  body('schedule.duration').isNumeric().isFloat({ min: 1 }).withMessage('Duration must be at least 1 hour'),
  body('budget.min').isNumeric().isFloat({ min: 0 }).withMessage('Minimum budget must be positive'),
  body('budget.max').isNumeric().isFloat({ min: 0 }).withMessage('Maximum budget must be positive')
];

// Public routes
router.get('/', getJobs);
router.get('/:id', getJob);

// Protected routes
router.use(auth);

// Customer routes
router.post('/', requireRole(['customer']), jobValidation, createJob);
router.get('/customer/my-jobs', requireRole(['customer']), getCustomerJobs);
router.put('/:id/application/:applicationId', requireRole(['customer']), handleApplication);

// Worker routes
router.post('/:id/apply', requireRole(['worker']), applyForJob);

module.exports = router;
