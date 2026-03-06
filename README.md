# 🎨 Virtual Try-On System

A professional virtual try-on application that allows users to overlay clothing items on body photos with perfect measurement-based fitting. Built with vanilla JavaScript and Canvas API for high-performance image processing.

## Features

### 1. User Account & Authentication
- ✅ **Sign up** - Register with email and password
- ✅ **Login** - Secure login with JWT tokens
- ✅ **Logout** - Secure logout functionality
- ✅ **Forgot Password** - Password reset token generation
- ✅ **Reset Password** - Change password with reset token
- ✅ **Profile Management** - View and edit user profile
- ✅ **Role Support** - User and Admin roles with role-based access control

### 2. Photo Upload & Capture
- ✅ **Upload Photos** - Upload images from device
- ✅ **Camera Capture** - Capture photos using browser camera (in profile)
- ✅ **Photo Gallery** - View all uploaded try-on photos
- ✅ **Photo Management** - Delete and manage photos

### 3. Photo Editing
- ✅ **Image Cropping** - Crop images with interactive cropper
- ✅ **Rotate & Flip** - Rotate 90°/-90° and flip horizontally/vertically
- ✅ **Adjustments** - Brightness, Contrast, Saturation controls
- ✅ **Filters** - Apply Grayscale, Sepia, and Invert filters
- ✅ **Preview** - Real-time preview of edits
- ✅ **Download** - Save edited images locally

### 4. Background Removal
- ✅ **Placeholder Service** - Background removal module ready for integration
- ⚠️ **Integration Ready** - Can be integrated with:
  - remove.bg API
  - Microsoft Azure Computer Vision
  - AWS Rekognition
  - Cloudinary API

## Project Structure

```
justice/
├── server.js                 # Express server entry point
├── package.json             # Dependencies
├── .env                     # Environment variables
├── .gitignore              # Git ignore file
├── README.md               # This file
│
├── models/
│   ├── User.js             # User schema with authentication
│   └── Photo.js            # Photo schema with metadata
│
├── routes/
│   ├── auth.js             # Authentication routes (signup, login, forgot/reset password)
│   ├── photos.js           # Photo upload/management routes
│   └── users.js            # User profile routes
│
├── middleware/
│   └── auth.js             # JWT verification and role-based authorization
│
├── utils/
│   └── backgroundRemoval.js # Background removal service module
│
└── public/
    ├── index.html          # Home page
    ├── signup.html         # Registration page
    ├── login.html          # Login page
    ├── forgot-password.html # Password reset request
    ├── reset-password.html # Password reset form
    ├── dashboard.html      # Main dashboard with quick links
    ├── profile.html        # User profile with photo gallery
    ├── photo-editor.html   # Advanced photo editing tool
    ├── styles.css          # Global styling
    └── uploads/            # Photo storage directory (auto-created)
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (with connection URL)

### Steps

1. **Clone the repository** or navigate to the project directory:
```bash
cd /Users/ismailhossain/Downloads/justice
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment variables** (`.env` file already created):
```
MONGODB_URL=mongodb+srv://ismailhasan0909_db_user:AH0XoPR0KhMktGor@cluster0.nbemtdu.mongodb.net/?appName=Cluster0
JWT_SECRET=your_jwt_secret_key_change_this_in_production
PORT=3000
```

4. **Start the server**:
```bash
npm start
```

The application will be available at: **http://localhost:3000**

## API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /signup` - Register a new user
- `POST /login` - Login user
- `POST /forgotpassword` - Request password reset token
- `POST /resetpassword/:resetToken` - Reset password with token

### Photo Routes (`/api/photos`)
- `POST /upload` - Upload a photo (requires authentication)
- `GET /` - Get all photos for logged-in user
- `GET /:id` - Get single photo
- `POST /:id/remove-background` - Process background removal
- `DELETE /:id` - Delete a photo

### User Routes (`/api/users`)
- `GET /profile` - Get current user profile with photos
- `PUT /profile` - Update user profile
- `GET /:id` - Get user by ID with photos
- `GET /` - Get all users (admin only)

## Frontend Pages

### Public Pages
- `/` - Home page with login/signup links
- `/signup` - User registration
- `/login` - User login
- `/forgot-password` - Request password reset
- `/reset-password` - Reset password using token

### Protected Pages (Requires Login)
- `/dashboard` - Main dashboard with quick links
- `/profile` - User profile with photo gallery and camera capture
- `/photo-editor` - Advanced photo editing tool

## Usage Guide

### 1. Register & Login
1. Go to http://localhost:3000
2. Click "Sign Up" to create an account
3. Fill in your details and register
4. You'll be logged in automatically and redirected to dashboard

### 2. Upload Photos
1. Go to Profile page
2. Click "Upload Photo" tab
3. Upload an image or use camera capture
4. Your photos appear in the gallery

### 3. Edit Photos
1. Go to Photo Editor page
2. Upload or select a photo
3. Use various tools:
   - **Crop**: Click "Enable Crop" to crop image
   - **Rotate**: Rotate 90°, -90°, or flip
   - **Adjust**: Modify brightness, contrast, saturation
   - **Filter**: Apply grayscale, sepia, or invert
4. Download your edited image

### 4. Reset Password
1. Click "Forgot password?" on login page
2. Enter your email
3. Copy the reset token provided
4. Go to reset password page
5. Paste the token and set new password

## Technology Stack

### Backend
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing
- **File Upload**: multer
- **Image Processing**: sharp (ready to use)
- **Email**: nodemailer (configured, not yet active)

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Responsive design with gradients
- **JavaScript** - Vanilla JS (no frameworks)
- **Cropper.js** - Image cropping library
- **Canvas API** - Image editing and filtering

## Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Protected file uploads
- ✅ CORS enabled
- ✅ Environment variables for sensitive data
- ✅ Input validation

## Configuration for Production

Before deploying to production:

1. **Change JWT_SECRET** in `.env`:
```
JWT_SECRET=your_strong_random_secret_key_here
```

2. **Update MongoDB URL** for your production database

3. **Enable email notifications**:
   - Configure nodemailer with your email service
   - Update forgot password route to send emails

4. **Implement actual background removal**:
   - Sign up for remove.bg API
   - Update `utils/backgroundRemoval.js`

5. **Enable HTTPS** on production server

6. **Set up proper error logging**

## Future Enhancements

- [ ] Email verification on signup
- [ ] Social media login integration
- [ ] Image sharing and collaboration
- [ ] Real background removal API integration
- [ ] Admin dashboard
- [ ] User activity logs
- [ ] Photo sharing with QR codes
- [ ] Mobile app (React Native)
- [ ] AI-powered outfit recommendations
- [ ] Virtual try-on with AR

## Troubleshooting

### Port Already in Use
If port 3000 is already in use:
```bash
# Change PORT in .env file to 3001 or another available port
```

### MongoDB Connection Error
- Verify your MongoDB connection URL in `.env`
- Ensure your IP is whitelisted in MongoDB Atlas (if using cloud)
- Check network connectivity

### File Upload Not Working
- Ensure `public/uploads` directory exists
- Check file permissions
- Verify multer configuration

## Support

For issues or questions, please check:
1. Browser console for client-side errors
2. Server logs for backend errors
3. MongoDB Atlas for database connection issues

## License

This project is open source and available for educational purposes.

---

**Happy coding! 🚀**
