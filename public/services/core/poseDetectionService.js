/**
 * Pose Detection Service (Enhanced)
 * 
 * Uses MediaPipe Pose to detect 33 body keypoints from images
 * Designed as a service layer for future upgrades (MoveNet, OpenPose, etc.)
 */

class PoseDetectionService {
  constructor() {
    this.pose = null;
    this.isReady = false;
    this.lastResult = null;
  }

  /**
   * Initialize MediaPipe Pose
   */
  async initialize() {
    try {
      console.log('[PoseDetection] Initializing...');

      // Wait for MediaPipe to load
      let attempts = 0;
      while (!window.Pose && attempts < 100) {
        await new Promise(r => setTimeout(r, 300));
        attempts++;
      }

      if (!window.Pose) {
        throw new Error('MediaPipe Pose library not loaded');
      }

      console.log('[PoseDetection] MediaPipe loaded, creating Pose instance...');

      this.pose = new window.Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
      });

      this.pose.setOptions({
        modelComplexity: 0,
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      this.isReady = true;
      console.log('[PoseDetection] ✓ Initialized successfully');
      return true;
    } catch (error) {
      console.error('[PoseDetection] Initialization failed:', error);
      this.isReady = false;
      return false;
    }
  }

  /**
   * Detect pose from image
   * Returns 33 keypoints and calculates confidence
   */
  async detectFromImage(image) {
    if (!this.isReady || !this.pose) {
      throw new Error('Pose detection not initialized');
    }

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Pose detection timeout (30s)'));
      }, 30000);

      try {
        this.pose.onResults((results) => {
          clearTimeout(timeout);

          if (!results.poseLandmarks || results.poseLandmarks.length === 0) {
            resolve({
              success: false,
              keypoints: [],
              confidence: 0
            });
            return;
          }

          // Convert to Keypoint objects
          const keypoints = results.poseLandmarks.map((lm, idx) => 
            new Keypoint(
              idx,
              lm.x * image.width,
              lm.y * image.height,
              lm.z * image.width,
              lm.visibility || 0.8
            )
          );

          const confidence = this.calculateConfidence(keypoints);

          this.lastResult = {
            success: true,
            keypoints: keypoints,
            confidence: confidence,
            timestamp: Date.now()
          };

          console.log('[PoseDetection] ✓ Detected', keypoints.length, 'keypoints');
          resolve(this.lastResult);
        });

        // Create canvas and send to pose detection
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);

        console.log('[PoseDetection] Processing image:', image.width, 'x', image.height);
        this.pose.send({ image: canvas });
      } catch (error) {
        clearTimeout(timeout);
        reject(error);
      }
    });
  }

  /**
   * Calculate overall pose confidence
   * Average of critical keypoints (shoulders, hips)
   */
  calculateConfidence(keypoints) {
    const criticalIndices = [11, 12, 23, 24]; // shoulders and hips
    let sum = 0;
    let count = 0;

    for (const idx of criticalIndices) {
      if (keypoints[idx]) {
        sum += keypoints[idx].confidence;
        count++;
      }
    }

    return count > 0 ? sum / count : 0;
  }

  /**
   * Get specific keypoint by index
   */
  getKeypoint(index) {
    if (this.lastResult && this.lastResult.keypoints[index]) {
      return this.lastResult.keypoints[index];
    }
    return null;
  }

  /**
   * Get all keypoints
   */
  getKeypoints() {
    return this.lastResult ? this.lastResult.keypoints : [];
  }
}
