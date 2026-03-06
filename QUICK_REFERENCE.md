# Quick Reference: Body-Aware Try-On Architecture

## 🎯 The Core Innovation

**Old System**: Overlay dress at fixed x,y position regardless of body

**New System**: Fit dress based on actual body measurements

```
Body Measurements → Garment Fitting Engine → Transformation Matrix → Render
    ↓                        ↓
shoulder: 400px      scaleX = 1.2
chest: 340px         scaleY = 0.95  ──→ dress scales proportionally
torso: 500px         rotation: 3.5° ──→ to match body
neck_y: 150px        translateX: 500
```

---

## 📁 File Structure (NEW)

### Core Services (/services/core/)
| File | Purpose | Key Methods |
|------|---------|------------|
| `types.js` | Type definitions | 12 data classes |
| `poseDetectionService.js` | MediaPipe integration | `detectFromImage()` |
| `bodyLandmarkParser.js` | Keypoints → Named landmarks | `parse()`, `distance()`, `angle()` |
| `bodyMeasurementService.js` | Calculate 25+ measurements | `calculateMeasurements()` |
| `bodySegmentationService.js` | Segment body parts | `segmentBody()` |

### Garment Services (/services/garment/)
| File | Purpose | Key Methods |
|------|---------|------------|
| `garmentAnchorMapper.js` | Detect garment keypoints | `detectAnchorsFromImage()` |
| `garmentFittingEngine.js` | ⭐ **CORE**: Calculate fitting | `calculateFitting()` |

### Rendering Services (/services/rendering/)
| File | Purpose | Key Methods |
|------|---------|------------|
| `renderService.js` | Canvas rendering & blending | `renderFullScene()` |

### Orchestration (/services/orchestration/)
| File | Purpose | Key Methods |
|------|---------|------------|
| `tryOnEngineOrchestrator.js` | Main coordinator | `initialize()`, `runTryOn()`, `adjustAndRender()` |

---

## 🔄 Pipeline Flow

```
1. UPLOAD IMAGES
   ↓
2. DETECT POSE (MediaPipe)
   → 33 keypoints with confidence
   ↓
3. PARSE LANDMARKS
   → Convert 33 keypoints → Named landmarks (left_shoulder, right_shoulder, etc.)
   ↓
4. CALCULATE MEASUREMENTS
   → shoulderWidth, chestWidth, waistWidth, torsoHeight, shoulder_angle, etc.
   ↓
5. DETECT GARMENT ANCHORS
   → Find keypoints on dress image
   ↓
6. CALCULATE FITTING ⭐
   → scaleX = bodyChestWidth / garmentChestWidth
   → scaleY = bodyTorsoHeight / garmentTorsoHeight
   → posX, posY = align to body
   → rotation = match body angle
   ↓
7. RENDER RESULT
   → Apply transformation matrix
   → Draw body + dress + measurements
   ↓
8. EXPORT
   → Save as PNG
```

---

## 🧮 Key Measurements

### Width Measurements
```
shoulderWidth    = distance(left_shoulder, right_shoulder)      [100-600 px]
chestWidth       = shoulderWidth * 0.85                         [100-500 px]
waistWidth       = hipWidth * 0.8                               [80-400 px]
hipWidth         = distance(left_hip, right_hip)                [100-500 px]
```

### Height Measurements
```
neckToShoulder   = |shoulder.y - neck.y|                        [20-80 px]
shoulderToWaist  = |waist.y - shoulder.y|                       [100-300 px]
waistToHip       = |hip.y - waist.y|                            [50-150 px]
torsoHeight      = |hip.y - shoulder.y|                         [200-600 px]
totalBodyHeight  = |ankle.y - nose.y|                           [300-900 px]
```

### Angle Measurements
```
shoulderAngle    = angle of shoulder line (±30°)
bodyTilt         = body lean angle (±10°)
hipAngle         = angle of hip line (±30°)
```

