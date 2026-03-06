# Camera Feature Guide

## Overview
The camera feature allows you to take photos directly from your computer's camera and save them to your profile.

## Accessing the Camera

### Method 1: From Dashboard
1. Login to your account
2. Click **"📸 Take Photo"** card on the dashboard
3. You'll be taken to the camera page

### Method 2: From Profile
1. Go to your Profile page
2. Click the **"📸 Open Camera"** tab
3. The camera interface will open

### Direct URL
You can also visit: `http://localhost:3000/camera`

## How to Use

### 1. **Select Camera Device**
   - If you have multiple cameras, select which one to use from the dropdown
   - The app will automatically detect all connected cameras

### 2. **Adjust Settings**
   - **Resolution**: Choose between Low, HD, or Full HD quality
   - **Flip Buttons**: Mirror the image horizontally or vertically
   - **Filters**: Apply effects:
     - None (default)
     - B&W (Black & White)
     - Sepia (Vintage effect)
     - Blur (Soft effect)

### 3. **Take a Photo**
   - Click the large **⭕ circle button** in the center to capture
   - The photo preview will appear immediately

### 4. **After Capturing**
   - **Save Photo**: Saves to your profile and MongoDB database
   - **Download**: Downloads the photo to your computer as JPG
   - **Retake**: Takes another photo (the button appears after capture)

### 5. **Additional Controls**
   - **💡 Flash Button**: Toggle flash on/off (visual indicator)
   - **🔄 Switch Camera**: Quickly switch between front/back cameras
   - **Preview Panel**: See a small preview of your captured photo

## Features

### Camera Controls
- ✅ Multiple camera support
- ✅ Resolution selection (640p, 720p, 1080p)
- ✅ Image flipping (horizontal & vertical)
- ✅ Real-time filters
- ✅ Flash toggle
- ✅ Camera switching

### Photo Management
- ✅ Instant preview after capture
- ✅ Save directly to your profile
- ✅ Download as JPEG
- ✅ Statistics display (photos taken, file size)
- ✅ Photo counter

### Quality & Performance
- ✅ High-quality JPEG output (95% quality)
- ✅ Responsive design (works on mobile & desktop)
- ✅ Fast capture and save
- ✅ Real-time filter processing

## Tips & Tricks

1. **Better Lighting**: Make sure you're in a well-lit environment for better photo quality
2. **Flip for Selfies**: Use the flip buttons if you need a mirror effect
3. **Try Filters**: Experiment with different filters before saving
4. **Check Preview**: Always check the preview before saving
5. **High Resolution**: Choose Full HD for best quality (requires good lighting)
6. **Quick Saves**: Photos are saved instantly to your profile

## Permissions

When you first use the camera:
1. Your browser will ask for camera permission
2. Click **"Allow"** to grant access
3. If you deny, you won't be able to use the camera

**To re-enable:**
- macOS: System Preferences → Security & Privacy → Camera
- Windows: Settings → Privacy & Security → Camera
- Linux: Grant permissions through your browser

## Troubleshooting

### Camera Not Starting
- Check if you've granted camera permissions
- Try a different camera from the dropdown
- Refresh the page and try again
- Check browser console for errors

### No Cameras Found
- Make sure a camera device is connected
- Try a different USB camera or built-in webcam
- Restart your browser

### Low Quality Photos
- Try Full HD resolution
- Ensure better lighting
- Move closer to the camera

### Permission Denied
- Grant camera permission in browser settings
- Clear browser cache and cookies
- Try in incognito mode

## Photo Storage

- Photos are automatically saved to your profile
- Photos are stored in MongoDB with metadata
- Original photos are saved to `/public/uploads` directory
- You can view all photos in your Profile page

## Integration

The camera feature integrates seamlessly with:
- **Photo Gallery**: All captured photos appear in your profile gallery
- **Photo Editor**: Edit captured photos using the editor
- **Account**: Photos are linked to your user account

---

**Enjoy capturing your photos! 📸**
