const Job = require('../models/Job');
const Worker = require('../models/Worker');
const { validationResult } = require('express-validator');

// Create new job posting
exports.createJob = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const jobData = {
      ...req.body,
      customerId: req.user.id
    };

    const job = new Job(jobData);
    await job.save();

    res.status(201).json({
      message: 'Job posted successfully',
      job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get jobs with filtering and pagination
exports.getJobs = async (req, res) => {
  try {
    const {
      skill,
      city,
      minBudget,
      maxBudget,
      status = 'open',
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const filter = { status };

    // Apply filters
    if (skill) {
      filter.skillRequired = { $regex: skill, $options: 'i' };
    }

    if (city) {
      filter['location.city'] = { $regex: city, $options: 'i' };
    }

    if (minBudget || maxBudget) {
      filter['budget.max'] = {};
      if (minBudget) filter['budget.max'].$gte = Number(minBudget);
      if (maxBudget) filter['budget.max'].$lte = Number(maxBudget);
    }

    // Sort options
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const jobs = await Job.find(filter)
      .populate('customerId', 'name phone')
      .populate('assignedWorker', 'userId dailyRate rating')
      .populate('assignedWorker.userId', 'name')
      .sort(sort)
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

// Get single job by ID
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('customerId', 'name phone email')
      .populate('assignedWorker', 'userId dailyRate rating')
      .populate('assignedWorker.userId', 'name phone')
      .populate('applications.workerId', 'userId dailyRate rating')
      .populate('applications.workerId.userId', 'name phone');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Apply for a job
exports.applyForJob = async (req, res) => {
  try {
    const { proposedRate, message } = req.body;
    const jobId = req.params.id;
    const workerId = req.user.workerId;

    if (!workerId) {
      return res.status(400).json({ message: 'Worker profile required' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'Job is no longer accepting applications' });
    }

    // Check if already applied
    const existingApplication = job.applications.find(
      app => app.workerId.toString() === workerId.toString()
    );

    if (existingApplication) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    job.applications.push({
      workerId,
      proposedRate,
      message
    });

    await job.save();

    res.json({
      message: 'Application submitted successfully',
      application: job.applications[job.applications.length - 1]
    });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Accept/Reject job application
exports.handleApplication = async (req, res) => {
  try {
    const { applicationId, status } = req.body;
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.customerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const application = job.applications.id(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;

    if (status === 'accepted') {
      job.assignedWorker = application.workerId;
      job.status = 'assigned';
      job.estimatedCost = application.proposedRate;
    }

    await job.save();

    res.json({
      message: `Application ${status} successfully`,
      job
    });
  } catch (error) {
    console.error('Handle application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get customer's jobs
exports.getCustomerJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { customerId: req.user.id };
    if (status) filter.status = status;

    const jobs = await Job.find(filter)
      .populate('assignedWorker', 'userId dailyRate rating')
      .populate('assignedWorker.userId', 'name phone')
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
    console.error('Get customer jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
