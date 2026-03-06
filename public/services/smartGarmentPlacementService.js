/**
 * Smart Garment Placement Service v2
 * 
 * Advanced body-aware dress placement using:
 * - Multiple body landmark detection
 * - Intelligent scaling based on body metrics
 * - Shoulder and torso alignment
 * - Realistic positioning with angle adaptation
 */

class SmartGarmentPlacementService {
  constructor() {
    this.bodyMetrics = null;
    this.dressMetrics = null;
  }

  /**
   * Calculate advanced body metrics from pose keypoints
   */
  calculateAdvancedBodyMetrics(keypoints) {
    try {
      // Key landmark indices (MediaPipe)
      const NOSE = 0;
      const LEFT_SHOULDER = 11;
      const RIGHT_SHOULDER = 12;
      const LEFT_HIP = 23;
      const RIGHT_HIP = 24;
      const LEFT_ELBOW = 13;
      const RIGHT_ELBOW = 14;
      const LEFT_WRIST = 15;
      const RIGHT_WRIST = 16;

      // Get keypoints
      const nose = keypoints[NOSE];
      const leftShoulder = keypoints[LEFT_SHOULDER];
      const rightShoulder = keypoints[RIGHT_SHOULDER];
      const leftHip = keypoints[LEFT_HIP];
      const rightHip = keypoints[RIGHT_HIP];
      const leftElbow = keypoints[LEFT_ELBOW];
      const rightElbow = keypoints[RIGHT_ELBOW];
      const leftWrist = keypoints[LEFT_WRIST];
      const rightWrist = keypoints[RIGHT_WRIST];

      // Validate we have key points
      if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) {
        throw new Error('Missing key body landmarks');
      }

      // Calculate distances
      const shoulderWidth = Math.abs(rightShoulder.x - leftShoulder.x);
      const hipWidth = Math.abs(rightHip.x - leftHip.x);
      const shoulderY = (leftShoulder.y + rightShoulder.y) / 2;
      const hipY = (leftHip.y + rightHip.y) / 2;
      const torsoHeight = hipY - shoulderY;
      const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
      const shoulderCenterY = shoulderY;
      const neckY = nose ? nose.y : shoulderY - (torsoHeight * 0.3);

      // Calculate shoulder angle (rotation of dress)
      const shoulderAngle = Math.atan2(
        rightShoulder.y - leftShoulder.y,
        rightShoulder.x - leftShoulder.x
      ) * (180 / Math.PI);

      // Calculate torso tilt
      const torsoTilt = Math.atan2(
        rightHip.y - rightShoulder.y,
        rightHip.x - rightShoulder.x
      ) * (180 / Math.PI);

      const metrics = {
        shoulderWidth: shoulderWidth,
        hipWidth: hipWidth,
        torsoHeight: torsoHeight,
        shoulderCenterX: shoulderCenterX,
        shoulderCenterY: shoulderCenterY,
        neckY: neckY,
        hipCenterX: (leftHip.x + rightHip.x) / 2,
        hipCenterY: hipY,
        shoulderAngle: shoulderAngle,
        torsoTilt: torsoTilt,
        bodyWidth: Math.max(shoulderWidth, hipWidth),
        confidence: this.calculateMetricsConfidence(keypoints),
        leftShoulder: leftShoulder,
        rightShoulder: rightShoulder,
        leftHip: leftHip,
        rightHip: rightHip
      };

      console.log('Advanced body metrics:', metrics);
      return metrics;
    } catch (error) {
      console.error('Error calculating advanced body metrics:', error);
      throw error;
    }
  }

  /**
   * Calculate confidence in metrics based on keypoint confidence
   */
  calculateMetricsConfidence(keypoints) {
    const keyIndices = [11, 12, 23, 24]; // shoulders and hips
    let totalConfidence = 0;
    let count = 0;

    for (const idx of keyIndices) {
      if (keypoints[idx] && keypoints[idx].z > 0) {
        totalConfidence += keypoints[idx].z;
        count++;
      }
    }

    return count > 0 ? totalConfidence / count : 0;
  }

  /**
   * Analyze dress dimensions and characteristics
   */
  analyzeDressMetrics(dressImage, dressBounds) {
    const metrics = {
      imageWidth: dressImage.width,
      imageHeight: dressImage.height,
      dressWidth: dressBounds.width,
      dressHeight: dressBounds.height,
      dressTopY: dressBounds.y,
      dressBottomY: dressBounds.y + dressBounds.height,
      dressLeftX: dressBounds.x,
      dressRightX: dressBounds.x + dressBounds.width,
      dressCenterX: dressBounds.centerX,
      dressCenterY: dressBounds.centerY,
      aspect: dressBounds.width / dressBounds.height
    };

    console.log('Dress metrics:', metrics);
    return metrics;
  }

  /**
   * Calculate intelligent dress placement on body
   */
  calculateSmartPlacement(bodyMetrics, dressImage, dressBounds, options = {}) {
    try {
      const {
        fitType = 'fitted', // 'fitted', 'relaxed', 'tight'
        offsetX = 0,
        offsetY = 0,
        scaleMultiplier = 1,
        rotation = 0
      } = options;

      const dressMetrics = this.analyzeDressMetrics(dressImage, dressBounds);

      // Calculate base positioning
      const placement = {
        // Position dress at shoulder level
        x: bodyMetrics.shoulderCenterX - (dressBounds.width / 2),
        y: bodyMetrics.neckY - (dressBounds.height * 0.05), // Slight overlap at neck

        // Scale dress to match body width
        width: bodyMetrics.shoulderWidth * 1.3 * scaleMultiplier,
        height: (bodyMetrics.shoulderWidth * 1.3 / dressMetrics.aspect) * scaleMultiplier,

        // Rotation based on shoulder angle
        rotation: bodyMetrics.shoulderAngle + rotation,

        // Opacity for blending
        opacity: 0.95,

        // Blend mode for realistic appearance
        blendMode: 'multiply',

        // Apply user adjustments
        adjustmentX: offsetX,
        adjustmentY: offsetY,

        // Additional properties
        alignedTo: 'shoulders',
        bodyMetrics: bodyMetrics,
        dressMetrics: dressMetrics,
        fitType: fitType
      };

      // Apply fit adjustments
      switch (fitType) {
        case 'tight':
          placement.width *= 0.85;
          placement.height *= 0.95;
          placement.opacity = 0.92;
          break;
        case 'relaxed':
          placement.width *= 1.15;
          placement.height *= 1.05;
          placement.opacity = 0.98;
          break;
        case 'fitted':
        default:
          // Already set
          break;
      }

      // Adjust for body tilt
      if (Math.abs(bodyMetrics.torsoTilt) > 5) {
        placement.rotation += bodyMetrics.torsoTilt * 0.3;
      }

      console.log('Smart placement calculated:', placement);
      return placement;
    } catch (error) {
      console.error('Error calculating smart placement:', error);
      throw error;
    }
  }

  /**
   * Validate placement is reasonable
   */
  validatePlacement(placement, bodyMetrics, imageWidth, imageHeight) {
    const issues = [];

    if (placement.x < -imageWidth * 0.5) {
      issues.push('Dress positioned too far left');
    }
    if (placement.x > imageWidth * 1.5) {
      issues.push('Dress positioned too far right');
    }
    if (placement.y < -imageHeight * 0.5) {
      issues.push('Dress positioned too high');
    }
    if (placement.width < bodyMetrics.shoulderWidth * 0.5) {
      issues.push('Dress scaled too small');
    }
    if (placement.width > imageWidth * 2) {
      issues.push('Dress scaled too large');
    }

    return {
      isValid: issues.length === 0,
      issues: issues
    };
  }

  /**
   * Get adjustment recommendations
   */
  getRecommendations(placement, validation) {
    const recommendations = [];

    if (!validation.isValid) {
      validation.issues.forEach(issue => {
        if (issue.includes('left')) {
          recommendations.push('Move dress to the right');
        } else if (issue.includes('right')) {
          recommendations.push('Move dress to the left');
        } else if (issue.includes('high')) {
          recommendations.push('Move dress down');
        } else if (issue.includes('small')) {
          recommendations.push('Increase dress scale');
        } else if (issue.includes('large')) {
          recommendations.push('Decrease dress scale');
        }
      });
    }

    return recommendations;
  }
}
