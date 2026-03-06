# Testing Guide - Body-Aware Virtual Try-On Engine

## Overview

This guide helps developers test, validate, and troubleshoot the virtual try-on system.

---

## 1. Setup & Initialization

### Test 1.1: Server Startup
```bash
cd /Users/ismailhossain/Downloads/justice
npm install
npm start
```

**Expected Output**:
```
Server running on http://localhost:3000
MongoDB Connected
```

**Success Criteria**: ✓ No errors, server accessible at localhost:3000

---

### Test 1.2: UI Load
1. Navigate to `http://localhost:3000/body-aware-tryon`
2. Open browser DevTools console (F12)

**Expected Output**:
```
[Orchestrator] Initializing try-on engine...
[PoseDetection] Initializing...
[PoseDetection] ✓ Initialized successfully
[Orchestrator] ✓ Engine initialized
```

**Success Criteria**: ✓ UI loads, console shows initialization logs, no JS errors

---

## 2. Service Tests

### Test 2.1: Pose Detection Service

**Goal**: Verify MediaPipe loads and detects poses correctly

**Steps**:
1. Create test file `/public/test-pose.html`:
```html
<!DOCTYPE html>
<html>
<head>
  <title>Test Pose Detection</title>
</head>
<body>
  <h1>Pose Detection Test</h1>
  <input type="file" id="imageInput" accept="image/*">
  <img id="img" style="max-width: 500px;">
  <pre id="log"></pre>

  <script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js"></script>
  <script src="/services/core/types.js"></script>
  <script src="/services/core/poseDetectionService.js"></script>

  <script>
    const poseService = new PoseDetectionService()

    document.getElementById('imageInput').addEventListener('change', async (e) => {
      const file = e.target.files[0]
      const img = new Image()
      img.onload = async () => {
        document.getElementById('img').src = img.src

        await poseService.initialize()
        const result = await poseService.detectFromImage(img)

        log('Success: ' + result.success)
        log('Keypoints: ' + result.keypoints.length)
        log('Confidence: ' + result.confidence.toFixed(3))
        log('Keypoints:', result.keypoints.slice(0, 5))
      }
      img.src = URL.createObjectURL(file)
    })

    function log(...args) {
      document.getElementById('log').textContent += JSON.stringify(args, null, 2) + '\n'
    }
  </script>
</body>
</html>
```

2. Load `/test-pose` and upload a full-body image
3. Check console for keypoint output

**Success Criteria**: ✓ 33 keypoints detected with > 0.5 confidence

---

### Test 2.2: Body Landmark Parser

**Goal**: Verify keypoints convert to named landmarks

**Test Code**:
```javascript
// In browser console
const testKeypoints = [
  new Keypoint(11, 200, 150, 0, 0.9),  // left_shoulder
  new Keypoint(12, 400, 150, 0, 0.9),  // right_shoulder
  new Keypoint(23, 220, 400, 0, 0.8),  // left_hip
  new Keypoint(24, 380, 400, 0, 0.8),  // right_hip
]

// Create 33-element array with other keypoints at (0,0)
const full = Array(33).fill(null).map((_, i) => {
  if ([11, 12, 23, 24].includes(i)) {
    return testKeypoints.find(kp => kp.index === i)
  }
  return new Keypoint(i, 0, 0, 0, 0)
})

const landmarks = BodyLandmarkParser.parse(full)
console.log('Landmarks:', landmarks.landmarks)
console.log('Has neck:', !!landmarks.landmarks.neck)
console.log('Has waist:', !!landmarks.landmarks.waist)
```

**Expected Output**:
```
Landmarks: {
  left_shoulder: Keypoint(11, 200, 150, 0, 0.9),
  right_shoulder: Keypoint(12, 400, 150, 0, 0.9),
  neck: Keypoint(-1, 300, 150, 0, 0.9),  // ← Derived
  waist: Keypoint(-1, 300, 400, 0, 0.8), // ← Derived
  ...
}
Has neck: true
Has waist: true
```

**Success Criteria**: ✓ All derived landmarks calculated correctly

---

### Test 2.3: Body Measurement Service

**Goal**: Verify measurements calculated from landmarks

**Test Code**:
```javascript
// Create sample landmarks
const landmarks = BodyLandmarkParser.parse([...])

// Calculate measurements
const measurements = BodyMeasurementService.calculateMeasurements(landmarks)

console.log('Shoulder Width:', measurements.shoulderWidth)
console.log('Torso Height:', measurements.torsoHeight)
console.log('Confidence:', measurements.confidence)

// Validate
const validation = BodyMeasurementService.validateMeasurements(measurements)
console.log('Valid:', validation.valid)
console.log('Issues:', validation.issues)

// Get summary
const summary = BodyMeasurementService.getMeasurementSummary(measurements)
console.log(summary)
```

