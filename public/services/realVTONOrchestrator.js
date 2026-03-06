/**
 * Real VTON Orchestrator
 * 
 * Complete virtual try-on workflow:
 * 1. Extract dress from background
 * 2. Detect body pose
 * 3. Calculate smart placement
 * 4. Render with effects
 * 5. Export result
 */

class RealVTONOrchestrator {
  constructor() {
    this.poseService = null;
    this.dressExtractor = null;
    this.placementService = null;
    this.renderService = null;

    this.state = {
      bodyImage: null,
      dressImage: null,
      bodyKeypoints: null,
      bodyMetrics: null,
      dressExtracted: null,
      dressBounds: null,
      placement: null,
      lastResult: null,
      isProcessing: false
    };

    this.listeners = {
      onProgress: [],
      onError: [],
      onStateChange: []
    };
  }

  /**
   * Initialize all services
   */
  async initialize(canvas) {
    try {
      this.emit('onProgress', { step: 1, message: 'Initializing VTON system...' });

      // Initialize services
      this.poseService = new PoseDetectionService();
      this.dressExtractor = new DressExtractionService();
      this.placementService = new SmartGarmentPlacementService();
      this.renderService = new AdvancedRenderService();

      // Initialize pose detection
      const poseReady = await this.poseService.initialize();
      if (!poseReady) {
        throw new Error('Failed to initialize pose detection');
      }

      // Initialize render service
      this.renderService.initialize(canvas);

      this.dressExtractor.initialize(canvas);

      this.emit('onProgress', { step: 1, message: 'VTON system ready' });
      console.log('✓ Real VTON Orchestrator initialized');
      return true;
    } catch (error) {
      console.error('Initialization error:', error);
      this.emit('onError', { message: 'Initialization failed: ' + error.message });
      return false;
    }
  }

  /**
   * Load body image
   */
  loadBodyImage(image) {
    this.state.bodyImage = image;
    console.log('Body image loaded');
  }

  /**
   * Load dress image
   */
  loadDressImage(image) {
    this.state.dressImage = image;
    console.log('Dress image loaded');
  }

  /**
   * Execute complete VTON workflow
   */
  async executeTryOn(options = {}) {
    try {
      if (!this.state.bodyImage || !this.state.dressImage) {
        throw new Error('Both body and dress images required');
      }

      this.state.isProcessing = true;

      // Step 1: Extract dress
      this.emit('onProgress', { step: 1, message: 'Extracting dress from background...' });
      const { dressExtracted, dressBounds } = await this.extractDressStep();
      this.state.dressExtracted = dressExtracted;
      this.state.dressBounds = dressBounds;

      // Step 2: Detect body pose
      this.emit('onProgress', { step: 2, message: 'Detecting body pose...' });
      const bodyKeypoints = await this.detectPoseStep();
      this.state.bodyKeypoints = bodyKeypoints;

      // Step 3: Calculate body metrics
      this.emit('onProgress', { step: 3, message: 'Analyzing body dimensions...' });
      const bodyMetrics = this.placementService.calculateAdvancedBodyMetrics(bodyKeypoints);
      this.state.bodyMetrics = bodyMetrics;

      // Step 4: Calculate smart placement
      this.emit('onProgress', { step: 4, message: 'Calculating dress placement...' });
      const placement = this.placementService.calculateSmartPlacement(
        bodyMetrics,
        dressExtracted,
        dressBounds,
        options
      );
      this.state.placement = placement;

      // Step 5: Validate placement
      const validation = this.placementService.validatePlacement(
        placement,
        bodyMetrics,
        this.state.bodyImage.width,
        this.state.bodyImage.height
      );

      if (!validation.isValid) {
        console.warn('Placement warnings:', validation.issues);
      }

      // Step 6: Render
      this.emit('onProgress', { step: 5, message: 'Rendering try-on...' });
      const renderSuccess = this.renderService.renderTryOn(
        this.state.bodyImage,
        dressExtracted,
        placement,
        { addShadow: true, quality: 'high' }
      );

      if (!renderSuccess) {
        throw new Error('Rendering failed');
      }

      this.state.lastResult = this.renderService.exportAsPNG();
      this.state.isProcessing = false;

      this.emit('onProgress', { step: 5, message: '✓ Try-on complete!' });
      console.log('✓ Real VTON try-on completed successfully');

      return {
        success: true,
        message: 'Try-on completed successfully',
        canvas: this.renderService.canvas
      };
    } catch (error) {
      console.error('Try-on execution error:', error);
      this.emit('onError', { message: error.message });
      this.state.isProcessing = false;
      return { success: false, message: error.message };
    }
  }

