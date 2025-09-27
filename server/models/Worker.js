const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  skills: [{
    name: {
      type: String,
      required: true
    },
    experience: {
      type: Number,
      required: true,
      min: 0
    },
    description: String
  }],
  primarySkill: {
    type: String,
    required: true
  },
  dailyRate: {
    type: Number,
    required: true,
    min: 0
  },
  hourlyRate: {
    type: Number,
    min: 0
  },
  availability: {
    days: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }],
    timeSlots: [{
      start: String, // Format: "09:00"
      end: String    // Format: "18:00"
    }],
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  workRadius: {
    type: Number,
    default: 10, // in kilometers
    min: 1,
    max: 50
  },
  languages: [{
    type: String,
    enum: ['English', 'Hindi', 'Bengali', 'Telugu', 'Marathi', 'Tamil', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi']
  }],
  documents: {
    aadhaar: {
      number: String,
      document: String // file path
    },
    pan: {
      number: String,
      document: String
    },
    other: [{
      name: String,
      document: String
    }]
  },
  verificationStatus: {
    aadhaar: {
      type: Boolean,
      default: false
    },
    pan: {
      type: Boolean,
      default: false
    },
    profile: {
      type: Boolean,
      default: false
    },
    overall: {
      type: Boolean,
      default: false
    }
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  completedJobs: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  bio: {
    type: String,
    maxlength: 500
  },
  portfolio: [{
    title: String,
    description: String,
    images: [String],
    date: Date
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for location-based searches
workerSchema.index({ 'userId': 1 });
workerSchema.index({ 'primarySkill': 1 });
workerSchema.index({ 'availability.isAvailable': 1 });

module.exports = mongoose.model('Worker', workerSchema);
