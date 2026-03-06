/**
 * Advanced Render Service v2
 * 
 * Professional virtual try-on rendering with:
 * - Realistic dress placement
 * - Advanced blending modes
 * - Shadow and depth effects
 * - Body-aware rendering
 * - High-quality output
 */

class AdvancedRenderService {
  constructor() {
    this.canvas = null;
    this.ctx = null;
  }

  /**
   * Initialize with canvas
   */
  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    console.log('✓ Advanced Render Service initialized');
  }

  /**
   * Render complete try-on with all effects
   */
  renderTryOn(bodyImage, dressImage, placement, options = {}) {
    try {
      if (!this.canvas || !this.ctx) {
        throw new Error('Render service not initialized');
      }

      // Set canvas size
      this.canvas.width = bodyImage.width;
      this.canvas.height = bodyImage.height;

      // Draw body
      this.ctx.drawImage(bodyImage, 0, 0);

      // Apply dress with effects
      this.applyDressWithEffects(dressImage, placement, options);

      console.log('✓ Try-on rendered successfully');
      return true;
    } catch (error) {
      console.error('Error rendering try-on:', error);
      return false;
    }
  }

  /**
   * Apply dress with all visual effects
   */
  applyDressWithEffects(dressImage, placement, options = {}) {
    const { addShadow = true, addGlow = false, quality = 'high' } = options;

    // Save context state
    this.ctx.save();

    // Add shadow effect for depth
    if (addShadow) {
      this.addShadowEffect(placement);
    }

    // Draw dress with transformation
    this.drawDressWithTransform(dressImage, placement);

    // Add glow effect if requested
    if (addGlow) {
      this.addGlowEffect(placement);
    }

    // Restore context state
    this.ctx.restore();
  }

  /**
   * Draw dress with full transformation and blending
   */
  drawDressWithTransform(dressImage, placement) {
    this.ctx.save();

    // Set blending mode
    this.ctx.globalCompositeOperation = placement.blendMode || 'source-over';
    this.ctx.globalAlpha = placement.opacity || 1;

    // Apply transformations
    const x = placement.x + placement.adjustmentX;
    const y = placement.y + placement.adjustmentY;
    const centerX = x + placement.width / 2;
    const centerY = y + placement.height / 2;

    // Translate to center, rotate, translate back
    this.ctx.translate(centerX, centerY);
    this.ctx.rotate((placement.rotation || 0) * Math.PI / 180);
    this.ctx.translate(-centerX, -centerY);

    // Draw dress image
    this.ctx.drawImage(dressImage, x, y, placement.width, placement.height);

    this.ctx.restore();
  }

  /**
   * Add subtle shadow below dress for depth
   */
  addShadowEffect(placement) {
    const shadowY = placement.y + placement.height - 20;
    const shadowGradient = this.ctx.createLinearGradient(
      placement.x,
      shadowY,
      placement.x,
      shadowY + 30
    );

    shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
    shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    this.ctx.fillStyle = shadowGradient;
    this.ctx.fillRect(
      placement.x,
      shadowY,
      placement.width,
      30
    );
  }

  /**
   * Add glow effect around dress
   */
  addGlowEffect(placement, glowColor = 'rgba(255, 255, 255, 0.1)') {
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'lighter';

    const x = placement.x + placement.adjustmentX;
    const y = placement.y + placement.adjustmentY;

    for (let i = 3; i > 0; i--) {
      this.ctx.strokeStyle = glowColor;
      this.ctx.lineWidth = i;
      this.ctx.globalAlpha = 0.2 / i;
      this.ctx.strokeRect(x - i, y - i, placement.width + i * 2, placement.height + i * 2);
    }

    this.ctx.restore();
  }

  /**
   * Draw body landmarks overlay (for debugging)
   */
  drawBodyLandmarks(keypoints, options = {}) {
    const { radius = 3, color = '#00FF00', showLabels = false } = options;

    this.ctx.save();
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;

    for (let i = 0; i < keypoints.length; i++) {
      const kp = keypoints[i];
      if (kp && kp.z > 0.5) {
        // Draw circle
        this.ctx.beginPath();
        this.ctx.arc(kp.x, kp.y, radius, 0, 2 * Math.PI);
        this.ctx.fill();

        // Draw label if requested
        if (showLabels) {
          this.ctx.fillStyle = '#FFFFFF';
          this.ctx.font = '10px Arial';
          this.ctx.fillText(i, kp.x + radius, kp.y - radius);
          this.ctx.fillStyle = color;
        }
      }
    }

    this.ctx.restore();
  }

  /**
   * Draw skeleton connections (for debugging)
   */
  drawSkeleton(keypoints) {
    const connections = [
      [11, 12], [12, 24], [24, 23], [23, 11], // torso
      [11, 13], [13, 15], // right arm
      [12, 14], [14, 16]  // left arm
    ];

    this.ctx.save();
    this.ctx.strokeStyle = '#FF0000';
    this.ctx.lineWidth = 2;

    for (const [from, to] of connections) {
      const kpFrom = keypoints[from];
      const kpTo = keypoints[to];

      if (kpFrom && kpTo && kpFrom.z > 0.5 && kpTo.z > 0.5) {
        this.ctx.beginPath();
        this.ctx.moveTo(kpFrom.x, kpFrom.y);
        this.ctx.lineTo(kpTo.x, kpTo.y);
        this.ctx.stroke();
      }
    }

    this.ctx.restore();
  }

  /**
   * Render comparison view (before/after)
   */
  renderComparison(bodyImage, dressImage, placement) {
    const originalCanvas = document.createElement('canvas');
    originalCanvas.width = bodyImage.width;
    originalCanvas.height = bodyImage.height;
    const origCtx = originalCanvas.getContext('2d');
    origCtx.drawImage(bodyImage, 0, 0);

    // Create side-by-side comparison
    this.canvas.width = bodyImage.width * 2 + 20;
    this.canvas.height = bodyImage.height;

    // Draw before
    this.ctx.drawImage(originalCanvas, 0, 0);

    // Draw separator line
    this.ctx.strokeStyle = '#FFF';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);
    this.ctx.beginPath();
    this.ctx.moveTo(bodyImage.width + 10, 0);
    this.ctx.lineTo(bodyImage.width + 10, bodyImage.height);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Draw after (with dress)
    this.ctx.save();
    this.ctx.translate(bodyImage.width + 20, 0);
    this.ctx.drawImage(originalCanvas, 0, 0);
    this.ctx.globalCompositeOperation = placement.blendMode || 'source-over';
    this.ctx.globalAlpha = placement.opacity;
    this.ctx.drawImage(
      dressImage,
      placement.x,
      placement.y,
      placement.width,
      placement.height
    );
    this.ctx.restore();
  }

  /**
   * Export canvas as PNG
   */
  exportAsPNG() {
    return this.canvas.toDataURL('image/png');
  }

  /**
   * Export high quality version
   */
  exportHighQuality(scale = 2) {
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = this.canvas.width * scale;
    scaledCanvas.height = this.canvas.height * scale;
    const scaledCtx = scaledCanvas.getContext('2d');

    scaledCtx.scale(scale, scale);
    scaledCtx.drawImage(this.canvas, 0, 0);

    return scaledCanvas.toDataURL('image/png');
  }

  /**
   * Clear canvas
   */
  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Dispose resources
   */
  dispose() {
    this.canvas = null;
    this.ctx = null;
  }
}
