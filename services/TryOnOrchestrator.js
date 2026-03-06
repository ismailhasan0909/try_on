/**
 * Try-On Orchestrator
 * 
 * Main workflow orchestration service that coordinates all components:
 * - Pose detection
 * - Body metrics calculation
 * - Garment placement
 * - Canvas rendering
 * 
 * Provides a clean API for the UI layer.
 */

class TryOnOrchestrator {
  constructor() {
    this.poseService = null;
    this.placementService = null;
    this.renderService = null;

    this.currentState = {
      bodyImage: null,
      garmentImage: null,
      bodyMetrics: null,
      garmentPlacement: null,
      lastResult: null,
      isProcessing: false,
      lastError: null
    };

    this.listeners = {
      onStateChange: [],
      onError: [],
      onProgress: []
    };
  }

  /**
   * Initialize all services
   * @param {HTMLCanvasElement} canvas - Canvas element for rendering
   * @returns {Promise<boolean>}
   */
  async initialize(canvas) {
    try {
      this.emit('onProgress', { step: 1, message: 'Initializing services...' });

      // Initialize services
      this.poseService = new PoseDetectionService();
      this.placementService = new GarmentPlacementService();
      this.renderService = new ImageRenderService();

      // Initialize pose detection
      const poseReady = await this.poseService.initialize();
      if (!poseReady) {
        throw new Error('Failed to initialize pose detection');
      }

      // Initialize render service
      this.renderService.initialize(canvas);

      this.emit('onProgress', { step: 1, message: 'Services initialized successfully' });
      return true;
    } catch (error) {
      this.handleError('Initialization failed: ' + error.message);
      return false;
    }
  }

  /**
   * Load body image
   * @param {HTMLImageElement} image - Body/person image
   */
  async loadBodyImage(image) {
    try {
      this.currentState.bodyImage = image;
      this.emit('onStateChange', { bodyImage: image });
      return true;
    } catch (error) {
      this.handleError('Failed to load body image: ' + error.message);
      return false;
    }
  }

  /**
   * Load garment image
   * @param {HTMLImageElement} image - Garment image (transparent PNG)
   */
  async loadGarmentImage(image) {
    try {
      this.currentState.garmentImage = image;
      this.emit('onStateChange', { garmentImage: image });
      return true;
    } catch (error) {
      this.handleError('Failed to load garment image: ' + error.message);
      return false;
    }
  }

