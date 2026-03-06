/**
 * Garment Fitting Engine (CORE INNOVATION)
 * 
 * This is THE KEY to realistic virtual try-on
 * 
 * Algorithm:
 * 1. Get garment anchors (neck point, shoulder points, waist points, hem points)
 * 2. Get body measurements (shoulder width, chest width, waist width, torso height, etc.)
 * 3. Calculate scale factors: garmentScaleX = bodyWidth / garmentWidth, etc.
 * 4. Calculate position: Align garment neck to body neck, shoulders to shoulders
 * 5. Apply transformation: scale, rotate, translate
 * 6. Apply manual adjustments if provided
 * 
 * Result: Garment is FITTED to body, not just overlaid
 */

class GarmentFittingEngine {
  /**
   * Calculate garment fitting transformation
   * 
   * @param {BodyMeasurements} bodyMeasurements - Calculated body measurements
   * @param {GarmentAnchors} garmentAnchors - Garment control points
   * @param {ImageData} garmentImage - The dress/garment image
   * @param {ManualAdjustment} manualAdjustment - Optional manual tweaks
   * 
   * @returns {GarmentFitting} - Transformation parameters (scale, rotate, translate, etc.)
   */
  static calculateFitting(bodyMeasurements, garmentAnchors, garmentImage, manualAdjustment = null) {
    if (!bodyMeasurements || !garmentAnchors || !garmentImage) {
      throw new Error('Body measurements, garment anchors, and image required');
    }

    console.log('[GarmentFitting] Starting fitting calculation...');

    // Step 1: Calculate scaling factors based on measurements
    const scaleFactors = this._calculateScaleFactors(bodyMeasurements, garmentAnchors);
    console.log('[GarmentFitting] Scale factors:', scaleFactors);

    // Step 2: Calculate position (where to place garment)
    const position = this._calculatePosition(bodyMeasurements, garmentAnchors, garmentImage, scaleFactors);
    console.log('[GarmentFitting] Position:', position);

    // Step 3: Calculate rotation (body angle)
    const rotation = this._calculateRotation(bodyMeasurements);
    console.log('[GarmentFitting] Rotation:', rotation);

    // Step 4: Apply manual adjustments if provided
    const adjustedScaleX = scaleFactors.scaleX * (1 + (manualAdjustment?.scaleWidth || 0));
    const adjustedScaleY = scaleFactors.scaleY * (1 + (manualAdjustment?.scaleHeight || 0));
    const adjustedRotation = rotation + (manualAdjustment?.rotation || 0);
    const adjustedTranslateX = position.translateX + (manualAdjustment?.offsetX || 0);
    const adjustedTranslateY = position.translateY + (manualAdjustment?.offsetY || 0);

    // Step 5: Create and return GarmentFitting object
    const fitting = new GarmentFitting(
      adjustedScaleX,
      adjustedScaleY,
      adjustedRotation,
      adjustedTranslateX,
      adjustedTranslateY,
      garmentAnchors.neckPoint,
      garmentAnchors.leftShoulderPoint,
      garmentAnchors.rightShoulderPoint,
      garmentAnchors.waistLeftPoint,
      garmentAnchors.waistRightPoint,
      garmentAnchors.hemLeftPoint,
      garmentAnchors.hemRightPoint,
      bodyMeasurements.shoulderWidth,
      bodyMeasurements.chestWidth,
      bodyMeasurements.waistWidth,
      bodyMeasurements.torsoHeight,
      manualAdjustment || {}
    );

    console.log('[GarmentFitting] ✓ Fitting calculated');
    return fitting;
  }

  /**
   * STEP 1: Calculate scale factors based on body vs garment measurements
   * Key insight: Garment should scale proportionally to body
   */
  static _calculateScaleFactors(bodyMeasurements, garmentAnchors) {
    // Horizontal scaling based on chest width
    // If garment was designed for chest width of 400px and body is 450px wide,
    // garment should be scaled to 1.125x
    let scaleX = 1.0;
    if (garmentAnchors.chestWidth > 0) {
      scaleX = bodyMeasurements.chestWidth / garmentAnchors.chestWidth;
    }

    // Vertical scaling based on torso height
    // If garment was designed for 600px torso and body is 500px tall,
    // garment should be scaled to 0.833x
    let scaleY = 1.0;
    if (garmentAnchors.torsoHeight > 0) {
      scaleY = bodyMeasurements.torsoHeight / garmentAnchors.torsoHeight;
    }

    // Keep proportions more balanced
    // If scales differ greatly, average them (dress shouldn't distort too much)
    const avgScale = (scaleX + scaleY) / 2;
    
    // But apply some of the calculated difference for realistic fit
    scaleX = avgScale * 0.7 + scaleX * 0.3;
    scaleY = avgScale * 0.7 + scaleY * 0.3;

    return { scaleX, scaleY };
  }

