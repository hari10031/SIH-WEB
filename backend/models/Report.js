const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  photoUrl: {
    type: String,
    default: null
  },
  location: {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180
    },
    address: {
      type: String,
      default: ''
    }
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Road Maintenance',
      'Sanitation',
      'Water Supply',
      'Electrical',
      'Public Safety',
      'Parks & Recreation',
      'Noise Complaint',
      'Building Issues',
      'Traffic',
      'Other'
    ]
  },
  status: {
    type: String,
    enum: ['Submitted', 'Acknowledged', 'In-progress', 'Resolved'],
    default: 'Submitted'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  department: {
    type: String,
    default: null
  },
  assignedTo: {
    type: String,
    default: null
  },
  notes: [{
    text: String,
    author: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  reporterEmail: {
    type: String,
    default: null
  },
  reporterPhone: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ status: 1 });
reportSchema.index({ category: 1 });
reportSchema.index({ createdAt: -1 });

// Auto-assign department based on category
reportSchema.pre('save', function(next) {
  if (!this.department && this.category) {
    const departmentMapping = {
      'Road Maintenance': 'Public Works',
      'Sanitation': 'Sanitation Department',
      'Water Supply': 'Water Department',
      'Electrical': 'Utilities Department',
      'Public Safety': 'Police Department',
      'Parks & Recreation': 'Parks Department',
      'Noise Complaint': 'Code Enforcement',
      'Building Issues': 'Building Department',
      'Traffic': 'Traffic Department',
      'Other': 'General Services'
    };
    this.department = departmentMapping[this.category] || 'General Services';
  }
  next();
});

module.exports = mongoose.model('Report', reportSchema); 