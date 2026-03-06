/**
 * Image Render Service
 * 
 * Handles all canvas-based rendering operations:
 * - Drawing body image
 * - Overlaying garment with transforms
 * - Applying blending effects
 * - Rendering pose visualization
 * - Exporting results
 */

class ImageRenderService {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.outputCanvas = null;
  }

  /**
   * Initialize with canvas element
   * @param {HTMLCanvasElement} canvas - Target canvas
   */
  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    return this;
  }

  /**
   * Render complete try-on result
   * @param {HTMLImageElement} bodyImage - Body/person image
   * @param {HTMLImageElement|HTMLCanvasElement} garmentImage - Garment image (transparent PNG)
   * @param {Object} bodyMetrics - Body metrics from GarmentPlacementService
   * @param {Object} garmentPlacement - Garment placement from GarmentPlacementService
   * @param {Object} options - Rendering options
   * @returns {HTMLCanvasElement} Result canvas
   */
  renderTryOn(bodyImage, garmentImage, bodyMetrics, garmentPlacement, options = {}) {
    const {
      showKeypoints = false,
      showGarmentBounds = false,
      blendMode = 'normal',
      opacity = 1.0,
      shadowIntensity = 0.3
    } = options;

    if (!this.canvas) throw new Error('Canvas not initialized');

    // Set canvas dimensions
    this.canvas.width = bodyImage.width;
    this.canvas.height = bodyImage.height;

    // Step 1: Draw body image
    this.ctx.drawImage(bodyImage, 0, 0);

    // Step 2: Draw garment with transforms
    this.drawGarmentWithTransform(garmentImage, garmentPlacement, opacity, blendMode);

    // Step 3: Add shadow effect
    if (shadowIntensity > 0) {
      this.addShadowEffect(garmentPlacement, shadowIntensity);
    }

    // Step 4: Draw debug overlays
    if (showKeypoints) {
      this.drawBodyKeypoints(bodyMetrics);
    }

    if (showGarmentBounds) {
      this.drawGarmentBounds(garmentPlacement);
    }

    return this.canvas;
  }

  /**
   * Draw garment with transformation (translate, rotate, scale)
   * @private
   */
  drawGarmentWithTransform(garmentImage, placement, opacity, blendMode) {
    this.ctx.save();

    // Set blend mode and opacity
    this.ctx.globalAlpha = opacity;
    this.ctx.globalCompositeOperation = this.getBlendMode(blendMode);

    // Calculate center for rotation
    const centerX = placement.x + placement.width / 2;
    const centerY = placement.y + placement.height / 2;

    // Apply transforms
    this.ctx.translate(centerX, centerY);
    if (placement.rotation) {
      this.ctx.rotate(placement.rotation);
    }
    this.ctx.scale(1, 1); // Can be extended for non-uniform scaling

    // Draw garment centered on origin
    this.ctx.drawImage(
      garmentImage,
      -placement.width / 2,
      -placement.height / 2,
      placement.width,
      placement.height
    );

    this.ctx.restore();
  }

  /**
   * Add shadow effect below garment
   * @private
   */
  addShadowEffect(placement, intensity) {
    this.ctx.save();

    const shadowHeight = 30;
    const shadowY = placement.y + placement.height;
    const shadowGradient = this.ctx.createLinearGradient(
      placement.x,
      shadowY - shadowHeight,
      placement.x,
      shadowY
    );

    shadowGradient.addColorStop(0, `rgba(0, 0, 0, ${intensity * 0.4})`);
    shadowGradient.addColorStop(1, `rgba(0, 0, 0, 0)`);

    this.ctx.fillStyle = shadowGradient;
    this.ctx.fillRect(placement.x - 20, shadowY - shadowHeight, placement.width + 40, shadowHeight);

    this.ctx.restore();
  }

  /**
   * Draw body keypoints and skeleton
   * @private
   */
  drawBodyKeypoints(metrics) {
    this.ctx.save();

    // Draw shoulder line
    this.drawLine(
      metrics.shoulderCenter.x - metrics.shoulderWidth / 2,
      metrics.shoulderCenter.y,
      metrics.shoulderCenter.x + metrics.shoulderWidth / 2,
      metrics.shoulderCenter.y,
      '#FF6B6B', 2
    );

    // Draw hip line
    this.drawLine(
      metrics.hipCenter.x - metrics.hipWidth / 2,
      metrics.hipCenter.y,
      metrics.hipCenter.x + metrics.hipWidth / 2,
      metrics.hipCenter.y,
      '#4ECDC4', 2
    );

    // Draw torso line
    this.drawLine(
      metrics.shoulderCenter.x,
      metrics.shoulderCenter.y,
      metrics.hipCenter.x,
      metrics.hipCenter.y,
      '#95E1D3', 2
    );

    // Draw shoulder center point
    this.drawCircle(metrics.shoulderCenter.x, metrics.shoulderCenter.y, 6, '#FF6B6B', 3);

    // Draw hip center point
    this.drawCircle(metrics.hipCenter.x, metrics.hipCenter.y, 6, '#4ECDC4', 3);

    // Draw body center point
    this.drawCircle(metrics.bodyCenter.x, metrics.bodyCenter.y, 4, '#95E1D3', 2);

    this.ctx.restore();
  }

  /**
   * Draw garment bounding box
   * @private
   */
  drawGarmentBounds(placement) {
    this.ctx.save();

    this.ctx.strokeStyle = '#FFD700';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);

    // Calculate rotated bounds
    const halfWidth = placement.width / 2;
    const halfHeight = placement.height / 2;
    const centerX = placement.x + halfWidth;
    const centerY = placement.y + halfHeight;

    // Draw bounding box (simplified, not accounting for rotation)
    this.ctx.strokeRect(placement.x, placement.y, placement.width, placement.height);

    // Draw center cross
    this.drawCross(centerX, centerY, 10, '#FFD700', 2);

    this.ctx.restore();
  }

  /**
   * Draw line utility
   * @private
   */
  drawLine(x1, y1, x2, y2, color, width) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
  }

  /**
   * Draw circle utility
   * @private
   */
  drawCircle(x, y, radius, fillColor, borderWidth) {
    this.ctx.fillStyle = fillColor;
    this.ctx.strokeStyle = fillColor;
    this.ctx.lineWidth = borderWidth;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
    this.ctx.fill();
    this.ctx.stroke();
  }

  /**
   * Draw cross utility
   * @private
   */
  drawCross(x, y, size, color, width) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.beginPath();
    this.ctx.moveTo(x - size, y);
    this.ctx.lineTo(x + size, y);
    this.ctx.moveTo(x, y - size);
    this.ctx.lineTo(x, y + size);
    this.ctx.stroke();
  }

  /**
   * Map blend mode strings to canvas blend modes
   * @private
   */
  getBlendMode(mode) {
    const modes = {
      'normal': 'source-over',
      'multiply': 'multiply',
      'screen': 'screen',
      'overlay': 'overlay',
      'darken': 'darken',
      'lighten': 'lighten',
      'color-dodge': 'color-dodge',
      'color-burn': 'color-burn',
      'hard-light': 'hard-light',
      'soft-light': 'soft-light'
    };

    return modes[mode] || 'source-over';
  }

  /**
   * Render pose overlay only (for debugging)
   * @param {HTMLImageElement} image - Body image
   * @param {Object} metrics - Body metrics
   * @returns {HTMLCanvasElement}
   */
  renderPoseOverlay(image, metrics) {
    if (!this.canvas) throw new Error('Canvas not initialized');

    this.canvas.width = image.width;
    this.canvas.height = image.height;

    // Draw image
    this.ctx.drawImage(image, 0, 0);

    // Draw keypoints
    this.drawBodyKeypoints(metrics);

    return this.canvas;
  }

  /**
   * Export canvas as PNG blob
   * @param {Function} callback - Callback with Blob
   */
  exportAsPNG(callback) {
    if (!this.canvas) {
      callback(null);
      return;
    }

    this.canvas.toBlob(callback, 'image/png');
  }

  /**
   * Export canvas as data URL
   * @returns {string}
   */
  exportAsDataURL() {
    if (!this.canvas) return null;
    return this.canvas.toDataURL('image/png');
  }

  /**
   * Export canvas as high-quality image
   * @param {number} scale - Scale factor (e.g., 2 for 2x resolution)
   * @param {Function} callback - Callback with Blob
   */
  exportAsHighQuality(scale = 2, callback) {
    if (!this.canvas) {
      callback(null);
      return;
    }

    // Create scaled canvas
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = this.canvas.width * scale;
    scaledCanvas.height = this.canvas.height * scale;

    const scaledCtx = scaledCanvas.getContext('2d');
    scaledCtx.scale(scale, scale);
    scaledCtx.drawImage(this.canvas, 0, 0);

    scaledCanvas.toBlob(callback, 'image/png');
  }

  /**
   * Draw comparison: before and after
   * @param {HTMLCanvasElement} beforeCanvas - Original result
   * @param {HTMLCanvasElement} afterCanvas - Modified result
   * @param {number} splitPosition - Position of split (0-1)
   * @returns {HTMLCanvasElement}
   */
  renderComparison(beforeCanvas, afterCanvas, splitPosition = 0.5) {
    if (!this.canvas) throw new Error('Canvas not initialized');

    const width = beforeCanvas.width;
    const height = beforeCanvas.height;
    const splitX = width * splitPosition;

    this.canvas.width = width;
    this.canvas.height = height;

    // Draw left side (before)
    this.ctx.drawImage(beforeCanvas, 0, 0, splitX, height, 0, 0, splitX, height);

    // Draw right side (after)
    this.ctx.drawImage(afterCanvas, splitX, 0, width - splitX, height, splitX, 0, width - splitX, height);

    // Draw split line
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(splitX, 0);
    this.ctx.lineTo(splitX, height);
    this.ctx.stroke();

    return this.canvas;
  }

  /**
   * Clear canvas
   */
  clear() {
    if (!this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Dispose
   */
  dispose() {
    this.canvas = null;
    this.ctx = null;
  }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ImageRenderService;
}
