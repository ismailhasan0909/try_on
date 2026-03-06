/**
 * Garment Anchor Mapper
 * 
 * Defines control points on a garment image
 * These are reference points that the fitting engine uses to align dress to body
 * 
 * For a dress image:
 * - Neck point: Where dress collar/neckline is
 * - Shoulder points: Where armholes start
 * - Chest area: Horizontal width of dress at chest level
 * - Waist points: Where dress waist is
 * - Hip area: Horizontal width at hip level
 * - Hem points: Where dress bottom is
 * 
 * These measurements are stored relative to the garment image dimensions
 */

class GarmentAnchorMapper {
  /**
   * Automatically detect garment anchors from image
   * Uses image analysis to find edges and key points
   * For now, this is a placeholder that uses estimated positions
   * 
   * In production, this would use:
   * - Edge detection to find dress outline
   * - Color analysis to identify key regions
   * - ML model for garment keypoint detection
   */
  static async detectAnchorsFromImage(imageElement) {
    console.log('[GarmentAnchor] Detecting anchors from image...');

    if (!imageElement) {
      throw new Error('Image element required');
    }

    // Get image dimensions
    const width = imageElement.width;
    const height = imageElement.height;

    console.log('[GarmentAnchor] Image dimensions:', width, 'x', height);

    // For now, use heuristic positioning based on image dimensions
    // Assumes garment image is roughly centered and follows typical dress proportions
    
    const anchors = {
      // Neck point (top center of dress)
      neckPoint: new Keypoint(
        -1,
        width / 2,           // Center X
        height * 0.05,       // 5% from top
        0,
        0.8
      ),

      // Shoulder points (where arms would go)
      leftShoulderPoint: new Keypoint(
        -1,
        width * 0.25,        // 25% from left
        height * 0.1,        // 10% from top
        0,
        0.8
      ),
      rightShoulderPoint: new Keypoint(
        -1,
        width * 0.75,        // 75% from left
        height * 0.1,        // 10% from top
        0,
        0.8
      ),

      // Chest points (widest part of bodice)
      chestLeftPoint: new Keypoint(
        -1,
        width * 0.2,         // 20% from left
        height * 0.2,        // 20% from top
        0,
        0.8
      ),
      chestRightPoint: new Keypoint(
        -1,
        width * 0.8,         // 80% from left
        height * 0.2,        // 20% from top
        0,
        0.8
      ),

      // Waist points (narrower part)
      waistLeftPoint: new Keypoint(
        -1,
        width * 0.3,         // 30% from left
        height * 0.35,       // 35% from top
        0,
        0.8
      ),
      waistRightPoint: new Keypoint(
        -1,
        width * 0.7,         // 70% from left
        height * 0.35,       // 35% from top
        0,
        0.8
      ),

      // Hip points (if dress is full length)
      hipLeftPoint: new Keypoint(
        -1,
        width * 0.3,         // 30% from left
        height * 0.55,       // 55% from top
        0,
        0.8
      ),
      hipRightPoint: new Keypoint(
        -1,
        width * 0.7,         // 70% from left
        height * 0.55,       // 55% from top
        0,
        0.8
      ),

      // Hem points (bottom of dress)
      hemLeftPoint: new Keypoint(
        -1,
        width * 0.35,        // 35% from left
        height * 0.95,       // 95% from top
        0,
        0.8
      ),
      hemRightPoint: new Keypoint(
        -1,
        width * 0.65,        // 65% from left
        height * 0.95,       // 95% from top
        0,
        0.8
      )
    };

    // Calculate measurements from these anchors
    const chestWidth = BodyLandmarkParser.distance(
      anchors.chestLeftPoint,
      anchors.chestRightPoint
    );
    const waistWidth = BodyLandmarkParser.distance(
      anchors.waistLeftPoint,
      anchors.waistRightPoint
    );
    const hipWidth = BodyLandmarkParser.distance(
      anchors.hipLeftPoint,
      anchors.hipRightPoint
    );
    const torsoHeight = anchors.waistLeftPoint.y - anchors.neckPoint.y;
    const totalLength = anchors.hemLeftPoint.y - anchors.neckPoint.y;

    console.log('[GarmentAnchor] Detected measurements:');
    console.log('  - Chest width:', chestWidth.toFixed(0), 'px');
    console.log('  - Waist width:', waistWidth.toFixed(0), 'px');
    console.log('  - Hip width:', hipWidth.toFixed(0), 'px');
    console.log('  - Torso height:', torsoHeight.toFixed(0), 'px');
    console.log('  - Total length:', totalLength.toFixed(0), 'px');

    // Create and return GarmentAnchors object
    const garmentAnchors = new GarmentAnchors(
      anchors.neckPoint,
      anchors.leftShoulderPoint,
      anchors.rightShoulderPoint,
      anchors.chestLeftPoint,
      anchors.chestRightPoint,
      anchors.waistLeftPoint,
      anchors.waistRightPoint,
      anchors.hipLeftPoint,
      anchors.hipRightPoint,
      anchors.hemLeftPoint,
      anchors.hemRightPoint,
      chestWidth,
      waistWidth,
      hipWidth,
      torsoHeight,
      totalLength,
      0.8 // Confidence
    );

    console.log('[GarmentAnchor] ✓ Anchors detected');
    return garmentAnchors;
  }

