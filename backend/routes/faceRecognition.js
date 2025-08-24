const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

const router = express.Router();

// Face Recognition Service URL
const FACE_RECOGNITION_SERVICE_URL = process.env.FACE_RECOGNITION_SERVICE_URL || 'http://localhost:5000';

// Multer setup for face recognition uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads/face-recognition';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `face-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|bmp/;
    const mimetype = allowed.test(file.mimetype);
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only image files (JPEG, JPG, PNG, GIF, BMP) under 5MB allowed'));
  }
});

// Helper function to convert image to base64
function imageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = path.extname(imagePath).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    throw new Error(`Failed to convert image to base64: ${error.message}`);
  }
}

// Helper function to call face recognition service
async function callFaceRecognitionService(endpoint, data) {
  try {
    const response = await axios.post(`${FACE_RECOGNITION_SERVICE_URL}${endpoint}`, data, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds timeout
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`Face recognition service error: ${error.response.data.error || error.response.statusText}`);
    } else if (error.request) {
      throw new Error('Face recognition service is not responding');
    } else {
      throw new Error(`Request error: ${error.message}`);
    }
  }
}

/**
 * POST /api/face-recognition/match
 * Upload an image and find matching faces in the database
 */
router.post('/match', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    console.log(`Processing face match request for file: ${req.file.filename}`);

    // Convert uploaded image to base64
    const base64Image = imageToBase64(req.file.path);

    // Call face recognition service to find matches
    const matchResult = await callFaceRecognitionService('/match', {
      image_data: base64Image
    });

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (matchResult.matches && matchResult.matches.length > 0) {
      // Get the best match
      const bestMatch = matchResult.matches[0];
      
      // Query MongoDB to get full child information
      const Report = require('../models/Report');
      const childReport = await Report.findById(bestMatch.report_id);

      if (childReport) {
        res.json({
          success: true,
          match_found: true,
          confidence: bestMatch.confidence,
          child_info: {
            id: childReport._id,
            childFirstName: childReport.childFirstName,
            childLastName: childReport.childLastName,
            childAge: childReport.childAge,
            childGender: childReport.childGender,
            childLocation: childReport.childLocation,
            childLostDate: childReport.childLostDate,
            childAddress: childReport.childAddress,
            childImage: childReport.childImage,
            parentFirstName: childReport.parentFirstName,
            parentLastName: childReport.parentLastName,
            parentPhone: childReport.parentPhone,
            parentEmail: childReport.parentEmail,
            parentAddress: childReport.parentAddress,
            description: childReport.description,
            createdAt: childReport.createdAt
          },
          all_matches: matchResult.matches
        });
      } else {
        res.json({
          success: true,
          match_found: false,
          message: 'Face matched but no corresponding report found in database',
          matches: matchResult.matches
        });
      }
    } else {
      res.json({
        success: true,
        match_found: false,
        message: 'No matching faces found in the database'
      });
    }

  } catch (error) {
    console.error('Face recognition match error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ 
      error: 'Face recognition failed',
      details: error.message 
    });
  }
});

/**
 * POST /api/face-recognition/encode
 * Encode a face from a report and store it in the face recognition database
 */
router.post('/encode', async (req, res) => {
  try {
    const { reportId, imagePath, metadata } = req.body;

    if (!reportId || !imagePath) {
      return res.status(400).json({ error: 'Missing required fields: reportId and imagePath' });
    }

    // Check if image file exists
    const fullImagePath = path.join(__dirname, '..', imagePath);
    if (!fs.existsSync(fullImagePath)) {
      return res.status(404).json({ error: 'Image file not found' });
    }

    console.log(`Encoding face for report ID: ${reportId}`);

    // Convert image to base64
    const base64Image = imageToBase64(fullImagePath);

    // Call face recognition service to encode the face
    const encodeResult = await callFaceRecognitionService('/encode', {
      report_id: reportId,
      image_data: base64Image,
      metadata: metadata || {}
    });

    res.json({
      success: true,
      message: 'Face encoded successfully',
      report_id: reportId,
      encode_result: encodeResult
    });

  } catch (error) {
    console.error('Face encoding error:', error);
    res.status(500).json({ 
      error: 'Face encoding failed',
      details: error.message 
    });
  }
});

/**
 * GET /api/face-recognition/status
 * Check the status of the face recognition service
 */
router.get('/status', async (req, res) => {
  try {
    const response = await axios.get(`${FACE_RECOGNITION_SERVICE_URL}/health`, {
      timeout: 5000
    });
    
    res.json({
      service_status: 'online',
      service_response: response.data
    });
  } catch (error) {
    res.status(503).json({
      service_status: 'offline',
      error: error.message
    });
  }
});

/**
 * GET /api/face-recognition/list
 * List all encoded faces in the recognition database
 */
router.get('/list', async (req, res) => {
  try {
    const response = await axios.get(`${FACE_RECOGNITION_SERVICE_URL}/list`, {
      timeout: 10000
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Error listing encoded faces:', error);
    res.status(500).json({ 
      error: 'Failed to list encoded faces',
      details: error.message 
    });
  }
});

/**
 * DELETE /api/face-recognition/delete/:reportId
 * Delete an encoded face from the recognition database
 */
router.delete('/delete/:reportId', async (req, res) => {
  try {
    const { reportId } = req.params;
    
    const response = await axios.delete(`${FACE_RECOGNITION_SERVICE_URL}/delete/${reportId}`, {
      timeout: 10000
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Error deleting encoded face:', error);
    res.status(500).json({ 
      error: 'Failed to delete encoded face',
      details: error.message 
    });
  }
});

module.exports = router;

