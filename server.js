const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URL)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/photos', require('./routes/photos'));
app.use('/api/users', require('./routes/users'));
app.use('/api/dresses', require('./routes/dresses'));

// Serve HTML pages
app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/forgot-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forgot-password.html'));
});

app.get('/reset-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'reset-password.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

app.get('/photo-editor', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'photo-editor.html'));
});

app.get('/camera', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'camera.html'));
});

app.get('/gallery', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'gallery.html'));
});

app.get('/dress-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dress-details.html'));
});

app.get('/virtual-tryon', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'virtual-tryon.html'));
});

app.get('/real-tryon', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'real-tryon.html'));
});

app.get('/advanced-tryon', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'advanced-tryon.html'));
});

app.get('/advanced-tryon-v2', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'advanced-tryon-v2.html'));
});

app.get('/diagnostics', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'diagnostics.html'));
});

app.get('/tryon-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'tryon-test.html'));
});

app.get('/real-vton', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'real-vton.html'));
});

app.get('/body-dress-tryon', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'body-dress-tryon.html'));
});

app.get('/body-aware-tryon', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'body-aware-tryon.html'));
});

app.get('/vton-simple', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'vton-simple.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
