/**
 * Body Measurement Service
 * 
 * Calculates 20+ body measurements from landmarks
 * These measurements drive the garment fitting engine
 * Key concept: Garment size should be proportional to body measurements, not fixed
 */

class BodyMeasurementService {
  /**
   * Calculate all body measurements from landmarks
   * Returns BodyMeasurements object with all values
   */
  static calculateMeasurements(landmarks) {
    if (!landmarks) {
      throw new Error('Landmarks required for measurement calculation');
    }

    // Extract landmark object if wrapped
    const lm = landmarks instanceof BodyLandmark ? landmarks.landmarks : landmarks;

    // Calculate all measurements
    const measurements = new BodyMeasurements(
      // Widths (critical for garment fitting)
      this._calculateShoulderWidth(lm),
      this._calculateChestWidth(lm),
      this._calculateWaistWidth(lm),
      this._calculateHipWidth(lm),

      // Heights (critical for garment length)
      this._calculateNeckToShoulder(lm),
      this._calculateShoulderToWaist(lm),
      this._calculateWaistToHip(lm),
      this._calculateHipToKnee(lm),
      this._calculateTorsoHeight(lm),
      this._calculateTotalBodyHeight(lm),

      // Arm measurements
      this._calculateLeftArmLength(lm),
      this._calculateRightArmLength(lm),
      this._calculateLeftShoulderToElbow(lm),
      this._calculateRightShoulderToElbow(lm),

      // Angles (critical for rotation/tilt)
      this._calculateShoulderAngle(lm),
      this._calculateBodyTilt(lm),
      this._calculateHipAngle(lm),

      // Center points (critical for positioning)
      this._calculateShoulderCenterX(lm),
      this._calculateShoulderCenterY(lm),
      this._calculateWaistCenterX(lm),
      this._calculateWaistCenterY(lm),
      this._calculateHipCenterX(lm),
      this._calculateHipCenterY(lm),
      this._calculateNeckCenterX(lm),
      this._calculateNeckCenterY(lm)
    );

    // Validate measurements
    measurements.confidence = this._calculateMeasurementConfidence(measurements, lm);

    return measurements;
  }

  /**
   * WIDTHS - Critical for horizontal garment fitting
   */

  static _calculateShoulderWidth(lm) {
    const left = lm.left_shoulder;
    const right = lm.right_shoulder;
    if (!left || !right) return 0;
    return BodyLandmarkParser.distance(left, right);
  }

  static _calculateChestWidth(lm) {
    // Estimated as shoulder width * 0.85 (chest is slightly narrower)
    // In reality, we'd need more keypoints here
    const shoulderWidth = this._calculateShoulderWidth(lm);
    return shoulderWidth * 0.85;
  }

  static _calculateWaistWidth(lm) {
    // Estimated from hip width * 0.8 (waist is narrower than hips)
    const hipWidth = this._calculateHipWidth(lm);
    return hipWidth * 0.8;
  }

  static _calculateHipWidth(lm) {
    const left = lm.left_hip;
    const right = lm.right_hip;
    if (!left || !right) return 0;
    return BodyLandmarkParser.distance(left, right);
  }

  /**
   * HEIGHTS - Critical for vertical garment fitting
   */

  static _calculateNeckToShoulder(lm) {
    const neck = lm.neck;
    const shoulder = lm.shoulder_center;
    if (!neck || !shoulder) return 0;
    return Math.abs(shoulder.y - neck.y);
  }

  static _calculateShoulderToWaist(lm) {
    const shoulder = lm.shoulder_center;
    const waist = lm.waist;
    if (!shoulder || !waist) return 0;
    return Math.abs(waist.y - shoulder.y);
  }

  static _calculateWaistToHip(lm) {
    const waist = lm.waist;
    const hip = lm.hip_center;
    if (!waist || !hip) return 0;
    // Hip is below waist, typically small distance
    return Math.abs(hip.y - waist.y);
  }

  static _calculateHipToKnee(lm) {
    const hip = lm.hip_center;
    const knee = lm.left_knee || lm.right_knee; // Use available knee
    if (!hip || !knee) return 0;
    return Math.abs(knee.y - hip.y);
  }

  static _calculateTorsoHeight(lm) {
    // Shoulder to hip distance (body core)
    const shoulder = lm.shoulder_center;
    const hip = lm.hip_center;
    if (!shoulder || !hip) return 0;
    return Math.abs(hip.y - shoulder.y);
  }

  static _calculateTotalBodyHeight(lm) {
    // From nose/head to ankle
    const nose = lm.nose;
    const ankle = lm.left_ankle || lm.right_ankle;
    if (!nose || !ankle) return 0;
    return Math.abs(ankle.y - nose.y);
  }

  /**
   * ARM MEASUREMENTS - For sleeve fitting
   */

  static _calculateLeftArmLength(lm) {
    const shoulder = lm.left_shoulder;
    const wrist = lm.left_wrist;
    if (!shoulder || !wrist) return 0;
    return BodyLandmarkParser.distance(shoulder, wrist);
  }

  static _calculateRightArmLength(lm) {
    const shoulder = lm.right_shoulder;
    const wrist = lm.right_wrist;
    if (!shoulder || !wrist) return 0;
    return BodyLandmarkParser.distance(shoulder, wrist);
  }

  static _calculateLeftShoulderToElbow(lm) {
    const shoulder = lm.left_shoulder;
    const elbow = lm.left_elbow;
    if (!shoulder || !elbow) return 0;
    return BodyLandmarkParser.distance(shoulder, elbow);
  }

