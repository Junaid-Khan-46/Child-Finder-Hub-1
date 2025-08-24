const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Report = require('../models/Report');
const ParrentFind = require('../models/ParrentFind');
const Donation = require('../models/Donation');
const auth = require('../middleware/auth');

// Admin authentication middleware
const adminAuth = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('x-auth-token');
    
    // Check if no token
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }
    
    // Verify token
    const JWT_SECRET = process.env.JWT_SECRET || 'childfinderhub-admin-secret-key';
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Check if admin role
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized as admin' });
    }
    
    // Add admin to request
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    req.admin = admin;
    next();
  } catch (err) {
    console.error('Admin auth error:', err);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// @route   POST /api/admin/login
// @desc    Admin login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }
    
    // Check if admin exists
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ error: 'Invalid email' });
    }
    
    // Check password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid password' });
    }
    
    // Update last login
    admin.lastLogin = Date.now();
    await admin.save();
    
    // Return token
    const token = admin.generateAuthToken();
    res.json({ 
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/admin/register
// @desc    Register a new admin (protected, only existing admins can create new admins)
// @access  Private/Admin
router.post('/register', adminAuth, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }
    
    // Check if admin already exists
    let admin = await Admin.findOne({ email });
    if (admin) {
      return res.status(400).json({ error: 'Admin already exists' });
    }
    
    // Create new admin
    admin = new Admin({
      name,
      email,
      password
    });
    
    await admin.save();
    
    res.status(201).json({ message: 'Admin created successfully' });
  } catch (err) {
    console.error('Admin registration error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/me
// @desc    Get current admin
// @access  Private/Admin
router.get('/me', adminAuth, async (req, res) => {
  try {
    res.json(req.admin);
  } catch (err) {
    console.error('Get admin error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const reportCount = await Report.countDocuments();
    const foundCount = await ParrentFind.countDocuments();
    const donationCount = await Donation.countDocuments();
    const donationTotal = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    
    // Get recent reports
    const recentReports = await Report.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    // Get recent found reports
    const recentFound = await ParrentFind.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({
      stats: {
        userCount,
        reportCount,
        foundCount,
        donationCount,
        donationTotal: donationTotal.length > 0 ? donationTotal[0].total : 0
      },
      recentReports,
      recentFound
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/users/:id
// @desc    Get user by ID
// @access  Private/Admin
router.get('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user
// @access  Private/Admin
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const { name, email, isActive } = req.body;
    
    // Build user object
    const userFields = {};
    if (name) userFields.name = name;
    if (email) userFields.email = email;
    if (isActive !== undefined) userFields.isActive = isActive;
    
    // Update user
    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: userFields },
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private/Admin
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    await User.findByIdAndRemove(req.params.id);
    res.json({ message: 'User removed' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/reports
// @desc    Get all reports
// @access  Private/Admin
router.get('/reports', adminAuth, async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/reports/:id
// @desc    Get report by ID
// @access  Private/Admin
router.get('/reports/:id', adminAuth, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  } catch (err) {
    console.error('Get report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/admin/reports/:id
// @desc    Update report
// @access  Private/Admin
router.put('/reports/:id', adminAuth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    // Build report object
    const reportFields = {};
    if (status) reportFields.status = status;
    if (notes) reportFields.adminNotes = notes;
    
    // Update report
    let report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    report = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: reportFields },
      { new: true }
    );
    
    res.json(report);
  } catch (err) {
    console.error('Update report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/admin/reports/:id
// @desc    Delete report
// @access  Private/Admin
router.delete('/reports/:id', adminAuth, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    await Report.findByIdAndRemove(req.params.id);
    res.json({ message: 'Report removed' });
  } catch (err) {
    console.error('Delete report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/found
// @desc    Get all found reports
// @access  Private/Admin
router.get('/found', adminAuth, async (req, res) => {
  try {
    const found = await ParrentFind.find().sort({ createdAt: -1 });
    res.json(found);
  } catch (err) {
    console.error('Get found reports error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/found/:id
// @desc    Get found report by ID
// @access  Private/Admin
router.get('/found/:id', adminAuth, async (req, res) => {
  try {
    const found = await ParrentFind.findById(req.params.id);
    if (!found) {
      return res.status(404).json({ error: 'Found report not found' });
    }
    res.json(found);
  } catch (err) {
    console.error('Get found report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/admin/found/:id
// @desc    Update found report
// @access  Private/Admin
router.put('/found/:id', adminAuth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    // Build found report object
    const foundFields = {};
    if (status) foundFields.status = status;
    if (notes) foundFields.adminNotes = notes;
    
    // Update found report
    let found = await ParrentFind.findById(req.params.id);
    if (!found) {
      return res.status(404).json({ error: 'Found report not found' });
    }
    
    found = await ParrentFind.findByIdAndUpdate(
      req.params.id,
      { $set: foundFields },
      { new: true }
    );
    
    res.json(found);
  } catch (err) {
    console.error('Update found report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/admin/found/:id
// @desc    Delete found report
// @access  Private/Admin
router.delete('/found/:id', adminAuth, async (req, res) => {
  try {
    const found = await ParrentFind.findById(req.params.id);
    if (!found) {
      return res.status(404).json({ error: 'Found report not found' });
    }
    
    await ParrentFind.findByIdAndRemove(req.params.id);
    res.json({ message: 'Found report removed' });
  } catch (err) {
    console.error('Delete found report error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/donations
// @desc    Get all donations
// @access  Private/Admin
router.get('/donations', adminAuth, async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    console.error('Get donations error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/matches
// @desc    Get all image matches
// @access  Private/Admin
router.get('/matches', adminAuth, async (req, res) => {
  try {
    // This will be implemented with the image matching model
    res.json({ message: 'Image matching results will be available here' });
  } catch (err) {
    console.error('Get matches error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
