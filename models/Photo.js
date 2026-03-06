const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalPhotoUrl: {
    type: String,
    required: true
  },
  processedPhotoUrl: {
    type: String,
    default: null
  },
  backgroundRemoved: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Try-on Photo'
  },
  description: {
    type: String,
    default: ''
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Photo', photoSchema);
