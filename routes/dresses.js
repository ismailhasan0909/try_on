const express = require('express');
const Dress = require('../models/Dress');
const { protect } = require('../middleware/auth');
const { VirtualTryOnPipeline } = require('../services/VirtualTryOn');

const router = express.Router();

// @route   GET /api/dresses
// @desc    Get all dresses with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    let query = {};

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by color
    if (req.query.color) {
      query.color = req.query.color;
    }

    // Filter by size
    if (req.query.size) {
      query.size = req.query.size;
    }

    // Filter by style
    if (req.query.style) {
      query.style = req.query.style;
    }

    // Filter by price range
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
    }

    // Only in stock
    if (req.query.inStock === 'true') {
      query.inStock = true;
    }

    // Search by name
    if (req.query.search) {
      query.name = { $regex: req.query.search, $options: 'i' };
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const dresses = await Dress.find(query)
      .sort({ featured: -1, rating: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Dress.countDocuments(query);

    res.status(200).json({
      success: true,
      count: dresses.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      dresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/dresses/featured
// @desc    Get featured dresses
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const dresses = await Dress.find({ featured: true }).limit(8);

    res.status(200).json({
      success: true,
      count: dresses.length,
      dresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/dresses/categories
// @desc    Get all categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Dress.distinct('category');

    res.status(200).json({
      success: true,
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/dresses/:id
// @desc    Get single dress by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const dress = await Dress.findById(req.params.id);

    if (!dress) {
      return res.status(404).json({
        success: false,
        message: 'Dress not found'
      });
    }

    res.status(200).json({
      success: true,
      dress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/dresses/:id/try-on
// @desc    Execute virtual try-on pipeline
// @access  Private
router.post('/:id/try-on', protect, async (req, res) => {
  try {
    const { userPhotoUrl } = req.body;

    if (!userPhotoUrl) {
      return res.status(400).json({
        success: false,
        message: 'User photo URL is required'
      });
    }

    const dress = await Dress.findById(req.params.id);

    if (!dress) {
      return res.status(404).json({
        success: false,
        message: 'Dress not found'
      });
    }

    // Execute try-on pipeline
    const dressConfig = {
      style: dress.style,
      length: 'Midi', // Default length
      color: dress.color[0],
      widthPadding: 0.15,
      heightMultiplier: 1.0,
      waistFit: 'fitted'
    };

    const pipelineResult = await VirtualTryOnPipeline.executePipeline(
      userPhotoUrl,
      dressConfig
    );

    if (!pipelineResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Try-on pipeline failed',
        error: pipelineResult.error
      });
    }

    res.status(200).json({
      success: true,
      message: 'Virtual try-on completed successfully',
      dressId: dress._id,
      dressName: dress.name,
      tryOnData: pipelineResult.pipeline
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/dresses/:id/save-tryon
// @desc    Save try-on result
// @access  Private
router.post('/:id/save-tryon', protect, async (req, res) => {
  try {
    const { photoUrl, adjustments } = req.body;
    const dress = await Dress.findById(req.params.id);

    if (!dress) {
      return res.status(404).json({
        success: false,
        message: 'Dress not found'
      });
    }

    // Add try-on to dress
    dress.tryOns.push({
      userId: req.userId,
      photoUrl,
      adjustments,
      createdAt: new Date()
    });

    await dress.save();

    res.status(201).json({
      success: true,
      message: 'Try-on saved successfully',
      dress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/dresses/:id/adjustments
// @desc    Get adjustment recommendations
// @access  Public
router.get('/:id/adjustments', async (req, res) => {
  try {
    const dress = await Dress.findById(req.params.id);

    if (!dress) {
      return res.status(404).json({
        success: false,
        message: 'Dress not found'
      });
    }

    // Get pipeline status
    const pipelineStatus = VirtualTryOnPipeline.getPipelineStatus();

    res.status(200).json({
      success: true,
      dress: {
        id: dress._id,
        name: dress.name,
        style: dress.style
      },
      adjustmentGuidelines: {
        xAxis: {
          min: -0.2,
          max: 0.2,
          step: 0.01,
          description: 'Horizontal position'
        },
        yAxis: {
          min: -0.2,
          max: 0.2,
          step: 0.01,
          description: 'Vertical position'
        },
        scale: {
          min: 0.5,
          max: 2.0,
          step: 0.1,
          description: 'Dress size'
        },
        rotation: {
          min: 0,
          max: 360,
          step: 5,
          description: 'Dress rotation'
        }
      },
      pipelineStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
