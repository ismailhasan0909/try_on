/**
 * Try-On Engine Orchestrator
 * 
 * Coordinates all services for the complete body-aware virtual try-on workflow:
 * 1. Load and validate images
 * 2. Detect body pose and landmarks
 * 3. Parse landmarks into named body parts
 * 4. Calculate body measurements
 * 5. Segment body parts
 * 6. Detect garment anchors
 * 7. Calculate garment fitting
 * 8. Render result with proper layering
 * 
 * This is the main entry point for the try-on engine
 */

class TryOnEngineOrchestrator {
  constructor() {
    this.isReady = false;
    this.poseDetectionService = null;
    this.state = {
      bodyImage: null,
      garmentImage: null,
      keypoints: null,
      landmarks: null,
      measurements: null,
      segmentation: null,
      garmentAnchors: null,
      fitting: null,
      result: null
    };
  }

  /**
   * Initialize the orchestrator and all services
   */
  async initialize() {
    console.log('[Orchestrator] Initializing try-on engine...');

    try {
      // Initialize pose detection service
      this.poseDetectionService = new PoseDetectionService();
      const poseReady = await this.poseDetectionService.initialize();

      if (!poseReady) {
        throw new Error('Pose detection service failed to initialize');
      }

      this.isReady = true;
      console.log('[Orchestrator] ✓ Engine initialized');
      return true;
    } catch (error) {
      console.error('[Orchestrator] Initialization failed:', error);
      this.isReady = false;
      return false;
    }
  }

  /**
   * Run complete try-on pipeline
   */
  async runTryOn(bodyImageElement, garmentImageElement, canvas, options = {}) {
    if (!this.isReady) {
      throw new Error('Orchestrator not initialized');
    }

    console.log('[Orchestrator] Starting try-on pipeline...');
    console.time('[Orchestrator] Total time');

    try {
      // Step 1: Validate inputs
      console.time('[Orchestrator] Step 1: Validate');
      this._validateInputs(bodyImageElement, garmentImageElement, canvas);
      console.timeEnd('[Orchestrator] Step 1: Validate');

      // Step 2: Store images
      this.state.bodyImage = bodyImageElement;
      this.state.garmentImage = garmentImageElement;

      // Step 3: Detect body pose
      console.time('[Orchestrator] Step 2: Detect pose');
      const poseResult = await this.poseDetectionService.detectFromImage(bodyImageElement);
      if (!poseResult.success) {
        throw new Error('Failed to detect body pose');
      }
      this.state.keypoints = poseResult.keypoints;
      console.timeEnd('[Orchestrator] Step 2: Detect pose');

      // Step 4: Parse landmarks
      console.time('[Orchestrator] Step 3: Parse landmarks');
      this.state.landmarks = BodyLandmarkParser.parse(this.state.keypoints);
      console.timeEnd('[Orchestrator] Step 3: Parse landmarks');

      // Step 5: Calculate body measurements
      console.time('[Orchestrator] Step 4: Calculate measurements');
      this.state.measurements = BodyMeasurementService.calculateMeasurements(this.state.landmarks);
      console.log('[Orchestrator] Measurement summary:', 
        BodyMeasurementService.getMeasurementSummary(this.state.measurements));
      console.timeEnd('[Orchestrator] Step 4: Calculate measurements');

      // Step 6: Validate measurements
      const measurementValidation = BodyMeasurementService.validateMeasurements(this.state.measurements);
      if (!measurementValidation.valid) {
        console.warn('[Orchestrator] Measurement validation issues:', measurementValidation.issues);
      }

      // Step 7: Segment body (optional, mostly for visualization)
      if (options.segmentBody !== false) {
        console.time('[Orchestrator] Step 5: Segment body');
        this.state.segmentation = await BodySegmentationService.segmentBody(
          bodyImageElement,
          this.state.landmarks
        );
        console.timeEnd('[Orchestrator] Step 5: Segment body');
      }

      // Step 8: Detect garment anchors
      console.time('[Orchestrator] Step 6: Detect garment anchors');
      this.state.garmentAnchors = await GarmentAnchorMapper.detectAnchorsFromImage(garmentImageElement);
      console.log('[Orchestrator] Garment summary:', 
        GarmentAnchorMapper.getAnchorSummary(this.state.garmentAnchors));
      console.timeEnd('[Orchestrator] Step 6: Detect garment anchors');

      // Step 9: Calculate garment fitting
      console.time('[Orchestrator] Step 7: Calculate fitting');
      const manualAdjustment = options.manualAdjustment || null;
      this.state.fitting = GarmentFittingEngine.calculateFitting(
        this.state.measurements,
        this.state.garmentAnchors,
        garmentImageElement,
        manualAdjustment
      );
      console.log('[Orchestrator] Fitting summary:', 
        GarmentFittingEngine.getFittingSummary(this.state.fitting));
      console.timeEnd('[Orchestrator] Step 7: Calculate fitting');

      // Step 10: Validate fitting
      const fittingValidation = GarmentFittingEngine.validateFitting(this.state.fitting);
      if (!fittingValidation.valid) {
        console.warn('[Orchestrator] Fitting validation issues:', fittingValidation.issues);
      }

      // Step 11: Render result
      console.time('[Orchestrator] Step 8: Render');
      const renderOptions = {
        showLandmarks: options.showLandmarks !== false,
        showMeasurements: options.showMeasurements !== false,
        showFitting: options.showFitting !== false,
        blendMode: options.blendMode || 'normal',
        garmentOpacity: options.garmentOpacity !== undefined ? options.garmentOpacity : 1.0,
        landmarkColor: options.landmarkColor || 'rgba(0, 255, 0, 0.8)',
        skeletonColor: options.skeletonColor || 'rgba(0, 255, 0, 0.5)'
      };

      RenderService.renderFullScene(
        canvas,
        bodyImageElement,
        this.state.landmarks,
        this.state.measurements,
        garmentImageElement,
        this.state.fitting,
        renderOptions
      );
      console.timeEnd('[Orchestrator] Step 8: Render');

      // Create result object
      this.state.result = new TryOnResult(
        this.state.bodyImage,
        this.state.garmentImage,
        this.state.landmarks,
        this.state.measurements,
        this.state.fitting,
        canvas.toDataURL('image/png'),
        GarmentFittingEngine.calculateFittingConfidence(this.state.measurements, this.state.garmentAnchors)
      );

      console.timeEnd('[Orchestrator] Total time');
      console.log('[Orchestrator] ✓ Try-on complete');

      return this.state.result;
    } catch (error) {
      console.error('[Orchestrator] Pipeline failed:', error);
      throw error;
    }
  }

