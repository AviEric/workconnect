const express = require('express');
const multer = require('multer');
const { body } = require('express-validator');
const { auth, requireRole } = require('../middleware/auth');
const {
  getWorkers,
  getWorker,
  updateWorkerProfile,
  getWorkerDashboard,
  updateAvailability
} = require('../controllers/workerController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/documents/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.originalname.split('.').pop());
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'), false);
    }
  }
});

// Validation rules
const workerProfileValidation = [
  body('primarySkill').trim().notEmpty().withMessage('Primary skill is required'),
  body('dailyRate').isNumeric().isFloat({ min: 0 }).withMessage('Daily rate must be a positive number'),
  body('skills').isArray().withMessage('Skills must be an array'),
  body('skills.*.name').trim().notEmpty().withMessage('Skill name is required'),
  body('skills.*.experience').isNumeric().isFloat({ min: 0 }).withMessage('Experience must be a positive number')
];

// Public routes
router.get('/', getWorkers);
router.get('/:id', getWorker);

// Protected routes
router.use(auth);

// Worker-specific routes
router.put('/profile', requireRole(['worker']), upload.fields([
  { name: 'aadhaar', maxCount: 1 },
  { name: 'pan', maxCount: 1 }
]), workerProfileValidation, updateWorkerProfile);

router.get('/dashboard/me', requireRole(['worker']), getWorkerDashboard);
router.put('/availability', requireRole(['worker']), updateAvailability);

module.exports = router;
