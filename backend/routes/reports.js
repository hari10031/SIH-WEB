const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const Report = require('../models/Report');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = config.UPLOADS_DIR;
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'report-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// GET /api/reports - Fetch all reports with optional filters
router.get('/', async (req, res) => {
  try {
    const {
      status,
      category,
      department,
      priority,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      lat,
      lng,
      radius
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (department) filter.department = department;
    if (priority) filter.priority = priority;

    // Add geospatial filter if coordinates and radius provided
    if (lat && lng && radius) {
      filter.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseFloat(radius) * 1000 // Convert km to meters
        }
      };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const reports = await Report.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Report.countDocuments(filter);

    res.json({
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// GET /api/reports/:id - Fetch single report
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// POST /api/reports - Create new report
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      lat,
      lng,
      address,
      reporterEmail,
      reporterPhone,
      priority
    } = req.body;

    // Validate required fields
    if (!title || !description || !category || !lat || !lng) {
      return res.status(400).json({ 
        error: 'Missing required fields: title, description, category, lat, lng' 
      });
    }

    // Create report object
    const reportData = {
      title: title.trim(),
      description: description.trim(),
      category,
      location: {
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        address: address || ''
      },
      priority: priority || 'Medium'
    };

    // Add optional fields
    if (reporterEmail) reportData.reporterEmail = reporterEmail;
    if (reporterPhone) reportData.reporterPhone = reporterPhone;

    // Add photo URL if file was uploaded
    if (req.file) {
      reportData.photoUrl = `/uploads/${req.file.filename}`;
    }

    const report = new Report(reportData);
    await report.save();

    // Emit socket event for real-time updates
    if (req.app.get('io')) {
      req.app.get('io').emit('reportCreated', report);
    }

    res.status(201).json(report);
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// PATCH /api/reports/:id - Update report
router.patch('/:id', async (req, res) => {
  try {
    const {
      status,
      priority,
      department,
      assignedTo,
      note,
      noteAuthor
    } = req.body;

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const originalStatus = report.status;

    // Update fields
    if (status) report.status = status;
    if (priority) report.priority = priority;
    if (department) report.department = department;
    if (assignedTo) report.assignedTo = assignedTo;

    // Add note if provided
    if (note && noteAuthor) {
      report.notes.push({
        text: note,
        author: noteAuthor,
        createdAt: new Date()
      });
    }

    await report.save();

    // Emit socket event for real-time updates if status changed
    if (req.app.get('io') && originalStatus !== report.status) {
      req.app.get('io').emit('reportStatusChanged', {
        reportId: report._id,
        oldStatus: originalStatus,
        newStatus: report.status,
        report
      });
    }

    res.json(report);
  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

// DELETE /api/reports/:id - Delete report (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Delete associated photo file if exists
    if (report.photoUrl) {
      const filePath = path.join(config.UPLOADS_DIR, path.basename(report.photoUrl));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('reportDeleted', { reportId: report._id });
    }

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// GET /api/reports/analytics/summary - Get analytics summary
router.get('/analytics/summary', async (req, res) => {
  try {
    const [
      totalReports,
      statusCounts,
      categoryCounts,
      priorityCounts,
      recentReports
    ] = await Promise.all([
      Report.countDocuments(),
      Report.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Report.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Report.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Report.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title status category createdAt')
    ]);

    // Calculate response times
    const resolvedReports = await Report.find({ status: 'Resolved' })
      .select('createdAt updatedAt');

    const responseTimes = resolvedReports.map(report => {
      return (new Date(report.updatedAt) - new Date(report.createdAt)) / (1000 * 60 * 60 * 24); // days
    });

    const avgResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 0;

    res.json({
      totalReports,
      statusCounts,
      categoryCounts,
      priorityCounts,
      recentReports,
      avgResponseTime: Math.round(avgResponseTime * 100) / 100
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

module.exports = router; 