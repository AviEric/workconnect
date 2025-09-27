const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  serviceType: {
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
    date: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    duration: {
      type: Number, // in hours
      required: true
    }
  },
  pricing: {
    hourlyRate: Number,
    dailyRate: Number,
    totalAmount: {
      type: Number,
      required: true
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    finalAmount: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'online', 'card'],
    default: 'cash'
  },
  notes: {
    customer: String,
    worker: String
  },
  cancellationReason: {
    type: String
  },
  cancelledBy: {
    type: String,
    enum: ['customer', 'worker', 'admin']
  },
  cancellationDate: {
    type: Date
  },
  completionNotes: {
    type: String
  },
  images: [String],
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
    workerReview: String,
    submittedAt: Date
  },
  tracking: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    notes: String
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
bookingSchema.index({ 'customerId': 1 });
bookingSchema.index({ 'workerId': 1 });
bookingSchema.index({ 'status': 1 });
bookingSchema.index({ 'schedule.date': 1 });
bookingSchema.index({ 'paymentStatus': 1 });

module.exports = mongoose.model('Booking', bookingSchema);
