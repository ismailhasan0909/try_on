/**
 * Pose Detection Service
 * 
 * Uses MediaPipe Pose for human body landmark detection.
 * Detects 33 body keypoints in real-time.
 * 
 * Keypoint Indices:
 * 11: LEFT_SHOULDER
 * 12: RIGHT_SHOULDER
 * 13: LEFT_ELBOW
 * 14: RIGHT_ELBOW
 * 23: LEFT_HIP
 * 24: RIGHT_HIP
 * 25: LEFT_KNEE
 * 26: RIGHT_KNEE
 */

class PoseDetectionService {
  constructor() {
    this.pose = null;
    this.camera = null;
    this.isReady = false;
    this.keypoints = [];
    this.lastResult = null;
  }

  /**
   * Initialize MediaPipe Pose
   * Must be called before detection
   */
  async initialize() {
    try {
      console.log('Starting MediaPipe Pose initialization...');
      
      // Wait for MediaPipe to be available (increased retries and timeout)
      let retries = 0;
      const maxRetries = 50; // 50 * 500ms = 25 seconds max wait
      
      while (!window.Pose && retries < maxRetries) {
        console.log(`Waiting for MediaPipe Pose library... (${retries + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 500));
        retries++;
      }

      if (!window.Pose) {
        console.error('MediaPipe library not found after', maxRetries * 500, 'ms');
        throw new Error('MediaPipe Pose library not available after maximum wait time');
      }

      console.log('✓ MediaPipe library detected, creating Pose instance...');
      
      const pose = new window.Pose({
        locateFile: (file) => {
          const url = `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
          console.log('Loading MediaPipe file:', url);
          return url;
        }
      });

      console.log('✓ Pose instance created, setting options...');

      pose.setOptions({
        modelComplexity: 0, // 0 = Lite (faster), 1 = Full
        smoothLandmarks: true,
        enableSegmentation: false,
        smoothSegmentation: false,
        minDetectionConfidence: 0.4,
        minTrackingConfidence: 0.4
      });

      this.pose = pose;
      this.isReady = true;
      console.log('✓ MediaPipe Pose initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize MediaPipe Pose:', error.message);
      this.isReady = false;
      return false;
    }
  }

  /**
   * Detect poses from image
   * @param {HTMLImageElement} image - Input image
   * @returns {Promise<Object>} Detection results
   */
  async detectFromImage(image) {
    if (!this.isReady || !this.pose) {
      throw new Error('Pose detection not initialized. Call initialize() first.');
    }

    try {
      console.log('Starting pose detection on image:', image.width, 'x', image.height);

      // Create canvas to draw image
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);

      // Use Promise wrapper for pose detection
      const results = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Pose detection timeout'));
        }, 30000);

        try {
          // Set up the results callback
          this.pose.onResults((detectionResults) => {
            clearTimeout(timeout);
            console.log('Pose detection results:', detectionResults);
            resolve(detectionResults);
          });

          // Send canvas to pose detection
          console.log('Sending canvas to MediaPipe Pose...');
          this.pose.send({ image: canvas });
        } catch (error) {
          clearTimeout(timeout);
          reject(error);
        }
      });

      if (!results || !results.poseLandmarks || results.poseLandmarks.length === 0) {
        return {
          success: false,
          poses: [],
          keypoints: [],
          isValid: false,
          message: 'No pose detected in image'
        };
      }

      // Process landmarks
      const keypoints = this.processLandmarks(results.poseLandmarks, image.width, image.height);
      
      this.lastResult = {
        success: true,
        poses: results.poseLandmarks,
        keypoints,
        isValid: true,
        confidence: this.calculateConfidence(results.poseLandmarks),
        timestamp: Date.now()
      };

      return this.lastResult;
    } catch (error) {
      console.error('Pose detection error:', error);
      return {
        success: false,
        poses: [],
        keypoints: [],
        isValid: false,
        message: error.message
      };
    }
  }

  /**
   * Process landmarks into named keypoints
   * @param {Array} landmarks - MediaPipe landmarks
   * @param {number} imageWidth - Image width
   * @param {number} imageHeight - Image height
   * @returns {Array} Named keypoints
   */
  processLandmarks(landmarks, imageWidth, imageHeight) {
    const keypointMap = {
      // Body joints
      11: 'left_shoulder',
      12: 'right_shoulder',
      13: 'left_elbow',
      14: 'right_elbow',
      15: 'left_wrist',
      16: 'right_wrist',
      23: 'left_hip',
      24: 'right_hip',
      25: 'left_knee',
      26: 'right_knee',
      27: 'left_ankle',
      28: 'right_ankle',

      // Head
      0: 'nose',
      1: 'left_eye_inner',
      2: 'left_eye',
      3: 'left_eye_outer',
      4: 'right_eye_inner',
      5: 'right_eye',
      6: 'right_eye_outer',
      7: 'left_ear',
      8: 'right_ear',

      // Torso
      9: 'left_mouth',
      10: 'right_mouth'
    };

    const keypoints = [];

    for (const [index, name] of Object.entries(keypointMap)) {
      if (landmarks[index]) {
        const landmark = landmarks[index];
        keypoints.push({
          index: parseInt(index),
          name,
          x: landmark.x * imageWidth,
          y: landmark.y * imageHeight,
          z: landmark.z * imageWidth, // Depth
          confidence: landmark.visibility || landmark.presence || 0.9
        });
      }
    }

    return keypoints;
  }

  /**
   * Calculate overall pose confidence
   * @param {Array} landmarks - MediaPipe landmarks
   * @returns {number} Confidence 0-1
   */
  calculateConfidence(landmarks) {
    const criticalLandmarks = [11, 12, 23, 24]; // Shoulders and hips
    let totalConfidence = 0;
    let count = 0;

    criticalLandmarks.forEach(index => {
      if (landmarks[index]) {
        totalConfidence += landmarks[index].visibility || 0.9;
        count++;
      }
    });

    return count > 0 ? totalConfidence / count : 0;
  }

  /**
   * Get specific keypoint by name
   * @param {string} name - Keypoint name
   * @returns {Object|null} Keypoint or null
   */
  getKeypoint(name) {
    if (!this.lastResult) return null;
    return this.lastResult.keypoints.find(k => k.name === name) || null;
  }

  /**
   * Get keypoints by body part
   * @param {string} part - 'shoulders', 'hips', 'arms', 'legs'
   * @returns {Array} Relevant keypoints
   */
  getKeypointsByPart(part) {
    if (!this.lastResult) return [];

    const partMap = {
      shoulders: ['left_shoulder', 'right_shoulder'],
      hips: ['left_hip', 'right_hip'],
      arms: ['left_elbow', 'right_elbow', 'left_wrist', 'right_wrist'],
      legs: ['left_knee', 'right_knee', 'left_ankle', 'right_ankle'],
      torso: ['left_shoulder', 'right_shoulder', 'left_hip', 'right_hip']
    };

    const part_names = partMap[part] || [];
    return this.lastResult.keypoints.filter(k => part_names.includes(k.name));
  }

  /**
   * Estimate neck position from shoulders
   * @returns {Object|null} Neck position
   */
  estimateNeck() {
    const leftShoulder = this.getKeypoint('left_shoulder');
    const rightShoulder = this.getKeypoint('right_shoulder');

    if (!leftShoulder || !rightShoulder) return null;

    // Neck is slightly above and between shoulders
    return {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2 - 50,
      confidence: Math.min(leftShoulder.confidence, rightShoulder.confidence)
    };
  }

  /**
   * Check if pose is valid for try-on
   * Requirements: shoulders and hips detected with confidence > 0.5
   * @returns {boolean}
   */
  isValidForTryOn() {
    if (!this.lastResult || !this.lastResult.isValid) return false;

    const requiredParts = ['left_shoulder', 'right_shoulder', 'left_hip', 'right_hip'];
    const hasRequiredParts = requiredParts.every(name => {
      const kp = this.getKeypoint(name);
      return kp && kp.confidence > 0.5;
    });

    return hasRequiredParts && this.lastResult.confidence > 0.5;
  }

  /**
   * Get last detection result
   * @returns {Object} Last pose detection result
   */
  getLastResult() {
    return this.lastResult;
  }

  /**
   * Clear cached results
   */
  reset() {
    this.lastResult = null;
    this.keypoints = [];
  }

  /**
   * Dispose and cleanup
   */
  dispose() {
    if (this.pose) {
      this.pose.close();
    }
    this.pose = null;
    this.isReady = false;
    this.reset();
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PoseDetectionService;
}
