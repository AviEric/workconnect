const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Mock data
const mockUsers = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    role: 'customer',
    isVerified: true
  },
  {
    id: '2',
    name: 'Rajesh Kumar',
    email: 'rajesh@example.com',
    phone: '9876543211',
    role: 'worker',
    isVerified: true,
    primarySkill: 'Painter',
    dailyRate: 1500,
    rating: { average: 4.5, count: 25 },
    availability: { isAvailable: true },
    completedJobs: 45
  }
];

const mockWorkers = [
  {
    _id: '1',
    userId: 'Rajesh Kumar',
    primarySkill: 'Painter',
    dailyRate: 1500,
    hourlyRate: 200,
    skills: [
      { name: 'House Painting', experience: 5 },
      { name: 'Wall Painting', experience: 3 }
    ],
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      timeSlots: [{ start: '09:00', end: '18:00' }],
      isAvailable: true
    },
    workRadius: 10,
    languages: ['Hindi', 'English'],
    rating: { average: 4.5, count: 25 },
    completedJobs: 45,
    totalEarnings: 67500,
    bio: 'Experienced painter with 5+ years in residential and commercial painting.',
    isActive: true
  },
  {
    _id: '2',
    userId: 'Amit Singh',
    primarySkill: 'Labour',
    dailyRate: 800,
    hourlyRate: 100,
    skills: [
      { name: 'Construction Labour', experience: 8 },
      { name: 'Loading/Unloading', experience: 6 }
    ],
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      timeSlots: [{ start: '08:00', end: '17:00' }],
      isAvailable: true
    },
    workRadius: 15,
    languages: ['Hindi', 'Punjabi'],
    rating: { average: 4.2, count: 18 },
    completedJobs: 32,
    totalEarnings: 25600,
    bio: 'Hardworking labourer available for construction and manual work.',
    isActive: true
  }
];

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'WorkConnect API is running (Demo Mode)' });
});

// Mock authentication routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Simple mock authentication
  if (email === 'customer@test.com' && password === 'password') {
    res.json({
      message: 'Login successful',
      token: 'mock-jwt-token',
      user: mockUsers[0]
    });
  } else if (email === 'worker@test.com' && password === 'password') {
    res.json({
      message: 'Login successful',
      token: 'mock-jwt-token',
      user: mockUsers[1]
    });
  } else {
    res.status(400).json({ message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password, role } = req.body;
  
  // Mock registration
  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    phone,
    role: role || 'customer',
    isVerified: false
  };
  
  res.status(201).json({
    message: 'User registered successfully',
    token: 'mock-jwt-token',
    user: newUser
  });
});

app.get('/api/auth/profile', (req, res) => {
  // Mock profile - return first user for demo
  res.json({ user: mockUsers[0] });
});

// Mock workers routes
app.get('/api/workers', (req, res) => {
  const { skill, city, minRate, maxRate, page = 1, limit = 10 } = req.query;
  
  let filteredWorkers = [...mockWorkers];
  
  if (skill) {
    filteredWorkers = filteredWorkers.filter(w => 
      w.primarySkill.toLowerCase().includes(skill.toLowerCase())
    );
  }
  
  if (minRate) {
    filteredWorkers = filteredWorkers.filter(w => w.dailyRate >= Number(minRate));
  }
  
  if (maxRate) {
    filteredWorkers = filteredWorkers.filter(w => w.dailyRate <= Number(maxRate));
  }
  
  res.json({
    workers: filteredWorkers,
    pagination: {
      current: parseInt(page),
      pages: Math.ceil(filteredWorkers.length / limit),
      total: filteredWorkers.length
    }
  });
});

app.get('/api/workers/:id', (req, res) => {
  const worker = mockWorkers.find(w => w._id === req.params.id);
  if (!worker) {
    return res.status(404).json({ message: 'Worker not found' });
  }
  res.json(worker);
});

// Mock jobs routes
app.get('/api/jobs', (req, res) => {
  res.json({
    jobs: [],
    pagination: {
      current: 1,
      pages: 0,
      total: 0
    }
  });
});

// Mock bookings routes
app.get('/api/bookings/customer/my-bookings', (req, res) => {
  res.json({
    bookings: [],
    pagination: {
      current: 1,
      pages: 0,
      total: 0
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (Demo Mode - No Database)`);
});