**Expected Output**:
```
Shoulder Width: 200
Torso Height: 250
Confidence: 0.85
Valid: true
Issues: []
{
  widths: { shoulderWidth: "200", chestWidth: "170", ... },
  heights: { torsoHeight: "250", ... },
  angles: { shoulderAngle: "5.23", ... },
  confidence: "0.850"
}
```

**Success Criteria**: ✓ Measurements reasonable, validation passes

---

### Test 2.4: Garment Anchor Mapper

**Goal**: Verify garment anchors detected

**Test Code**:
```javascript
// Create sample garment image
const garmentImg = document.getElementById('garmentImage')

// Detect anchors
const anchors = await GarmentAnchorMapper.detectAnchorsFromImage(garmentImg)

console.log('Neck Point:', anchors.neckPoint)
console.log('Chest Width:', anchors.chestWidth)
console.log('Torso Height:', anchors.torsoHeight)

// Validate
const validation = GarmentAnchorMapper.validateAnchors(anchors)
console.log('Valid:', validation.valid)
console.log('Issues:', validation.issues)

// Get summary
const summary = GarmentAnchorMapper.getAnchorSummary(anchors)
console.log(summary)
```

**Expected Output**:
```
Neck Point: Keypoint(-1, 300, 50, 0, 0.8)
Chest Width: 200
Torso Height: 400
Valid: true
Issues: []
{
  measurements: {
    chestWidth: "200",
    torsoHeight: "400",
    totalLength: "800"
  },
  confidence: "0.800"
}
```

**Success Criteria**: ✓ Anchors detected, validation passes

---

### Test 2.5: Garment Fitting Engine

**Goal**: Verify fitting calculation correct

**Test Code**:
```javascript
// Get measurements and anchors from previous tests
const measurements = await calculateBodyMeasurements(...)
const anchors = await GarmentAnchorMapper.detectAnchorsFromImage(garmentImage)

// Calculate fitting
const fitting = GarmentFittingEngine.calculateFitting(
  measurements,
  anchors,
  garmentImage,
  null  // no manual adjustment
)

console.log('Scale X:', fitting.scaleX)
console.log('Scale Y:', fitting.scaleY)
console.log('Rotation:', fitting.rotation)
console.log('Translate X:', fitting.translateX)
console.log('Translate Y:', fitting.translateY)

// Validate
const validation = GarmentFittingEngine.validateFitting(fitting)
console.log('Valid:', validation.valid)
console.log('Issues:', validation.issues)

// Get transformation matrix
const matrix = GarmentFittingEngine.getTransformMatrix(fitting)
console.log('Matrix:', matrix)
```

**Expected Output**:
```
Scale X: 1.2
Scale Y: 0.95
Rotation: 3.5
Translate X: 400
Translate Y: 200
Valid: true
Issues: []
Matrix: { a: 1.188, b: 0.073, c: -0.046, d: 0.949, e: 400, f: 200 }
```

**Success Criteria**: ✓ Scales reasonable (0.5-2.0), rotation < 45°

---

## 3. Integration Tests

### Test 3.1: Full Pipeline (UI-Based)

**Steps**:
1. Open `http://localhost:3000/body-aware-tryon`
2. Upload test images (provided in `/public/test-images/`)
3. Click "▶️ Run Try-On"
4. Check console for logs

**Expected Output**:
```
[Orchestrator] Starting try-on pipeline...
[Orchestrator] Step 1: Validate
[Orchestrator] Step 2: Detect pose
  ✓ Detected 33 keypoints
[Orchestrator] Step 3: Parse landmarks
[Orchestrator] Step 4: Calculate measurements
  Measurement summary: { shoulder: "400px", chest: "340px", ... }
[Orchestrator] Step 5: Detect garment anchors
  Garment summary: { chestWidth: "250px", ... }
[Orchestrator] Step 6: Calculate fitting
  Fitting summary: { scaleX: "1.200", scaleY: "0.950", ... }
[Orchestrator] Step 7: Render
  ✓ Garment rendered
[Orchestrator] ✓ Try-on complete
```

**Success Criteria**: ✓ All steps complete, result rendered on canvas

---

### Test 3.2: Manual Adjustments

**Steps**:
1. Complete Test 3.1
2. Move sliders:
   - Horizontal Position: 20
   - Vertical Position: -10
   - Width Scale: +0.2
   - Height Scale: -0.1
   - Rotation: 5
3. Click "✓ Apply Adjustments"

**Expected**:
- Dress moves right 20px
- Dress moves up 10px
- Dress scales wider (1.2x from original fitting)
- Dress scales shorter (0.9x)
- Dress rotates 5°

**Success Criteria**: ✓ All adjustments visible on canvas

---

### Test 3.3: Display Options

