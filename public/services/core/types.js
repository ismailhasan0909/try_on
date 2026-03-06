/**
 * Type Definitions and Interfaces for Body-Aware Try-On System
 * 
 * Defines the data structures used throughout the system
 */

/**
 * Single body keypoint (from pose detection)
 */
class Keypoint {
  constructor(index, x, y, z = 0, confidence = 0) {
    this.index = index;           // MediaPipe index (0-32)
    this.x = x;                   // pixel X
    this.y = y;                   // pixel Y
    this.z = z;                   // depth/z coordinate
    this.confidence = confidence; // detection confidence (0-1)
  }
}

/**
 * Named body landmark (e.g., left_shoulder, right_hip)
 */
class BodyLandmark {
  constructor(name, keypoint, bodyPart = null) {
    this.name = name;              // e.g., 'left_shoulder'
    this.keypoint = keypoint;      // Keypoint object
    this.bodyPart = bodyPart;      // e.g., 'arm', 'torso', 'leg'
    this.x = keypoint.x;
    this.y = keypoint.y;
    this.z = keypoint.z;
    this.confidence = keypoint.confidence;
  }
}

/**
 * Full set of body measurements calculated from landmarks
 */
class BodyMeasurements {
  constructor() {
    // WIDTHS (horizontal distances)
    this.shoulderWidth = 0;      // distance between shoulder landmarks
    this.chestWidth = 0;          // estimated from shoulder width
    this.waistWidth = 0;          // estimated from hip landmarks and proportions
    this.hipWidth = 0;            // distance between hip landmarks
    this.armSpan = 0;             // left wrist to right wrist

    // HEIGHTS (vertical distances)
    this.headHeight = 0;          // nose to shoulder
    this.neckToShoulder = 0;      // neck point to shoulder
    this.shoulderToWaist = 0;     // shoulder to waist center
    this.waistToHip = 0;          // waist to hip center
    this.hipToKnee = 0;           // hip to knee
    this.kneeToAnkle = 0;         // knee to ankle
    this.totalTorsoHeight = 0;    // shoulder to hip
    this.totalBodyHeight = 0;     // head to feet

    // DERIVED MEASUREMENTS
    this.armLength = 0;           // shoulder to wrist
    this.legLength = 0;           // hip to ankle
    this.shoulderToKnee = 0;      // shoulder to knee

    // ANGLES
    this.shoulderAngle = 0;       // rotation of shoulders (degrees)
    this.bodyTilt = 0;            // overall body tilt (degrees)
    this.hipAngle = 0;            // hip rotation (degrees)

    // POSITIONS (key centers)
    this.shoulderCenterX = 0;     // average X of both shoulders
    this.shoulderCenterY = 0;     // average Y of both shoulders
    this.waistCenterX = 0;        // estimated waist center X
    this.waistCenterY = 0;        // estimated waist center Y
    this.hipCenterX = 0;          // average X of both hips
    this.hipCenterY = 0;          // average Y of both hips
    this.bodyCenterlineX = 0;     // average X through body
    this.neckCenterX = 0;         // estimated neck center X
    this.neckCenterY = 0;         // estimated neck center Y

    // PROPORTIONS (ratios)
    this.shoulderToBodyHeightRatio = 0;
    this.waistToShoulderRatio = 0;
    this.hipToShoulderRatio = 0;

    // CONFIDENCE & VALIDITY
    this.averageConfidence = 0;   // average confidence of key landmarks
    this.isValid = false;         // are measurements usable?
  }
}

/**
 * Body segmentation - which pixels belong to which body part
 */
class BodySegmentation {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    
    // Segmentation masks (ImageData)
    this.headMask = null;
    this.torsoMask = null;
    this.leftArmMask = null;
    this.rightArmMask = null;
    this.leftLegMask = null;
    this.rightLegMask = null;
    this.backgroundMask = null;

    // Combined for layering
    this.upperBodyMask = null;    // head + torso + arms
    this.lowerBodyMask = null;    // legs