  /**
   * STEP 2: Calculate position (translation)
   * Where should the garment be placed relative to body
   */
  static _calculatePosition(bodyMeasurements, garmentAnchors, garmentImage, scaleFactors) {
    // Garment should be positioned so that:
    // - Garment neck aligns with body neck
    // - Garment shoulders align with body shoulders
    // - Garment follows body tilt

    // Calculate where garment's neck point should go
    // It should be at the body's neck position
    const targetNeckX = bodyMeasurements.neckCenterX;
    const targetNeckY = bodyMeasurements.neckCenterY;

    // Garment's original neck point (in local coordinates)
    const garmentNeckLocalX = garmentAnchors.neckPoint.x;
    const garmentNeckLocalY = garmentAnchors.neckPoint.y;

    // Calculate offset to move garment from its original position to body position
    // After scaling, garment coordinates are multiplied by scale factors
    const scaledNeckX = garmentNeckLocalX * scaleFactors.scaleX;
    const scaledNeckY = garmentNeckLocalY * scaleFactors.scaleY;

    // Translation needed to align garment neck with body neck
    const translateX = targetNeckX - scaledNeckX;
    const translateY = targetNeckY - scaledNeckY;

    return { translateX, translateY };
  }

  /**
   * STEP 3: Calculate rotation
   * Dress should rotate to match body angle
   */
  static _calculateRotation(bodyMeasurements) {
    // If shoulders are tilted, dress should tilt too
    // If body is leaning, dress should lean too
    
    // Use shoulder angle + body tilt
    const shoulderAngle = bodyMeasurements.shoulderAngle;
    const bodyTilt = bodyMeasurements.bodyTilt;

    // Combine them - shoulder angle has more weight
    const rotation = shoulderAngle * 0.7 + bodyTilt * 0.3;

    return rotation;
  }

  /**
   * Get transformation matrix for canvas rendering
   * Returns 2D transformation matrix: [a, b, c, d, e, f]
   * 
   * For context:
   * ctx.transform(a, b, c, d, e, f) applies transformation:
   * x' = a*x + c*y + e
   * y' = b*x + d*y + f
   */
  static getTransformMatrix(fitting) {
    const cos = Math.cos(fitting.rotation * Math.PI / 180);
    const sin = Math.sin(fitting.rotation * Math.PI / 180);

    // Apply: scale, then rotate, then translate
    const a = fitting.scaleX * cos;
    const b = fitting.scaleX * sin;
    const c = fitting.scaleY * -sin;
    const d = fitting.scaleY * cos;
    const e = fitting.translateX;
    const f = fitting.translateY;

    return { a, b, c, d, e, f };
  }

  /**
   * Validate fitting parameters
   */
  static validateFitting(fitting) {
    const issues = [];

    if (fitting.scaleX < 0.1 || fitting.scaleX > 5.0) {
      issues.push(`Extreme horizontal scale: ${fitting.scaleX.toFixed(2)}`);
    }

    if (fitting.scaleY < 0.1 || fitting.scaleY > 5.0) {
      issues.push(`Extreme vertical scale: ${fitting.scaleY.toFixed(2)}`);
    }

    if (Math.abs(fitting.rotation) > 45) {
      issues.push(`Large rotation: ${fitting.rotation.toFixed(2)}°`);
    }

    return {
      valid: issues.length === 0,
      issues: issues
    };
  }

  /**
   * Apply manual adjustments to existing fitting
   */
  static adjustFitting(fitting, adjustment) {
    if (!adjustment) return fitting;

    const adjusted = new GarmentFitting(
      fitting.scaleX * (1 + (adjustment.scaleWidth || 0)),
      fitting.scaleY * (1 + (adjustment.scaleHeight || 0)),
      fitting.rotation + (adjustment.rotation || 0),
      fitting.translateX + (adjustment.offsetX || 0),
      fitting.translateY + (adjustment.offsetY || 0),
      fitting.neckPoint,
      fitting.leftShoulderPoint,
      fitting.rightShoulderPoint,
      fitting.waistLeftPoint,
      fitting.waistRightPoint,
      fitting.hemLeftPoint,
      fitting.hemRightPoint,
      fitting.bodyShoulderWidth,
      fitting.bodyChestWidth,
      fitting.bodyWaistWidth,
      fitting.bodyTorsoHeight,
      adjustment
    );

    console.log('[GarmentFitting] Applied manual adjustments:', adjustment);
    return adjusted;
  }

  /**
   * Get fitting summary for debugging
   */
  static getFittingSummary(fitting) {
    return {
      scale: {
        scaleX: fitting.scaleX.toFixed(3),
        scaleY: fitting.scaleY.toFixed(3),
        ratio: (fitting.scaleX / fitting.scaleY).toFixed(3)
      },
      position: {
        translateX: fitting.translateX.toFixed(0),
        translateY: fitting.translateY.toFixed(0)
      },
      rotation: fitting.rotation.toFixed(2) + '°',
      bodyDimensions: {
        shoulderWidth: fitting.bodyShoulderWidth.toFixed(0),
        chestWidth: fitting.bodyChestWidth.toFixed(0),
        waistWidth: fitting.bodyWaistWidth.toFixed(0),
        torsoHeight: fitting.bodyTorsoHeight.toFixed(0)
      }
    };
  }

  /**
   * Calculate fitting confidence based on input confidence
   */
  static calculateFittingConfidence(bodyMeasurements, garmentAnchors) {
    // Confidence is lower of body measurement confidence and garment anchor confidence
    return Math.min(
      bodyMeasurements.confidence || 0.5,
      garmentAnchors.confidence || 0.5
    );
  }
}