  /**
   * Execute full try-on workflow
   * @param {Object} options - Garment options
   * @returns {Promise<Object>} Result with status
   */
  async executeTryOn(options = {}) {
    const {
      garmentType = 'dress',
      garmentWidth = 150,
      garmentHeight = 250,
      showKeypoints = false,
      showGarmentBounds = false,
      blendMode = 'normal',
      opacity = 1.0,
      shadowIntensity = 0.3,
      ...adjustments
    } = options;

    if (!this.currentState.bodyImage || !this.currentState.garmentImage) {
      this.handleError('Missing body or garment image');
      return { success: false };
    }

    this.currentState.isProcessing = true;

    try {
      // Step 1: Detect pose
      this.emit('onProgress', { step: 1, message: 'Detecting body pose...' });
      const poseResult = await this.poseService.detectFromImage(this.currentState.bodyImage);

      if (!poseResult.success || !poseResult.isValid) {
        throw new Error('Pose detection failed: ' + (poseResult.message || 'Invalid pose'));
      }

      const keypoints = poseResult.keypoints;

      // Validation
      if (!this.poseService.isValidForTryOn()) {
        throw new Error('Body pose not suitable for try-on. Ensure shoulders and hips are visible.');
      }

      // Step 2: Calculate body metrics
      this.emit('onProgress', { step: 2, message: 'Calculating body metrics...' });
      const bodyMetrics = this.placementService.calculateBodyMetrics(keypoints);
      this.currentState.bodyMetrics = bodyMetrics;

      // Step 3: Calculate garment placement
      this.emit('onProgress', { step: 3, message: 'Calculating garment placement...' });
      const garmentPlacement = this.placementService.calculateGarmentPlacement(
        bodyMetrics,
        garmentType,
        garmentWidth,
        garmentHeight,
        adjustments
      );
      this.currentState.garmentPlacement = garmentPlacement;

      // Step 4: Render
      this.emit('onProgress', { step: 4, message: 'Rendering try-on...' });
      const resultCanvas = this.renderService.renderTryOn(
        this.currentState.bodyImage,
        this.currentState.garmentImage,
        bodyMetrics,
        garmentPlacement,
        {
          showKeypoints,
          showGarmentBounds,
          blendMode,
          opacity,
          shadowIntensity
        }
      );

      this.currentState.lastResult = resultCanvas;
      this.currentState.isProcessing = false;

      // Get recommendations
      const recommendations = this.placementService.getAdjustmentRecommendations();

      this.emit('onStateChange', this.currentState);
      this.emit('onProgress', { step: 4, message: 'Try-on completed!' });

      return {
        success: true,
        canvas: resultCanvas,
        metrics: bodyMetrics,
        placement: garmentPlacement,
        pose: poseResult,
        recommendations,
        dataUrl: resultCanvas.toDataURL('image/png')
      };
    } catch (error) {
      this.currentState.isProcessing = false;
      this.handleError('Try-on execution failed: ' + error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update garment placement with adjustments
   * @param {Object} adjustments - Adjustment parameters
   * @returns {Object}
   */
  updateGarmentPlacement(adjustments = {}) {
    if (!this.currentState.bodyMetrics) {
      this.handleError('No body metrics available');
      return null;
    }

    try {
      const placement = this.placementService.calculateGarmentPlacement(
        this.currentState.bodyMetrics,
        adjustments.garmentType || 'dress',
        adjustments.garmentWidth || 150,
        adjustments.garmentHeight || 250,
        adjustments
      );

      this.currentState.garmentPlacement = placement;

      // Re-render with new placement
      if (this.currentState.lastResult) {
        const resultCanvas = this.renderService.renderTryOn(
          this.currentState.bodyImage,
          this.currentState.garmentImage,
          this.currentState.bodyMetrics,
          placement,
          adjustments.renderOptions || {}
        );

        this.currentState.lastResult = resultCanvas;
        this.emit('onStateChange', { garmentPlacement: placement });

        return { success: true, placement, canvas: resultCanvas };
      }

      return { success: true, placement };
    } catch (error) {
      this.handleError('Placement update failed: ' + error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Render pose overlay for debugging
   * @returns {HTMLCanvasElement}
   */
  renderPoseOverlay() {
    if (!this.currentState.bodyImage || !this.currentState.bodyMetrics) {
      this.handleError('Missing body image or metrics');
      return null;
    }

    return this.renderService.renderPoseOverlay(
      this.currentState.bodyImage,
      this.currentState.bodyMetrics
    );
  }

  /**
   * Export result as PNG
   * @param {Function} callback - Callback with Blob
   */
  exportAsPNG(callback) {
    if (!this.currentState.lastResult) {
      callback(null);
      return;
    }

    // Use a temporary canvas for export
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');

    exportCanvas.width = this.currentState.lastResult.width;
    exportCanvas.height = this.currentState.lastResult.height;
    exportCtx.drawImage(this.currentState.lastResult, 0, 0);

    exportCanvas.toBlob(callback, 'image/png');
  }

  /**
   * Export result as data URL
   * @returns {string}
   */
  exportAsDataURL() {
    if (!this.currentState.lastResult) return null;
    return this.currentState.lastResult.toDataURL('image/png');
  }

  /**
   * Get current state
   * @returns {Object}
   */
  getState() {
    return { ...this.currentState };
  }

  /**
   * Get metrics
   * @returns {Object}
   */
  getMetrics() {
    return this.currentState.bodyMetrics;
  }

  /**
   * Get placement
   * @returns {Object}
   */
  getPlacement() {
    return this.currentState.garmentPlacement;
  }

  /**
   * Reset state
   */
  reset() {
    this.currentState = {
      bodyImage: null,
      garmentImage: null,
      bodyMetrics: null,
      garmentPlacement: null,
      lastResult: null,
      isProcessing: false,
      lastError: null
    };

    if (this.poseService) this.poseService.reset();
    if (this.placementService) this.placementService.reset();
    if (this.renderService) this.renderService.clear();

    this.emit('onStateChange', this.currentState);
  }

  /**
   * Register event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  /**
   * Remove event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Emit event
   * @private
   */
  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in listener:', error);
        }
      });
    }
  }

  /**
   * Handle error
   * @private
   */
  handleError(message) {
    this.currentState.lastError = message;
    console.error('[TryOnOrchestrator]', message);
    this.emit('onError', { message, timestamp: Date.now() });
  }

  /**
   * Dispose and cleanup
   */
  dispose() {
    if (this.poseService) this.poseService.dispose();
    if (this.renderService) this.renderService.dispose();

    this.listeners = {
      onStateChange: [],
      onError: [],
      onProgress: []
    };
  }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TryOnOrchestrator;
}
