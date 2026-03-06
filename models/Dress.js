const mongoose = require('mongoose');

const dressSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a dress name'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    enum: ['Casual', 'Party', 'Wedding', 'Ethnic', 'Formal', 'Sports', 'Beach', 'Designer'],
    required: true
  },
  color: [String], // Array of colors
  size: [String], // Array of sizes (XS, S, M, L, XL, XXL)
  style: {
    type: String,
    enum: ['Bodycon', 'A-Line', 'Fit & Flare', 'Shift', 'Wrap', 'Maxi', 'Mini', 'Midi'],
    default: 'A-Line'
  },
  price: {
    type: Number,
    required: true
  },
  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  image: {
    type: String,
    required: true // URL to dress image
  },
  detailImages: [String], // Multiple dress images
  featured: {
    type: Boolean,
    default: false
  },
  inStock: {
    type: Boolean,
    default: true
  },
  fabric: {
    type: String,
    default: 'Cotton Blend'
  },
  occasion: [String], // Specific occasions
  tryOns: [{
    userId: mongoose.Schema.Types.ObjectId,
    photoUrl: String,
    adjustments: {
      x: Number,
      y: Number,
      scale: Number,
      rotation: Number
    },
    createdAt: Date
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Dress', dressSchema);