  /**
   * Apply manual adjustments and re-render
   */
  async adjustAndRender(canvas, adjustment, options = {}) {
    if (!this.state.fitting) {
      throw new Error('No fitting data available. Run try-on first.');
    }

    console.log('[Orchestrator] Applying adjustments:', adjustment);

    try {
      // Calculate adjusted fitting
      this.state.fitting = GarmentFittingEngine.adjustFitting(this.state.fitting, adjustment);

      // Re-render
      const renderOptions = {
        showLandmarks: options.showLandmarks !== false,
        showMeasurements: options.showMeasurements !== false,
        showFitting: options.showFitting !== false,
        blendMode: options.blendMode || 'normal',
        garmentOpacity: options.garmentOpacity !== undefined ? options.garmentOpacity : 1.0
      };

      RenderService.renderFullScene(
        canvas,
        this.state.bodyImage,
        this.state.landmarks,
        this.state.measurements,
        this.state.garmentImage,
        this.state.fitting,
        renderOptions
      );

      console.log('[Orchestrator] ✓ Adjustment applied');
    } catch (error) {
      console.error('[Orchestrator] Adjustment failed:', error);
      throw error;
    }
  }

  /**
   * Export result
   */
  exportResult(fileName = 'tryon.png') {
    if (!this.state.result) {
      throw new Error('No result to export. Run try-on first.');
    }

    // Create canvas for export
    const canvas = document.createElement('canvas');
    canvas.width = this.state.bodyImage.width;
    canvas.height = this.state.bodyImage.height;

    RenderService.renderFullScene(
      canvas,
      this.state.bodyImage,
      this.state.landmarks,
      this.state.measurements,
      this.state.garmentImage,
      this.state.fitting,
      {
        showLandmarks: false,
        showMeasurements: false,
        showFitting: false,
        blendMode: 'normal',
        garmentOpacity: 1.0
      }
    );

    RenderService.exportCanvasToImage(canvas, fileName);
    console.log('[Orchestrator] Exported:', fileName);
  }

  /**
   * Get complete engine state
   */
  getState() {
    return {
      isReady: this.isReady,
      hasBodyImage: !!this.state.bodyImage,
      hasGarmentImage: !!this.state.garmentImage,
      hasKeypoints: !!this.state.keypoints,
      hasLandmarks: !!this.state.landmarks,
      hasMeasurements: !!this.state.measurements,
      hasSegmentation: !!this.state.segmentation,
      hasGarmentAnchors: !!this.state.garmentAnchors,
      hasFitting: !!this.state.fitting,
      hasResult: !!this.state.result
    };
  }

  /**
   * Get diagnostic summary
   */
  getDiagnosticSummary() {
    const summary = {
      state: this.getState(),
      measurements: this.state.measurements ? 
        BodyMeasurementService.getMeasurementSummary(this.state.measurements) : null,
      fitting: this.state.fitting ? 
        GarmentFittingEngine.getFittingSummary(this.state.fitting) : null,
      garmentAnchors: this.state.garmentAnchors ? 
        GarmentAnchorMapper.getAnchorSummary(this.state.garmentAnchors) : null
    };

    return summary;
  }

  /**
   * Clear state
   */
  reset() {
    this.state = {
      bodyImage: null,
      garmentImage: null,
      keypoints: null,
      landmarks: null,
      measurements: null,
      segmentation: null,
      garmentAnchors: null,
      fitting: null,
      result: null
    };
    console.log('[Orchestrator] State cleared');
  }

  /**
   * Validate inputs
   */
  _validateInputs(bodyImageElement, garmentImageElement, canvas) {
    if (!bodyImageElement || !bodyImageElement.width || !bodyImageElement.height) {
      throw new Error('Invalid body image element');
    }

    if (!garmentImageElement || !garmentImageElement.width || !garmentImageElement.height) {
      throw new Error('Invalid garment image element');
    }

    if (!canvas || !canvas.getContext) {
      throw new Error('Invalid canvas element');
    }

    console.log('[Orchestrator] Inputs validated');
    console.log('  - Body image:', bodyImageElement.width, 'x', bodyImageElement.height);
    console.log('  - Garment image:', garmentImageElement.width, 'x', garmentImageElement.height);
    console.log('  - Canvas:', canvas.width, 'x', canvas.height);
  }
}
