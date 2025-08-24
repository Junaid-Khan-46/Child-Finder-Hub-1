const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Report = require('./models/Report');
const ParrentFind = require('./models/ParrentFind');
const User = require('./models/User');
const Donation = require('./models/Donation');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/mydatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

// Define JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'childfinderhub-secret-key';

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donations', require('./routes/donations'));
app.use('/api/image-match', require('./routes/imageMatch'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/face-recognition', require('./routes/faceRecognition'));

// Multer setup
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

// ✅ POST /api/report
app.post('/api/report', upload.fields([
  { name: 'childImage', maxCount: 1 },
  { name: 'parentImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const body = req.body;
    const files = req.files;
    const newReport = new Report({
      ...body,
      childImage: files.childImage?.[0]?.path || null,
      parentImage: files.parentImage?.[0]?.path || null
    });
    
    const savedReport = await newReport.save();
    
    // Automatically encode the child's face if image is provided
    if (files.childImage && files.childImage[0]) {
      try {
        const axios = require('axios');
        const fs = require('fs');
        
        // Convert image to base64
        const imagePath = files.childImage[0].path;
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');
        const mimeType = path.extname(imagePath).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
        const dataUri = `data:${mimeType};base64,${base64Image}`;
        
        // Call face recognition service to encode the face
        const faceServiceUrl = process.env.FACE_RECOGNITION_SERVICE_URL || 'http://localhost:5000';
        await axios.post(`${faceServiceUrl}/encode`, {
          report_id: savedReport._id.toString(),
          image_data: dataUri,
          metadata: {
            child_name: `${body.childFirstName} ${body.childLastName}`,
            age: body.childAge,
            gender: body.childGender,
            location: body.childLocation,
            lost_date: body.childLostDate
          }
        }, {
          timeout: 30000
        });
        
        console.log(`✅ Face encoded for report ID: ${savedReport._id}`);
      } catch (faceError) {
        console.error('⚠️ Face encoding failed (report still saved):', faceError.message);
        // Don't fail the report submission if face encoding fails
      }
    }
    
    res.status(201).json({ 
      message: '✅ Report submitted successfully!',
      reportId: savedReport._id
    });
  } catch (err) {
    console.error('Error saving report:', err);
    res.status(500).json({ error: '❌ Failed to save report' });
  }
});

// ✅ GET /api/report (needed by React)
app.get('/api/report', async (req, res) => {
  try {
    const reports = await Report.find();
    res.json(reports);
  } catch (err) {
    console.error('Failed to fetch reports:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// ✅ POST /api/parrentfind
app.post('/api/parrentfind', upload.single('childImage'), async (req, res) => {
  try {
    const body = req.body;
    const file = req.file;
    const newParrentFind = new ParrentFind({
      ...body,
      childImage: file?.path || null
    });
    await newParrentFind.save();
    res.status(201).json({ message: '✅ Parrent Find report submitted successfully!' });
  } catch (err) {
    console.error('Error saving parrentfind:', err);
    res.status(500).json({ error: '❌ Failed to save parrent find report' });
  }
});

// ✅ GET /api/parrentfind
app.get('/api/parrentfind', async (req, res) => {
  try {
    const reports = await ParrentFind.find();
    res.json(reports);
  } catch (err) {
    console.error('Failed to fetch parrentfind reports:', err);
    res.status(500).json({ error: 'Failed to fetch parrentfind reports' });
  }
});

// ✅ Global error handler (for multer and others)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message.includes('Only JPEG')) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(3001, () => {
  console.log('🚀 Server running on port 3001');
});