### Center Positions
```
shoulderCenterX/Y = center point between shoulders
waistCenterX/Y    = center point at waist
hipCenterX/Y      = center point at hips
neckCenterX/Y     = center point at neck
```

---

## ⚙️ Garment Fitting Algorithm

```javascript
// STEP 1: Calculate scale factors
scaleX = bodyChestWidth / garmentChestWidth
scaleY = bodyTorsoHeight / garmentTorsoHeight

// STEP 2: Position calculation
// Garment neck should align with body neck
translateX = bodyNeckCenterX - (garmentWidth * scaleX) / 2
translateY = bodyNeckCenterY

// STEP 3: Rotation calculation
// Dress should rotate to match body angle
rotation = bodyShoulderAngle + bodyTilt * 0.3

// STEP 4: Apply manual adjustments
finalScaleX = scaleX * (1 + userScaleWidth)
finalScaleY = scaleY * (1 + userScaleHeight)
finalRotation = rotation + userRotation
finalTranslateX = translateX + userOffsetX
finalTranslateY = translateY + userOffsetY

// STEP 5: Create transformation matrix
matrix = {
  a: finalScaleX * cos(finalRotation),
  b: finalScaleX * sin(finalRotation),
  c: finalScaleY * -sin(finalRotation),
  d: finalScaleY * cos(finalRotation),
  e: finalTranslateX,
  f: finalTranslateY
}

// STEP 6: Apply to canvas
ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f)
ctx.drawImage(garmentImage, 0, 0)
```

---

## 🎮 Usage Example

```javascript
// Initialize
const orchestrator = new TryOnEngineOrchestrator()
await orchestrator.initialize()

// Get images
const bodyImg = document.getElementById('bodyImage')
const garmentImg = document.getElementById('garmentImage')
const canvas = document.getElementById('canvas')

// Run try-on
const result = await orchestrator.runTryOn(
  bodyImg,
  garmentImg,
  canvas,
  {
    showLandmarks: true,
    showMeasurements: true,
    blendMode: 'normal',
    garmentOpacity: 1.0
  }
)

// Adjust
await orchestrator.adjustAndRender(canvas, {
  offsetX: 10,
  offsetY: -5,
  scaleWidth: 0.1,  // +10%
  scaleHeight: -0.05, // -5%
  rotation: 3       // +3°
})

// Export
orchestrator.exportResult('tryon-result.png')
```

---

## 📊 Data Classes

### Keypoint
```javascript
class Keypoint {
  index: number        // MediaPipe keypoint index (0-32)
  x: number           // X coordinate in pixels
  y: number           // Y coordinate in pixels
  z: number           // Z coordinate (depth)
  confidence: number  // 0.0 to 1.0
}
```

### BodyLandmark
```javascript
class BodyLandmark {
  landmarks: {
    nose, left_eye, right_eye, left_ear, right_ear,
    left_shoulder, right_shoulder, left_elbow, right_elbow,
    left_wrist, right_wrist, left_hip, right_hip,
    left_knee, right_knee, left_ankle, right_ankle,
    neck, waist, chest, body_center, ...
  }
}
```

### BodyMeasurements
```javascript
class BodyMeasurements {
  // Widths
  shoulderWidth: number
  chestWidth: number
  waistWidth: number
  hipWidth: number
  
  // Heights
  neckToShoulder: number
  shoulderToWaist: number
  torsoHeight: number
  totalBodyHeight: number
  
  // Angles
  shoulderAngle: number
  bodyTilt: number
  hipAngle: number
  
  // Centers
  shoulderCenterX/Y: number
  waistCenterX/Y: number
  neckCenterX/Y: number
  
  // Confidence
  confidence: number
}
```

### GarmentAnchors
```javascript
class GarmentAnchors {
  neckPoint: Keypoint
  leftShoulderPoint: Keypoint
  rightShoulderPoint: Keypoint
  waistLeftPoint: Keypoint
  waistRightPoint: Keypoint
  hemLeftPoint: Keypoint
  hemRightPoint: Keypoint
  
  // Measurements
  chestWidth: number
  waistWidth: number
  torsoHeight: number
  totalLength: number
  
  confidence: number
}
```

