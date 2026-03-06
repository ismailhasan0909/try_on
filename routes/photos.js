const express = require('express');
const multer = require('multer');
const path = require('path');
const Photo = require('../models/Photo');
const { protect } = require('../middleware/auth');
const BackgroundRemovalService = require('../utils/backgroundRemoval');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// @route   POST /api/photos/upload
// @desc    Upload a photo
// @access  Private
router.post('/upload', protect, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { title, description } = req.body;

    const photo = await Photo.create({
      userId: req.userId,
      originalPhotoUrl: `/uploads/${req.file.filename}`,
      title: title || 'Try-on Photo',
      description: description || ''
    });

    res.status(201).json({
      success: true,
      message: 'Photo uploaded successfully',
      photo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/photos
// @desc    Get all photos for logged-in user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const photos = await Photo.find({ userId: req.userId }).sort({ uploadedAt: -1 });

    res.status(200).json({
      success: true,
      count: photos.length,
      photos
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/photos/:id
// @desc    Get single photo
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    if (photo.userId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this photo'
      });
    }

    res.status(200).json({
      success: true,
      photo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/photos/:id/remove-background
// @desc    Remove background from photo
// @access  Private
router.post('/:id/remove-background', protect, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    if (photo.userId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this photo'
      });
    }

    // Call background removal service
    const result = BackgroundRemovalService.removeBackground(
      path.join(__dirname, '../public', photo.originalPhotoUrl),
      path.join(__dirname, '../public/uploads/processed-' + Date.now() + '.png')
    );

    photo.backgroundRemoved = true;
    photo.processedPhotoUrl = `/uploads/processed-${Date.now()}.png`;
    await photo.save();

    res.status(200).json({
      success: true,
      message: 'Background removal processed',
      photo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   DELETE /api/photos/:id
// @desc    Delete photo
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    if (photo.userId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this photo'
      });
    }

    await Photo.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
