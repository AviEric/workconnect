const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  skillRequired: {
    type: String,
    required: true
  },
  location: {
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    pincode: {
      type: String,
      required: true
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  schedule: {
    preferredDate: {
      type: Date,
      required: true
    },
    preferredTime: {
      start: String, // Format: "09:00"
      end: String    // Format: "17:00"
    },
    duration: {
      type: Number, // in hours
      required: true
    },
    isFlexible: {
      type: Boolean,
      default: false
    }
  },
  budget: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      enum: ['hourly', 'daily', 'project'],
      default: 'daily'
    }
  },
  requirements: {
    experience: {
      type: Number,
      min: 0,
      default: 0
    },
    languages: [String],
    tools: [String],
    certifications: [String]
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },
  assignedWorker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker'
  },
  applications: [{
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true
    },
    proposedRate: {
      type: Number,
      required: true
    },
    message: String,
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }
  }],
  images: [String],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  estimatedCost: {
    type: Number
  },
  actualCost: {
    type: Number
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  completionDate: {
    type: Date
  },
  feedback: {
    customerRating: {
      type: Number,
      min: 1,
      max: 5
    },
    customerReview: String,
    workerRating: {
      type: Number,
      min: 1,
      max: 5
    },
    workerReview: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
jobSchema.index({ 'customerId': 1 });
jobSchema.index({ 'skillRequired': 1 });
jobSchema.index({ 'location.city': 1 });
jobSchema.index({ 'status': 1 });
jobSchema.index({ 'schedule.preferredDate': 1 });
jobSchema.index({ 'assignedWorker': 1 });

module.exports = mongoose.model('Job', jobSchema);