  /**
   * Manually specify garment anchors
   * Use this if you want to fine-tune anchor positions
   */
  static createCustomAnchors(config) {
    const {
      neckPoint,
      leftShoulderPoint,
      rightShoulderPoint,
      chestLeftPoint,
      chestRightPoint,
      waistLeftPoint,
      waistRightPoint,
      hipLeftPoint,
      hipRightPoint,
      hemLeftPoint,
      hemRightPoint,
      chestWidth,
      waistWidth,
      hipWidth,
      torsoHeight,
      totalLength
    } = config;

    if (!neckPoint || !chestLeftPoint || !chestRightPoint) {
      throw new Error('Neck point and chest points are required');
    }

    return new GarmentAnchors(
      neckPoint,
      leftShoulderPoint,
      rightShoulderPoint,
      chestLeftPoint,
      chestRightPoint,
      waistLeftPoint,
      waistRightPoint,
      hipLeftPoint,
      hipRightPoint,
      hemLeftPoint,
      hemRightPoint,
      chestWidth,
      waistWidth,
      hipWidth,
      torsoHeight,
      totalLength,
      0.9
    );
  }

  /**
   * Get all anchor points as array for visualization
   */
  static getAnchorPoints(garmentAnchors) {
    return [
      garmentAnchors.neckPoint,
      garmentAnchors.leftShoulderPoint,
      garmentAnchors.rightShoulderPoint,
      garmentAnchors.chestLeftPoint,
      garmentAnchors.chestRightPoint,
      garmentAnchors.waistLeftPoint,
      garmentAnchors.waistRightPoint,
      garmentAnchors.hipLeftPoint,
      garmentAnchors.hipRightPoint,
      garmentAnchors.hemLeftPoint,
      garmentAnchors.hemRightPoint
    ];
  }

  /**
   * Draw anchor points on canvas for visualization
   */
  static drawAnchorsOnCanvas(ctx, garmentAnchors, color = 'red', radius = 5) {
    const points = this.getAnchorPoints(garmentAnchors);

    for (const point of points) {
      if (!point) continue;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
      ctx.fill();

      // Draw cross
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(point.x - radius * 2, point.y);
      ctx.lineTo(point.x + radius * 2, point.y);
      ctx.moveTo(point.x, point.y - radius * 2);
      ctx.lineTo(point.x, point.y + radius * 2);
      ctx.stroke();
    }
  }

  /**
   * Get anchor summary for debugging
   */
  static getAnchorSummary(garmentAnchors) {
    return {
      measurements: {
        chestWidth: garmentAnchors.chestWidth.toFixed(0),
        waistWidth: garmentAnchors.waistWidth.toFixed(0),
        hipWidth: garmentAnchors.hipWidth.toFixed(0),
        torsoHeight: garmentAnchors.torsoHeight.toFixed(0),
        totalLength: garmentAnchors.totalLength.toFixed(0)
      },
      keyPoints: {
        neck: `(${garmentAnchors.neckPoint.x.toFixed(0)}, ${garmentAnchors.neckPoint.y.toFixed(0)})`,
        leftShoulder: `(${garmentAnchors.leftShoulderPoint.x.toFixed(0)}, ${garmentAnchors.leftShoulderPoint.y.toFixed(0)})`,
        rightShoulder: `(${garmentAnchors.rightShoulderPoint.x.toFixed(0)}, ${garmentAnchors.rightShoulderPoint.y.toFixed(0)})`,
        waistCenter: `(${((garmentAnchors.waistLeftPoint.x + garmentAnchors.waistRightPoint.x) / 2).toFixed(0)}, ${garmentAnchors.waistLeftPoint.y.toFixed(0)})`,
        hem: `(${((garmentAnchors.hemLeftPoint.x + garmentAnchors.hemRightPoint.x) / 2).toFixed(0)}, ${garmentAnchors.hemLeftPoint.y.toFixed(0)})`
      },
      confidence: garmentAnchors.confidence.toFixed(3)
    };
  }

  /**
   * Validate anchor points
   */
  static validateAnchors(garmentAnchors) {
    const issues = [];

    // Check that neck is above other points
    if (garmentAnchors.neckPoint.y > garmentAnchors.waistLeftPoint.y) {
      issues.push('Neck point is below waist');
    }

    // Check that chest is wider than waist
    if (garmentAnchors.chestWidth < garmentAnchors.waistWidth) {
      issues.push('Chest narrower than waist (unusual)');
    }

    // Check that measurements are reasonable (not zero)
    if (garmentAnchors.torsoHeight === 0) {
      issues.push('Zero torso height');
    }

    return {
      valid: issues.length === 0,
      issues: issues
    };
  }
}