  /**
   * Extract dress from background
   */
  async extractDressStep() {
    try {
      // Auto-extract dress
      const dressExtracted = this.dressExtractor.autoExtract(this.state.dressImage);
      
      // Get dress bounds
      const dressBounds = this.dressExtractor.getDressBounds(this.state.dressImage);

      console.log('✓ Dress extracted', dressBounds);

      // Convert canvas to image
      const dressImg = new Image();
      dressImg.src = dressExtracted.toDataURL('image/png');

      return { 
        dressExtracted: dressImg, 
        dressBounds: dressBounds,
        canvas: dressExtracted 
      };
    } catch (error) {
      console.error('Dress extraction error:', error);
      // Fallback: use original image
      return { 
        dressExtracted: this.state.dressImage, 
        dressBounds: {
          x: 0,
          y: 0,
          width: this.state.dressImage.width,
          height: this.state.dressImage.height,
          centerX: this.state.dressImage.width / 2,
          centerY: this.state.dressImage.height / 2
        }
      };
    }
  }

  /**
   * Detect body pose
   */
  async detectPoseStep() {
    try {
      const result = await this.poseService.detectFromImage(this.state.bodyImage);

      if (!result.success || !result.poses || result.poses.length === 0) {
        throw new Error('No body detected in image');
      }

      const pose = result.poses[0];
      const landmarks = pose.landmarks;

      if (!landmarks || landmarks.length === 0) {
        throw new Error('No landmarks detected');
      }

      console.log('✓ Pose detected with', landmarks.length, 'landmarks');
      return landmarks;
    } catch (error) {
      console.error('Pose detection error:', error);
      throw error;
    }
  }

  /**
   * Update placement with fine-tuning
   */
  updatePlacement(adjustments) {
    if (!this.state.placement) {
      throw new Error('No placement to update');
    }

    const updatedPlacement = { ...this.state.placement };

    if (adjustments.offsetX !== undefined) {
      updatedPlacement.adjustmentX = adjustments.offsetX;
    }
    if (adjustments.offsetY !== undefined) {
      updatedPlacement.adjustmentY = adjustments.offsetY;
    }
    if (adjustments.scaleWidth !== undefined) {
      updatedPlacement.width = this.state.placement.width * (adjustments.scaleWidth / 100);
    }
    if (adjustments.scaleHeight !== undefined) {
      updatedPlacement.height = this.state.placement.height * (adjustments.scaleHeight / 100);
    }
    if (adjustments.rotation !== undefined) {
      updatedPlacement.rotation = adjustments.rotation;
    }
    if (adjustments.opacity !== undefined) {
      updatedPlacement.opacity = adjustments.opacity / 100;
    }

    this.state.placement = updatedPlacement;

    // Re-render with updated placement
    this.renderService.renderTryOn(
      this.state.bodyImage,
      this.state.dressExtracted,
      updatedPlacement,
      { addShadow: true }
    );
  }

  /**
   * Get current state
   */
  getState() {
    return { ...this.state };
  }

  /**
   * Get body metrics
   */
  getMetrics() {
    return this.state.bodyMetrics;
  }

  /**
   * Get placement info
   */
  getPlacement() {
    return this.state.placement;
  }

  /**
   * Export current result
   */
  exportResult(quality = 'normal') {
    if (quality === 'high') {
      return this.renderService.exportHighQuality(2);
    }
    return this.renderService.exportAsPNG();
  }

  /**
   * Reset state
   */
  reset() {
    this.state = {
      bodyImage: null,
      dressImage: null,
      bodyKeypoints: null,
      bodyMetrics: null,
      dressExtracted: null,
      dressBounds: null,
      placement: null,
      lastResult: null,
      isProcessing: false
    };
    this.renderService.clear();
  }

  /**
   * Event system
   */
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Event listener error:', error);
        }
      });
    }
  }
}
