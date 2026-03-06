/**
 * Garment Placement Service
 * 
 * Calculates body metrics from pose landmarks and determines
 * optimal garment placement based on detected body dimensions.
 * 
 * Supports different garment types:
 * - dress
 * - top
 * - shirt
 * - jacket
 */

class GarmentPlacementService {
  constructor() {
    this.lastMetrics = null;
    this.lastPlacement = null;
  }

  /**
   * Calculate body metrics from keypoints
   * @param {Array} keypoints - Pose keypoints from PoseDetectionService
   * @returns {Object} Body metrics
   */
  calculateBodyMetrics(keypoints) {
    const getKeypoint = (name) => keypoints.find(k => k.name === name);

    const leftShoulder = getKeypoint('left_shoulder');
    const rightShoulder = getKeypoint('right_shoulder');
    const leftHip = getKeypoint('left_hip');
    const rightHip = getKeypoint('right_hip');
    const leftElbow = getKeypoint('left_elbow');
    const rightElbow = getKeypoint('right_elbow');

    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) {
      throw new Error('Missing critical keypoints for body metrics');
    }

    // Calculate shoulder center and hip center
    const shoulderCenter = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2
    };

    const hipCenter = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2
    };

    // Calculate distances
    const shoulderWidth = this.distance(leftShoulder, rightShoulder);
    const torsoHeight = this.distance(shoulderCenter, hipCenter);
    const hipWidth = this.distance(leftHip, rightHip);

    // Calculate angles
    const shoulderSlope = this.angle(leftShoulder, rightShoulder);
    const hipSlope = this.angle(leftHip, rightHip);
    const torsoSlope = this.angle(shoulderCenter, hipCenter);

    // Calculate arm lengths
    let armLength = 0;
    if (leftElbow && rightElbow) {
      const leftArmLength = this.distance(leftShoulder, leftElbow);
      const rightArmLength = this.distance(rightShoulder, rightElbow);
      armLength = (leftArmLength + rightArmLength) / 2;
    }

    const metrics = {
      // Dimensions
      shoulderWidth,
      hipWidth,
      torsoHeight,
      armLength,
      
      // Centers
      shoulderCenter,
      hipCenter,
      bodyCenter: {
        x: (shoulderCenter.x + hipCenter.x) / 2,
        y: (shoulderCenter.y + hipCenter.y) / 2
      },

      // Angles (in radians)
      shoulderSlope,
      hipSlope,
      torsoSlope,
      
      // Confidence
      shoulderConfidence: Math.min(leftShoulder.confidence, rightShoulder.confidence),
      hipConfidence: Math.min(leftHip.confidence, rightHip.confidence),
      
      // Bounding box
      boundingBox: this.calculateBoundingBox(keypoints),
      
      // Proportions
      proportions: {
        hipToShoulderRatio: hipWidth / shoulderWidth,
        torsoToHeightRatio: torsoHeight / (shoulderCenter.y - keypoints[0]?.y || 1)
      }
    };

    this.lastMetrics = metrics;
    return metrics;
  }

  /**
   * Calculate garment placement for given body metrics
   * @param {Object} metrics - Body metrics from calculateBodyMetrics
   * @param {string} garmentType - Type of garment: 'dress', 'top', 'shirt', 'jacket'
   * @param {number} garmentWidth - Native garment image width
   * @param {number} garmentHeight - Native garment image height
   * @param {Object} options - Optional adjustments
   * @returns {Object} Placement configuration
   */
  calculateGarmentPlacement(metrics, garmentType = 'dress', garmentWidth = 100, garmentHeight = 200, options = {}) {
    const {
      scaleWidth = 1.0,
      scaleHeight = 1.0,
      offsetX = 0,
      offsetY = 0,
      rotation = 0
    } = options;

    let placement;

    switch (garmentType) {
      case 'dress':
        placement = this.placeDress(metrics, garmentWidth, garmentHeight);
        break;
      case 'top':
      case 'shirt':
        placement = this.placeTop(metrics, garmentWidth, garmentHeight);
        break;
      case 'jacket':
        placement = this.placeJacket(metrics, garmentWidth, garmentHeight);
        break;
      default:
        placement = this.placeDress(metrics, garmentWidth, garmentHeight);
    }

    // Apply custom adjustments
    placement.width *= scaleWidth;
    placement.height *= scaleHeight;
    placement.x += offsetX;
    placement.y += offsetY;
    placement.rotation += rotation;

    this.lastPlacement = placement;
    return placement;
  }

  /**
   * Place dress on body
   * @private
   */
  placeDress(metrics, garmentWidth, garmentHeight) {
    const garmentAspectRatio = garmentHeight / garmentWidth;

    // Dress width: shoulder width * 1.35 (loose fit)
    const dressWidth = metrics.shoulderWidth * 1.35;
    const dressHeight = dressWidth * garmentAspectRatio;

    return {
      x: metrics.shoulderCenter.x - dressWidth / 2,
      y: metrics.shoulderCenter.y - dressHeight * 0.15, // Start slightly above shoulder
      width: dressWidth,
      height: dressHeight,
      rotation: (metrics.shoulderSlope + metrics.hipSlope) / 2, // Average shoulder and hip slope
      opacity: 1.0,
      type: 'dress',
      garmentType: 'dress',
      alignedTo: ['shoulders', 'hips', 'torso'],
      
      // Debug info
      metrics: {
        shoulderWidth: metrics.shoulderWidth,
        torsoHeight: metrics.torsoHeight,
        hipWidth: metrics.hipWidth
      }
    };
  }

  /**
   * Place top/shirt on body
   * @private
   */
  placeTop(metrics, garmentWidth, garmentHeight) {
    const garmentAspectRatio = garmentHeight / garmentWidth;

    // Top width: shoulder width * 1.2 (fitted)
    const topWidth = metrics.shoulderWidth * 1.2;
    const topHeight = (metrics.torsoHeight * 0.6) * garmentAspectRatio; // Only upper torso

    return {
      x: metrics.shoulderCenter.x - topWidth / 2,
      y: metrics.shoulderCenter.y - topHeight * 0.1,
      width: topWidth,
      height: topHeight,
      rotation: metrics.shoulderSlope,
      opacity: 1.0,
      type: 'top',
      garmentType: 'top',
      alignedTo: ['shoulders'],
      
      metrics: {
        shoulderWidth: metrics.shoulderWidth,
        torsoHeight: metrics.torsoHeight
      }
    };
  }

  /**
   * Place jacket on body
   * @private
   */
  placeJacket(metrics, garmentWidth, garmentHeight) {
    const garmentAspectRatio = garmentHeight / garmentWidth;

    // Jacket width: shoulder width * 1.4 (oversized)
    const jacketWidth = metrics.shoulderWidth * 1.4;
    const jacketHeight = (metrics.torsoHeight * 0.8) * garmentAspectRatio;

    return {
      x: metrics.shoulderCenter.x - jacketWidth / 2,
      y: metrics.shoulderCenter.y - jacketHeight * 0.15,
      width: jacketWidth,
      height: jacketHeight,
      rotation: metrics.shoulderSlope,
      opacity: 0.95,
      type: 'jacket',
      garmentType: 'jacket',
      alignedTo: ['shoulders', 'torso'],
      
      metrics: {
        shoulderWidth: metrics.shoulderWidth,
        torsoHeight: metrics.torsoHeight
      }
    };
  }

  /**
   * Calculate distance between two points
   * @private
   */
  distance(p1, p2) {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calculate angle between two points (radians)
   * @private
   */
  angle(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.atan2(dy, dx);
  }

  /**
   * Calculate bounding box from keypoints
   * @private
   */
  calculateBoundingBox(keypoints) {
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    keypoints.forEach(kp => {
      minX = Math.min(minX, kp.x);
      maxX = Math.max(maxX, kp.x);
      minY = Math.min(minY, kp.y);
      maxY = Math.max(maxY, kp.y);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      center: {
        x: (minX + maxX) / 2,
        y: (minY + maxY) / 2
      }
    };
  }

  /**
   * Get placement adjustment recommendations
   * @returns {Object} Suggested adjustments
   */
  getAdjustmentRecommendations() {
    if (!this.lastMetrics || !this.lastPlacement) {
      return null;
    }

    const metrics = this.lastMetrics;
    const placement = this.lastPlacement;

    const recommendations = {
      isWellAligned: metrics.shoulderConfidence > 0.7 && metrics.hipConfidence > 0.7,
      shoulderAlignment: metrics.shoulderConfidence,
      hipAlignment: metrics.hipConfidence,
      
      suggestedAdjustments: []
    };

    if (metrics.shoulderConfidence < 0.6) {
      recommendations.suggestedAdjustments.push('Low shoulder confidence: try clearer pose');
    }

    if (Math.abs(metrics.shoulderSlope - metrics.hipSlope) > 0.3) {
      recommendations.suggestedAdjustments.push('Body is tilted: adjust rotation');
    }

    if (metrics.proportions.hipToShoulderRatio > 1.1) {
      recommendations.suggestedAdjustments.push('Wide hips: may need to increase garment width');
    }

    return recommendations;
  }

  /**
   * Get last metrics
   */
  getLastMetrics() {
    return this.lastMetrics;
  }

  /**
   * Get last placement
   */
  getLastPlacement() {
    return this.lastPlacement;
  }

  /**
   * Reset cached data
   */
  reset() {
    this.lastMetrics = null;
    this.lastPlacement = null;
  }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GarmentPlacementService;
}
