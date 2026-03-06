# Virtual Try-On System Refactor Analysis

## Current State Analysis

### Existing Implementation Issues

**File**: `public/advanced-tryon.html` (954 lines)

**Current Problems**:
1. **Static Overlay Logic** - Uses pixel brightness thresholding for body detection
   - `segmentBody()` - Simple brightness-based mask (line 700)
   - `detectBodyKeypoints()` - Estimates keypoints from image bounds (line 730)
   - No real pose estimation

2. **Hardcoded Body Metrics**
   - Estimates shoulder, chest, waist based on percentages of detected bounding box
   - No actual landmark detection
   - Cannot adapt to different body poses

3. **Placement Issues**
   - `overlayDressOptimized()` (line 820) uses estimated coordinates
   - Dress positioning: `centerX - dressWidth / 2 + dressX`
   - No shoulder-to-shoulder alignment
   - No hip/waist alignment
   - Result: Dress floats or misaligns

4. **Non-Modular Architecture**
   - All code in single HTML file (954 lines)
   - No separation of concerns
   - Difficult to test or upgrade

---

## Proposed Refactored Architecture

### File Structure Changes

```
services/
├── poseDetectionService.js       [NEW] - MediaPipe Pose detection
├── garmentPlacementService.js    [NEW] - Body-aware placement logic
├── imageRenderService.js         [NEW] - Canvas rendering
└── TryOnOrchestrator.js          [NEW] - Workflow orchestration

public/
├── advanced-tryon.html           [REFACTORED] - UI layer only
├── js/
│   ├── components/
│   │   ├── PoseOverlay.js        [NEW] - Pose visualization
│   │   ├── GarmentControls.js    [NEW] - Manual fine-tuning
│   │   └── TryOnCanvas.js        [NEW] - Canvas wrapper
│   └── utils/
│       └── geometryUtils.js      [NEW] - Math helpers
└── styles/
    └── advanced-tryon.css        [NEW] - Styles
```

---

## Step-by-Step Implementation

### Step 1: Pose Detection Service
**File**: `services/poseDetectionService.js`

Uses MediaPipe Pose (browser CDN).

Detects keypoints:
- left_shoulder (11)
- right_shoulder (12)
- left_hip (23)
- right_hip (24)
- left_elbow (13)
- right_elbow (14)
- neck (estimated from shoulders)

Returns:
```javascript
{
  keypoints: [
    { name: 'left_shoulder', x, y, confidence },
    { name: 'right_shoulder', x, y, confidence },
    ...
  ],
  poses: [...],
  isValid: boolean
}
```

---

### Step 2: Body Metrics Service
**File**: `services/garmentPlacementService.js`

Calculates from keypoints:

```javascript
BodyMetrics {
  shoulderWidth: distance(leftShoulder, rightShoulder)
  torsoHeight: distance(shoulderCenter, hipCenter)
  bodyCenterX: (leftShoulder.x + rightShoulder.x) / 2
  shoulderCenterY: (leftShoulder.y + rightShoulder.y) / 2
  hipCenterX: (leftHip.x + rightHip.x) / 2
  hipCenterY: (leftHip.y + rightHip.y) / 2
  shoulderSlope: angle(leftShoulder, rightShoulder)
  hipSlope: angle(leftHip, rightHip)
}
```

Garment placement logic:

```javascript
GarmentPlacement {
  // For dress
  width = shoulderWidth * 1.35
  height = torsoHeight * 1.6
  x = shoulderCenterX - width / 2
  y = shoulderCenterY - height * 0.15
  
  // Account for rotation
  rotation = (shoulderSlope + hipSlope) / 2
}
```

---

### Step 3: Image Render Service
**File**: `services/imageRenderService.js`

Renders on canvas:

```javascript
function renderTryOn(
  canvas,
  bodyImage,
  garmentImage,
  bodyMetrics,
  garmentPlacement,
  options
) {
  // 1. Draw body image
  // 2. Apply pose visualization (optional)
  // 3. Draw garment with transforms
  // 4. Apply blending effects
  // 5. Return canvas
}
```

---

### Step 4: Manual Fine-Tuning
Add controls for:
- `offsetX`: -50 to +50 (px)
- `offsetY`: -50 to +50 (px)
- `scaleWidth`: 0.5 to 2.0
- `scaleHeight`: 0.5 to 2.0
- `rotation`: -15 to +15 (degrees)
- `opacity`: 0.5 to 1.0

These override computed values for edge cases.

---

### Step 5: Component Architecture

**TryOnCanvas.js** - Canvas wrapper:
```javascript
class TryOnCanvas {
  constructor(canvasElement) { }
  render(bodyImage, garmentImage, bodyMetrics, placement) { }
  updateControls(adjustments) { }
}
```

**GarmentControls.js** - UI controls:
```javascript
class GarmentControls {
  constructor(container) { }
  onOffsetXChange(callback) { }
  onOffsetYChange(callback) { }
  onScaleChange(callback) { }
  getValues() { }
}
```

**PoseOverlay.js** - Pose visualization:
```javascript
class PoseOverlay {
  constructor(canvas) { }
  drawKeypoints(keypoints) { }
  drawSkeleton(keypoints) { }
  drawBoundingBox(metrics) { }
}
```

---

## Benefits of This Refactor

✅ **Body-Aware** - Placement based on actual landmarks, not estimates  
✅ **Modular** - Each service is independent and testable  
✅ **Extensible** - Easy to add warping, segmentation, or AI models later  
✅ **Accurate** - Shoulder-to-shoulder, hip-to-hip alignment  
✅ **Flexible** - Supports manual fine-tuning  
✅ **Future-Proof** - Ready for CP-VTON, HR-VITON, IDM-VTON integration  

---

## Files to Create/Modify

### Create (New):
- [ ] `services/poseDetectionService.js`
- [ ] `services/garmentPlacementService.js`
- [ ] `services/imageRenderService.js`
- [ ] `public/js/components/TryOnCanvas.js`
- [ ] `public/js/components/GarmentControls.js`
- [ ] `public/js/components/PoseOverlay.js`
- [ ] `public/js/utils/geometryUtils.js`
- [ ] `public/styles/advanced-tryon.css`
- [ ] `public/advanced-tryon-v2.html` (refactored)

### Modify:
- [ ] `server.js` - Add route for `/advanced-tryon-v2`
- [ ] `public/dashboard.html` - Add link to new version

---

## Implementation Order

1. **Phase 1**: Create services (`poseDetectionService`, `garmentPlacementService`)
2. **Phase 2**: Create `imageRenderService` and utility functions
3. **Phase 3**: Create UI components (`TryOnCanvas`, `GarmentControls`)
4. **Phase 4**: Create new HTML file with refactored architecture
5. **Phase 5**: Add server route and integrate
6. **Phase 6**: Test with sample images

---

## Key Metrics for Success

- ✅ Dress aligns with detected shoulders
- ✅ Dress height matches torso proportions
- ✅ Garment rotation adapts to body pose
- ✅ Fine-tuning controls work smoothly
- ✅ Code is modular and documented
- ✅ Performance: <1s processing time