**Steps**:
1. Complete Test 3.1
2. Toggle checkboxes:
   - Show Body Landmarks (OFF/ON)
   - Show Measurements (OFF/ON)
   - Show Fitting Info (OFF/ON)
3. Re-run with different combinations

**Expected**:
- Landmarks OFF: No green skeleton
- Measurements OFF: No dimension text
- Fitting OFF: No transformation info
- All ON: Shows all details

**Success Criteria**: ✓ Display options control visibility correctly

---

### Test 3.4: Export

**Steps**:
1. Complete Test 3.1
2. Click "📥 Export Result"
3. Check Downloads folder

**Expected**:
- File named `tryon-result.png` created
- Image contains body + dress + all visible overlays
- Image matches canvas size (600x600px default)

**Success Criteria**: ✓ PNG exports successfully, content correct

---

## 4. Edge Case Tests

### Test 4.1: Extreme Poses
**Test**: Upload person in:
- Lying down (should fail)
- Only upper body visible (should partially work)
- Extreme side angle (should have low confidence)

**Expected**: System detects confidence and logs warnings

---

### Test 4.2: Poor Images
**Test**: Upload:
- Very dark image (low confidence expected)
- Very small person (detection difficult)
- Multiple people (uses largest)

**Expected**: System handles gracefully with warnings

---

### Test 4.3: Large Scale Differences
**Test**: Upload:
- Tiny person with large dress (scale > 2.0)
- Large person with tiny dress (scale < 0.5)

**Expected**: Fitting validation warns about extreme scales

---

## 5. Performance Tests

### Test 5.1: Large Images
**Goal**: Test with 2000x2000px images

```javascript
// Measure timing
console.time('total')
const result = await orchestrator.runTryOn(
  largeBodyImage,
  largeGarmentImage,
  canvas
)
console.timeEnd('total')
```

**Expected**: < 5 seconds total

---

### Test 5.2: Multiple Runs
**Goal**: Verify no memory leaks with repeated runs

```javascript
for (let i = 0; i < 10; i++) {
  console.log(`Run ${i + 1}`)
  await orchestrator.runTryOn(...)
  orchestrator.reset()
}
```

**Expected**: No browser slowdown, no memory growth

---

## 6. Regression Tests

### Checklist

- [ ] Services initialize without errors
- [ ] Pose detection works with various poses
- [ ] Measurements calculate correctly
- [ ] Garment fitting produces reasonable values
- [ ] Rendering displays correct result
- [ ] Manual adjustments apply correctly
- [ ] Display options toggle properly
- [ ] Export generates valid PNG
- [ ] Reset clears all state
- [ ] No JS errors in console

---

## 7. Browser Compatibility

Test on:
- [x] Chrome (latest)
- [x] Firefox (latest)
- [x] Safari (latest)
- [x] Edge (latest)

**Expected**: Functionality identical on all browsers

---

## 8. Debugging Techniques

### Console Logging
All services log extensively:
```javascript
// Enable verbose logging in browser console
window.DEBUG = true
```

### State Inspection
```javascript
// Check orchestrator state
console.log(orchestrator.getState())
console.log(orchestrator.getDiagnosticSummary())
```

### Canvas Debugging
```javascript
// Save intermediate results
const canvas = document.getElementById('canvas')
canvas.toDataURL('image/png')  // Export current state
```

### Network Debugging
- Open DevTools Network tab
- Check MediaPipe CDN request
- Should be ~300KB download

---

## 9. Test Data

### Recommended Test Images

**Body Images**:
- Standing upright, facing camera (best case)
- Standing with arms down
- Standing with arms up/extended
- Standing at angle
- Wearing light/dark clothing

**Garment Images**:
- Dress on transparent background
- Dress on white background
- Different dress styles (fitted, loose, mini, full length)
- Different colors

Place in `/public/test-images/`

---

## 10. Issue Reporting

When reporting bugs, include:
1. Browser and OS
2. Console logs (copy from DevTools)
3. Screenshots
4. Test images used
5. Steps to reproduce

**Template**:
```
## Bug Report: [Title]

### Description
[What happened]

### Expected
[What should happen]

### Steps to Reproduce
1. Upload [body image]
2. Upload [garment image]
3. Click [button]
4. [Observe issue]

### Console Output
[Paste console logs]

### Browser
[Chrome/Firefox/Safari] on [OS]
```

---

## Automated Test Suite

### Future Enhancement
```javascript
// Run all tests automatically
const testRunner = new TestRunner()

testRunner.registerTest('pose-detection', async () => {
  const service = new PoseDetectionService()
  await service.initialize()
  // assertions...
})

await testRunner.runAll()
console.log(testRunner.report())
```

---

**Testing Framework**: Manual QA  
**Regression Tracking**: Maintained by team  
**Next Steps**: Implement automated Jest/Mocha test suite

---

**Last Updated**: March 7, 2026