  static _calculateRightShoulderToElbow(lm) {
    const shoulder = lm.right_shoulder;
    const elbow = lm.right_elbow;
    if (!shoulder || !elbow) return 0;
    return BodyLandmarkParser.distance(shoulder, elbow);
  }

  /**
   * ANGLES - Critical for rotation and perspective
   */

  static _calculateShoulderAngle(lm) {
    const left = lm.left_shoulder;
    const right = lm.right_shoulder;
    if (!left || !right) return 0;

    // Angle of shoulder line relative to horizontal
    const dx = right.x - left.x;
    const dy = right.y - left.y;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;

    // Normalize to -90 to 90 range
    while (angle > 90) angle -= 180;
    while (angle < -90) angle += 180;

    return angle;
  }

  static _calculateBodyTilt(lm) {
    const shoulder = lm.shoulder_center;
    const hip = lm.hip_center;
    if (!shoulder || !hip) return 0;

    // Angle of body centerline
    const dx = hip.x - shoulder.x;
    const dy = hip.y - shoulder.y;
    return Math.atan2(dx, dy) * 180 / Math.PI;
  }

  static _calculateHipAngle(lm) {
    const left = lm.left_hip;
    const right = lm.right_hip;
    if (!left || !right) return 0;

    const dx = right.x - left.x;
    const dy = right.y - left.y;
    let angle = Math.atan2(dy, dx) * 180 / Math.PI;

    while (angle > 90) angle -= 180;
    while (angle < -90) angle += 180;

    return angle;
  }

  /**
   * CENTER POSITIONS - Critical for garment positioning
   */

  static _calculateShoulderCenterX(lm) {
    const shoulder = lm.shoulder_center;
    return shoulder ? shoulder.x : 0;
  }

  static _calculateShoulderCenterY(lm) {
    const shoulder = lm.shoulder_center;
    return shoulder ? shoulder.y : 0;
  }

  static _calculateWaistCenterX(lm) {
    const waist = lm.waist;
    return waist ? waist.x : 0;
  }

  static _calculateWaistCenterY(lm) {
    const waist = lm.waist;
    return waist ? waist.y : 0;
  }

  static _calculateHipCenterX(lm) {
    const hip = lm.hip_center;
    return hip ? hip.x : 0;
  }

  static _calculateHipCenterY(lm) {
    const hip = lm.hip_center;
    return hip ? hip.y : 0;
  }

  static _calculateNeckCenterX(lm) {
    const neck = lm.neck;
    return neck ? neck.x : 0;
  }

  static _calculateNeckCenterY(lm) {
    const neck = lm.neck;
    return neck ? neck.y : 0;
  }

  /**
   * Calculate overall measurement confidence
   * Based on confidence of key landmarks used in measurements
   */
  static _calculateMeasurementConfidence(measurements, lm) {
    const criticalLandmarks = [
      lm.left_shoulder,
      lm.right_shoulder,
      lm.left_hip,
      lm.right_hip,
      lm.neck,
      lm.shoulder_center,
      lm.hip_center
    ];

    let sum = 0;
    let count = 0;

    for (const landmark of criticalLandmarks) {
      if (landmark && landmark.confidence) {
        sum += landmark.confidence;
        count++;
      }
    }

    return count > 0 ? sum / count : 0;
  }

  /**
   * Validate measurements are within reasonable ranges
   * Helps detect detection failures or weird poses
   */
  static validateMeasurements(measurements) {
    const issues = [];

    // Check if measurements are realistic
    if (measurements.totalBodyHeight === 0) {
      issues.push('No body height detected');
    }

    if (measurements.shoulderWidth === 0) {
      issues.push('No shoulder width detected');
    }

    if (measurements.torsoHeight === 0) {
      issues.push('No torso height detected');
    }

    // Check proportions (torso should be ~50% of total height)
    if (measurements.totalBodyHeight > 0) {
      const torsoRatio = measurements.torsoHeight / measurements.totalBodyHeight;
      if (torsoRatio < 0.3 || torsoRatio > 0.7) {
        issues.push(`Unusual torso ratio: ${torsoRatio.toFixed(2)}`);
      }
    }

    return {
      valid: issues.length === 0,
      issues: issues,
      confidence: measurements.confidence
    };
  }

  /**
   * Get measurement summary for debugging
   */
  static getMeasurementSummary(measurements) {
    return {
      widths: {
        shoulderWidth: measurements.shoulderWidth.toFixed(1),
        chestWidth: measurements.chestWidth.toFixed(1),
        waistWidth: measurements.waistWidth.toFixed(1),
        hipWidth: measurements.hipWidth.toFixed(1)
      },
      heights: {
        neckToShoulder: measurements.neckToShoulder.toFixed(1),
        shoulderToWaist: measurements.shoulderToWaist.toFixed(1),
        waistToHip: measurements.waistToHip.toFixed(1),
        torsoHeight: measurements.torsoHeight.toFixed(1),
        totalBodyHeight: measurements.totalBodyHeight.toFixed(1)
      },
      angles: {
        shoulderAngle: measurements.shoulderAngle.toFixed(2),
        bodyTilt: measurements.bodyTilt.toFixed(2),
        hipAngle: measurements.hipAngle.toFixed(2)
      },
      centers: {
        shoulderCenter: `(${measurements.shoulderCenterX.toFixed(0)}, ${measurements.shoulderCenterY.toFixed(0)})`,
        waistCenter: `(${measurements.waistCenterX.toFixed(0)}, ${measurements.waistCenterY.toFixed(0)})`,
        hipCenter: `(${measurements.hipCenterX.toFixed(0)}, ${measurements.hipCenterY.toFixed(0)})`
      },
      confidence: measurements.confidence.toFixed(3)
    };
  }
}