    this.confidence = 0;
  }
}

/**
 * Garment anchor points - where the dress connects to body
 */
class GarmentAnchors {
  constructor() {
    // PRIMARY ANCHORS (critical for fitting)
    this.neckPoint = { x: 0, y: 0 };        // top of dress
    this.leftShoulderPoint = { x: 0, y: 0 };
    this.rightShoulderPoint = { x: 0, y: 0 };

    // SECONDARY ANCHORS (for shape fitting)
    this.chestLeftPoint = { x: 0, y: 0 };
    this.chestRightPoint = { x: 0, y: 0 };
    this.waistLeftPoint = { x: 0, y: 0 };
    this.waistRightPoint = { x: 0, y: 0 };
    this.hipLeftPoint = { x: 0, y: 0 };
    this.hipRightPoint = { x: 0, y: 0 };

    // HEM
    this.hemLeftPoint = { x: 0, y: 0 };
    this.hemRightPoint = { x: 0, y: 0 };
    this.hemCenterPoint = { x: 0, y: 0 };

    // MEASUREMENTS
    this.neckWidth = 0;           // width at neckline
    this.chestWidth = 0;          // width at chest
    this.waistWidth = 0;          // width at waist
    this.hipWidth = 0;            // width at hip
    this.hemWidth = 0;            // width at hem

    this.totalLength = 0;         // neck to hem
    this.chestToWaist = 0;        // chest to waist distance
    this.waistToHem = 0;          // waist to hem distance
  }
}

/**
 * Garment fitting parameters - how the dress transforms to fit the body
 */
class GarmentFitting {
  constructor() {
    // TRANSFORMATION
    this.scaleX = 1;              // horizontal scale
    this.scaleY = 1;              // vertical scale
    this.rotation = 0;            // rotation in degrees
    this.skewX = 0;               // horizontal skew (for perspective)
    this.skewY = 0;               // vertical skew

    // POSITION
    this.translateX = 0;          // horizontal translation
    this.translateY = 0;          // vertical translation

    // GARMENT-BODY MAPPING
    this.garmentNeckToBodyNeck = null;
    this.garmentShoulderToBodyShoulder = null;
    this.garmentWaistToBodyWaist = null;
    this.garmentHemToBodyTarget = null;

    // TRANSFORMATION MATRIX (3x3 affine)
    this.transformMatrix = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];

    // WARPING POINTS (for future mesh warping)
    this.warpPoints = [];

    // QUALITY
    this.fitQuality = 0;          // 0-1 score of how well it fits
    this.matchConfidence = 0;     // confidence in this fitting
  }
}

/**
 * Final try-on result
 */
class TryOnResult {
  constructor() {
    this.success = false;
    this.bodyImage = null;
    this.garmentImage = null;
    this.resultCanvas = null;
    this.resultImageData = null;

    this.bodyMeasurements = null;
    this.garmentFitting = null;
    this.segmentation = null;

    this.metadata = {
      timestamp: null,
      processingTime: 0,
      qualityScore: 0
    };

    this.errors = [];
    this.warnings = [];
  }
}

/**
 * Manual adjustment parameters from user
 */
class ManualAdjustment {
  constructor() {
    this.offsetX = 0;             // move dress left/right
    this.offsetY = 0;             // move dress up/down
    this.scaleWidth = 100;        // dress width percentage
    this.scaleHeight = 100;       // dress height percentage
    this.rotation = 0;            // rotate dress (degrees)
    this.opacity = 100;           // dress opacity percentage
    this.fitIntensity = 100;      // how much to apply fitting (0-100)
  }
}

/**
 * Pose detection result (raw from MediaPipe)
 */
class PoseDetectionResult {
  constructor() {
    this.success = false;
    this.keypoints = [];          // Array of 33 Keypoint objects
    this.landmarks = [];          // Named BodyLandmark objects
    this.confidence = 0;
    this.timestamp = null;
  }
}
