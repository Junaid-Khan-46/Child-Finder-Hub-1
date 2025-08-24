const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');
const ParrentFind = require('../models/ParrentFind');

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png/;
    const mimetype = allowed.test(file.mimetype);
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only JPEG, JPG, PNG images under 2MB allowed'));
  }
});

// @route   POST api/image-match
// @desc    Upload and process image for matching
// @access  Public
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    // In a real implementation, this would use face-api.js to process the image
    // For now, we'll simulate the image matching process
    
    // Get all child reports to compare against
    const childReports = await ParrentFind.find();
    
    // Simulate matching process
    // In a real implementation, this would use face-api.js to compare faces
    const matchResults = {
      matched: false,
      matchedReports: []
    };
    
    // For demo purposes, randomly determine if there's a match
    // In a real implementation, this would be based on actual face comparison
    if (childReports.length > 0 && Math.random() > 0.5) {
      // Randomly select a report as a match
      const randomIndex = Math.floor(Math.random() * childReports.length);
      matchResults.matched = true;
      matchResults.matchedReports = [childReports[randomIndex]];
    }
    
    res.json({
      success: true,
      imagePath: req.file.path,
      matchResults
    });
  } catch (err) {
    console.error('Error in image matching:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
