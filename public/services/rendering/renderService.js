/**
 * Render Service
 * 
 * Renders the fitted garment onto the body image using canvas transformations
 * Handles scaling, rotation, translation, and blending modes
 */

class RenderService {
  /**
   * Render garment with fitting transformation
   */
  static renderGarment(
    canvas,
    garmentImage,
    fitting,
    options = {}
  ) {
    if (!canvas || !garmentImage || !fitting) {
      throw new Error('Canvas, garment image, and fitting required');
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    console.log('[Render] Starting garment render...');

    // Save canvas state
    ctx.save();

    try {
      // Apply transformations
      this._applyTransformations(ctx, fitting, garmentImage);

      // Draw garment
      ctx.drawImage(garmentImage, 0, 0);

      console.log('[Render] ✓ Garment rendered');
    } catch (error) {
      console.error('[Render] Error during rendering:', error);
      ctx.restore();
      throw error;
    }

    // Restore canvas state
    ctx.restore();
  }

  /**
   * Render garment with blending
   */
  static renderGarmentWithBlending(
    canvas,
    bodyImage,
    garmentImage,
    fitting,
    blendMode = 'normal',
    opacity = 1.0
  ) {
    if (!canvas || !bodyImage || !garmentImage || !fitting) {
      throw new Error('Canvas, body image, garment image, and fitting required');
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    console.log('[Render] Starting garment render with blending...');
    console.log('[Render] Blend mode:', blendMode, 'Opacity:', opacity);

    // First, draw body image
    ctx.drawImage(bodyImage, 0, 0);

    // Save canvas state
    ctx.save();

    try {
      // Set blend mode
      if (blendMode !== 'normal' && blendMode !== 'source-over') {
        ctx.globalCompositeOperation = blendMode;
      }

      // Set opacity
      ctx.globalAlpha = Math.max(0, Math.min(1, opacity));

      // Apply transformations
      this._applyTransformations(ctx, fitting, garmentImage);

      // Draw garment
      ctx.drawImage(garmentImage, 0, 0);

      console.log('[Render] ✓ Garment rendered with blending');
    } catch (error) {
      console.error('[Render] Error during blended rendering:', error);
      ctx.restore();
      throw error;
    }

    // Restore canvas state
    ctx.restore();
  }

  /**
   * Render body with landmarks (for debugging)
   */
  static renderBodyWithLandmarks(canvas, bodyImage, landmarks, options = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    // Draw body image
    ctx.drawImage(bodyImage, 0, 0);

    // Extract landmarks
    const lm = landmarks instanceof BodyLandmark ? landmarks.landmarks : landmarks;

    // Draw skeleton connections
    this._drawSkeleton(ctx, lm, options);

    // Draw landmarks as circles
    this._drawLandmarks(ctx, lm, options);
  }

  /**
   * Render full scene (body + landmarks + measurements + garment)
   */
  static renderFullScene(
    canvas,
    bodyImage,
    landmarks,
    measurements,
    garmentImage,
    fitting,
    options = {}
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    // 1. Draw body image
    ctx.drawImage(bodyImage, 0, 0);

    // 2. Optionally draw body landmarks
    if (options.showLandmarks !== false) {
      const lm = landmarks instanceof BodyLandmark ? landmarks.landmarks : landmarks;
      this._drawSkeleton(ctx, lm, options);
      this._drawLandmarks(ctx, lm, options);
    }

    // 3. Optionally draw measurement info
    if (options.showMeasurements !== false) {
      this._drawMeasurements(ctx, measurements, canvas.width, canvas.height, options);
    }

    // 4. Save state for garment rendering
    ctx.save();

    try {
      // 5. Apply garment transformations
      this._applyTransformations(ctx, fitting, garmentImage);

      // 6. Set blend mode for garment
      if (options.blendMode && options.blendMode !== 'normal') {
        ctx.globalCompositeOperation = options.blendMode;
      }
      if (options.garmentOpacity !== undefined) {
        ctx.globalAlpha = options.garmentOpacity;
      }

      // 7. Draw garment
      ctx.drawImage(garmentImage, 0, 0);
    } finally {
      ctx.restore();
    }

    // 8. Optionally draw fitting overlay
    if (options.showFitting !== false) {
      this._drawFittingInfo(ctx, fitting, canvas.width, canvas.height, options);
    }
  }

  /**
   * INTERNAL: Apply transformation matrix to canvas
   */
  static _applyTransformations(ctx, fitting, garmentImage) {
    // Get transformation matrix
    const matrix = GarmentFittingEngine.getTransformMatrix(fitting);

    // Set transformation origin to center of image
    const originX = garmentImage.width / 2;
    const originY = garmentImage.height / 2;

    // Apply transformations in order:
    // 1. Translate to origin
    ctx.translate(originX, originY);
    // 2. Apply transformation matrix (scale + rotate)
    ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, 0, 0);
    // 3. Translate to final position
    ctx.translate(fitting.translateX - originX, fitting.translateY - originY);

    console.log('[Render] Applied transformations:', {
      scale: `${matrix.a.toFixed(2)}, ${matrix.d.toFixed(2)}`,
      rotate: `${fitting.rotation.toFixed(2)}°`,
      translate: `(${fitting.translateX.toFixed(0)}, ${fitting.translateY.toFixed(0)})`
    });
  }

  /**
   * Draw body skeleton (bone connections)
   */
  static _drawSkeleton(ctx, landmarks, options = {}) {
    const color = options.skeletonColor || 'rgba(0, 255, 0, 0.5)';
    const width = options.skeletonWidth || 2;

    // Define skeleton connections (MediaPipe standard)
    const connections = [
      // Head
      [0, 1], [1, 2], [2, 3], [3, 7], [0, 4], [4, 5], [5, 6], [6, 8],
      [9, 10], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
      [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27],
      [26, 28], [27, 29], [28, 30], [29, 31], [30, 32]
    ];

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (const [i, j] of connections) {
      const kp_i = Object.values(landmarks)[i];
      const kp_j = Object.values(landmarks)[j];

      if (!kp_i || !kp_j) continue;
      if ((kp_i.confidence || 0.5) < 0.3 || (kp_j.confidence || 0.5) < 0.3) continue;

      ctx.beginPath();
      ctx.moveTo(kp_i.x, kp_i.y);
      ctx.lineTo(kp_j.x, kp_j.y);
      ctx.stroke();
    }
  }

  /**
   * Draw landmarks as circles
   */
  static _drawLandmarks(ctx, landmarks, options = {}) {
    const color = options.landmarkColor || 'rgba(0, 255, 0, 0.8)';
    const radius = options.landmarkRadius || 3;

    for (const landmark of Object.values(landmarks)) {
      if (!landmark || !landmark.x || !landmark.y) continue;
      if ((landmark.confidence || 0.5) < 0.3) continue;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(landmark.x, landmark.y, radius, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  /**
   * Draw measurements text on canvas
   */
  static _drawMeasurements(ctx, measurements, canvasWidth, canvasHeight, options = {}) {
    const fontSize = options.measurementFontSize || 12;
    const color = options.measurementColor || 'rgba(255, 255, 255, 0.9)';
    const backgroundColor = options.measurementBgColor || 'rgba(0, 0, 0, 0.7)';

    ctx.font = `${fontSize}px monospace`;
    ctx.fillStyle = backgroundColor;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    const summary = BodyMeasurementService.getMeasurementSummary(measurements);

    let y = 20;
    const x = 10;
    const lineHeight = fontSize + 4;

    // Draw background rectangle
    const texts = [
      `Shoulder: ${summary.widths.shoulderWidth}px`,
      `Chest: ${summary.widths.chestWidth}px`,
      `Waist: ${summary.widths.waistWidth}px`,
      `Torso H: ${summary.heights.torsoHeight}px`,
      `Total H: ${summary.heights.totalBodyHeight}px`
    ];

    const maxWidth = Math.max(...texts.map(t => ctx.measureText(t).width)) + 10;
    ctx.fillRect(x - 5, y - fontSize - 2, maxWidth, texts.length * lineHeight + 5);

    // Draw text
    ctx.fillStyle = color;
    for (const text of texts) {
      ctx.fillText(text, x, y);
      y += lineHeight;
    }
  }

  /**
   * Draw fitting info overlay
   */
  static _drawFittingInfo(ctx, fitting, canvasWidth, canvasHeight, options = {}) {
    const fontSize = 11;
    const color = 'rgba(255, 200, 0, 0.9)';
    const backgroundColor = 'rgba(0, 0, 0, 0.7)';

    ctx.font = `${fontSize}px monospace`;
    ctx.fillStyle = backgroundColor;

    const summary = GarmentFittingEngine.getFittingSummary(fitting);

    const texts = [
      `Scale: ${summary.scale.scaleX} x ${summary.scale.scaleY}`,
      `Rotate: ${summary.rotation}`,
      `Pos: (${summary.position.translateX}, ${summary.position.translateY})`
    ];

    const lineHeight = fontSize + 3;
    const maxWidth = Math.max(...texts.map(t => ctx.measureText(t).width)) + 10;

    let y = canvasHeight - texts.length * lineHeight - 10;
    const x = canvasWidth - maxWidth - 10;

    ctx.fillRect(x - 5, y - fontSize - 2, maxWidth, texts.length * lineHeight + 5);

    ctx.fillStyle = color;
    for (const text of texts) {
      ctx.fillText(text, x, y);
      y += lineHeight;
    }
  }

  /**
   * Export canvas to image
   */
  static exportCanvasToImage(canvas, fileName = 'tryon.png') {
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = fileName;
    link.click();
    console.log('[Render] Exported image:', fileName);
  }

  /**
   * Export canvas to data URL
   */
  static getCanvasDataURL(canvas, format = 'image/png', quality = 0.95) {
    return canvas.toDataURL(format, quality);
  }
}
