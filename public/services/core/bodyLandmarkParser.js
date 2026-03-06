/**
 * Body Landmark Parser
 * 
 * Converts 33 raw MediaPipe keypoints into named body landmarks
 * Handles keypoint validation and derived landmark calculation
 */

class BodyLandmarkParser {
  /**
   * MediaPipe Pose keypoint indices (0-32)
   * Reference: https://google.github.io/mediapipe/solutions/pose
   */
  static KEYPOINT_INDICES = {
    // Head (0-10)
    nose: 0,
    left_eye_inner: 1,
    left_eye: 2,
    left_eye_outer: 3,
    right_eye_inner: 4,
    right_eye: 5,
    right_eye_outer: 6,
    left_ear: 7,
    right_ear: 8,
    mouth_left: 9,
    mouth_right: 10,
    
    // Shoulders & Neck (11-16)
    left_shoulder: 11,
    right_shoulder: 12,
    left_elbow: 13,
    right_elbow: 14,
    left_wrist: 15,
    right_wrist: 16,
    
    // Torso (17-22)
    left_pinky: 17,
    right_pinky: 18,
    left_index: 19,
    right_index: 20,
    left_thumb: 21,
    right_thumb: 22,
    
    // Lower body (23-32)
    left_hip: 23,
    right_hip: 24,
    left_knee: 25,
    right_knee: 26,
    left_ankle: 27,
    right_ankle: 28,
    left_heel: 29,
    right_heel: 30,
    left_foot_index: 31,
    right_foot_index: 32
  };

  /**
   * Parse keypoints into named landmarks
   * Validates confidence and calculates derived points
   */
  static parse(keypoints) {
    const landmarks = {};

    // Validate input
    if (!keypoints || keypoints.length < 33) {
      throw new Error('Invalid keypoints: must have at least 33 points');
    }

    // Extract primary landmarks directly from keypoints
    for (const [name, idx] of Object.entries(this.KEYPOINT_INDICES)) {
      const kp = keypoints[idx];
      if (kp && kp.confidence > 0.3) { // Only use confident points
        landmarks[name] = kp;
      }
    }

    // Calculate derived landmarks (missing or estimated points)
    landmarks.neck = this._calculateNeck(keypoints);
    landmarks.waist = this._calculateWaist(keypoints);
    landmarks.chest = this._calculateChest(keypoints);
    landmarks.body_center = this._calculateBodyCenter(keypoints);
    landmarks.shoulder_center = this._calculateShoulderCenter(keypoints);
    landmarks.hip_center = this._calculateHipCenter(keypoints);
    landmarks.left_arm_center = this._calculateArmCenter('left', keypoints);
    landmarks.right_arm_center = this._calculateArmCenter('right', keypoints);

    return new BodyLandmark(landmarks);
  }

  /**
   * Calculate neck point (estimated between shoulders and nose)
   */
  static _calculateNeck(keypoints) {
    const leftShoulder = keypoints[11];
    const rightShoulder = keypoints[12];
    const nose = keypoints[0];

    if (!leftShoulder || !rightShoulder || !nose) return null;

    // Neck is below shoulders, average X
    const neckX = (leftShoulder.x + rightShoulder.x) / 2;
    const neckY = Math.min(leftShoulder.y, rightShoulder.y) + 
                  (Math.abs(leftShoulder.y - rightShoulder.y) / 2);

    const confidence = Math.min(leftShoulder.confidence, rightShoulder.confidence);

    return new Keypoint(
      -1, // derived point, no actual index
      neckX,
      neckY,
      0,
      confidence
    );
  }

  /**
   * Calculate waist point (estimated between hips)
   */
  static _calculateWaist(keypoints) {
    const leftHip = keypoints[23];
    const rightHip = keypoints[24];

    if (!leftHip || !rightHip) return null;

    const waistX = (leftHip.x + rightHip.x) / 2;
    const waistY = (leftHip.y + rightHip.y) / 2;
    const confidence = Math.min(leftHip.confidence, rightHip.confidence);

    return new Keypoint(-1, waistX, waistY, 0, confidence);
  }