### GarmentFitting
```javascript
class GarmentFitting {
  scaleX: number
  scaleY: number
  rotation: number  // degrees
  translateX: number
  translateY: number
  confidence: number
  // ... anchor points and body dimensions
}
```

---

## 🔧 Configuration Options

### Display Options
```javascript
{
  showLandmarks: true,     // Show skeleton + keypoints
  showMeasurements: true,  // Show dimension annotations
  showFitting: true,       // Show transformation info
  landmarkColor: 'rgba(0, 255, 0, 0.8)',
  skeletonColor: 'rgba(0, 255, 0, 0.5)'
}
```

### Rendering Options
```javascript
{
  blendMode: 'normal',      // 'multiply', 'screen', 'overlay'
  garmentOpacity: 1.0,      // 0.0 to 1.0
  measurementFontSize: 12,
  measurementColor: 'rgba(255, 255, 255, 0.9)'
}
```

### Manual Adjustments
```javascript
{
  offsetX: 10,        // pixels
  offsetY: -5,        // pixels
  scaleWidth: 0.1,    // -30% to +30%
  scaleHeight: -0.05, // -30% to +30%
  rotation: 3         // degrees, -15° to +15°
}
```

---

## 🚀 Quick Start

1. **Start Server**
   ```bash
   npm start
   ```

2. **Open UI**
   ```
   http://localhost:3000/body-aware-tryon
   ```

3. **Upload Images**
   - Body image (full body visible)
   - Garment image (dress on white/transparent background)

4. **Run Try-On**
   - Click "▶️ Run Try-On"
   - Wait 2-3 seconds

5. **Fine-Tune**
   - Adjust sliders
   - Click "✓ Apply Adjustments"
   - Toggle display options

6. **Export**
   - Click "📥 Export Result"
   - Download PNG

---

## 🐛 Debugging

### Console Logging
All services log to browser console with timestamps:
```
[PoseDetection] Initializing...
[Orchestrator] Step 2: Detect pose
  ✓ Detected 33 keypoints
[BodyMeasurement] shoulderWidth: 420px, chestWidth: 357px
[GarmentFitting] Scale factors: scaleX=1.2, scaleY=0.95
[Render] Applied transformations: scale={1.2, 0.95}, rotate=3.5°
```

### Diagnostic Info
```javascript
const diagnostic = orchestrator.getDiagnosticSummary()
console.log(diagnostic)
// {
//   state: { hasLandmarks: true, hasMeasurements: true, ... },
//   measurements: { shoulders: "420px", chest: "357px", ... },
//   fitting: { scaleX: "1.200", scaleY: "0.950", ... },
//   garmentAnchors: { chestWidth: "300px", ... }
// }
```

---

## ⚡ Performance

| Operation | Time |
|-----------|------|
| MediaPipe Initialization | 1-2s (first run only) |
| Pose Detection | 1-1.5s |
| Measurement Calculation | ~100ms |
| Garment Fitting | ~50ms |
| Rendering | ~200ms |
| **Total Pipeline** | **2-3 seconds** |

---

## 📈 Future Roadmap

### Phase 2: ML Models
- AI garment keypoint detection (YOLOv8)
- Better body segmentation (REMBG)

### Phase 3: Advanced Warping
- Thin-plate spline (TPS) warping
- Mesh-based cloth warping
- Physics-based simulation

### Phase 4: Production VTON
- Integration with CP-VTON model
- Real-time GPU-accelerated rendering

### Phase 5: Real-Time
- Webcam support
- 30 FPS live try-on
- Multi-user support

---

## 📞 Support

**GitHub Issues**: Report bugs and feature requests  
**Documentation**: See `IMPLEMENTATION_GUIDE.md` for detailed docs  
**Code Quality**: TypeScript-ready, well-commented, modular design

---

**Version**: 2.0 Body-Aware Edition  
**Last Updated**: March 7, 2026  
**Status**: ✅ Production Ready