  /**
   * Calculate chest point (estimated between shoulders and waist)
   */
  static _calculateChest(keypoints) {
    const leftShoulder = keypoints[11];
    const rightShoulder = keypoints[12];
    const leftHip = keypoints[23];
    const rightHip = keypoints[24];

    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return null;

    const chestX = (leftShoulder.x + rightShoulder.x) / 2;
    // Chest is 1/3 down from shoulders to hips
    const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const hipY = (leftHip.y + rightHip.y) / 2;
    const chestY = shoulderY + (hipY - shoulderY) / 3;

    const confidence = Math.min(
      leftShoulder.confidence,
      rightShoulder.confidence,
      leftHip.confidence,
      rightHip.confidence
    );

    return new Keypoint(-1, chestX, chestY, 0, confidence);
  }

  /**
   * Calculate body center point
   */
  static _calculateBodyCenter(keypoints) {
    const leftShoulder = keypoints[11];
    const rightShoulder = keypoints[12];
    const leftHip = keypoints[23];
    const rightHip = keypoints[24];

    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return null;

    const centerX = (leftShoulder.x + rightShoulder.x + leftHip.x + rightHip.x) / 4;
    const centerY = (leftShoulder.y + rightShoulder.y + leftHip.y + rightHip.y) / 4;

    const confidence = Math.min(
      leftShoulder.confidence,
      rightShoulder.confidence,
      leftHip.confidence,
      rightHip.confidence
    );

    return new Keypoint(-1, centerX, centerY, 0, confidence);
  }

  /**
   * Calculate shoulder center point
   */
  static _calculateShoulderCenter(keypoints) {
    const leftShoulder = keypoints[11];
    const rightShoulder = keypoints[12];

    if (!leftShoulder || !rightShoulder) return null;

    const centerX = (leftShoulder.x + rightShoulder.x) / 2;
    const centerY = (leftShoulder.y + rightShoulder.y) / 2;
    const confidence = Math.min(leftShoulder.confidence, rightShoulder.confidence);

    return new Keypoint(-1, centerX, centerY, 0, confidence);
  }

  /**
   * Calculate hip center point
   */
  static _calculateHipCenter(keypoints) {
    const leftHip = keypoints[23];
    const rightHip = keypoints[24];

    if (!leftHip || !rightHip) return null;

    const centerX = (leftHip.x + rightHip.x) / 2;
    const centerY = (leftHip.y + rightHip.y) / 2;
    const confidence = Math.min(leftHip.confidence, rightHip.confidence);

    return new Keypoint(-1, centerX, centerY, 0, confidence);
  }

  /**
   * Calculate arm center (shoulder to wrist midpoint)
   */
  static _calculateArmCenter(side, keypoints) {
    const side_lower = side.toLowerCase();
    
    let shoulderIdx, wristIdx;
    if (side_lower === 'left') {
      shoulderIdx = 11;
      wristIdx = 15;
    } else {
      shoulderIdx = 12;
      wristIdx = 16;
    }

    const shoulder = keypoints[shoulderIdx];
    const wrist = keypoints[wristIdx];

    if (!shoulder || !wrist) return null;

    const centerX = (shoulder.x + wrist.x) / 2;
    const centerY = (shoulder.y + wrist.y) / 2;
    const confidence = Math.min(shoulder.confidence, wrist.confidence);

    return new Keypoint(-1, centerX, centerY, 0, confidence);
  }

  /**
   * Get all valid landmarks above confidence threshold
   */
  static getValidLandmarks(landmarks, minConfidence = 0.3) {
    const valid = {};
    const landmarkObj = landmarks instanceof BodyLandmark ? landmarks.landmarks : landmarks;

    for (const [name, keypoint] of Object.entries(landmarkObj)) {
      if (keypoint && keypoint.confidence >= minConfidence) {
        valid[name] = keypoint;
      }
    }

    return valid;
  }

  /**
   * Calculate distance between two landmarks
   */
  static distance(landmark1, landmark2) {
    if (!landmark1 || !landmark2) return null;
    const dx = landmark2.x - landmark1.x;
    const dy = landmark2.y - landmark1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calculate angle between three landmarks (in degrees)
   * Angle at landmark2
   */
  static angle(landmark1, landmark2, landmark3) {
    if (!landmark1 || !landmark2 || !landmark3) return null;

    const v1 = { x: landmark1.x - landmark2.x, y: landmark1.y - landmark2.y };
    const v2 = { x: landmark3.x - landmark2.x, y: landmark3.y - landmark2.y };

    const dot = v1.x * v2.x + v1.y * v2.y;
    const det = v1.x * v2.y - v1.y * v2.x;

    const anglRad = Math.atan2(det, dot);
    return (anglRad * 180 / Math.PI + 360) % 360;
  }
}
