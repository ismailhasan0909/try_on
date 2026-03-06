/**
 * Dress Extraction Service
 * 
 * Extracts dress from background using image processing techniques:
 * - Color-based segmentation
 * - Edge detection
 * - Background removal
 * - Dress boundary extraction
 */

class DressExtractionService {
  constructor() {
    this.canvas = null;
    this.ctx = null;
  }

  /**
   * Initialize with canvas for processing
   */
  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
  }

  /**
   * Extract dress from image
   * Removes background and isolates dress
   */
  extractDress(dressImage) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = dressImage.width;
      canvas.height = dressImage.height;
      const ctx = canvas.getContext('2d');

      // Draw original image
      ctx.drawImage(dressImage, 0, 0);

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Detect non-white/non-light background pixels
      // This is the dress area
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Calculate brightness
        const brightness = (r + g + b) / 3;
        const isLight = brightness > 200;

        // If it's very light (likely background), make it transparent
        if (isLight && a > 200) {
          data[i + 3] = 0; // Set alpha to 0
        }
      }

      ctx.putImageData(imageData, 0, 0);
      return canvas;
    } catch (error) {
      console.error('Error extracting dress:', error);
      return dressImage;
    }
  }

  /**
   * Remove white/light background from dress
   */
  removeWhiteBackground(dressImage) {
    const canvas = document.createElement('canvas');
    canvas.width = dressImage.width;
    canvas.height = dressImage.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(dressImage, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Threshold for white/light color (you can adjust)
    const whiteBrightness = 240;
    const tolerance = 20;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Check if pixel is close to white
      if (r > whiteBrightness - tolerance && 
          g > whiteBrightness - tolerance && 
          b > whiteBrightness - tolerance) {
        data[i + 3] = 0; // Make transparent
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  /**
   * Remove background using color range
   */
  removeBackgroundByColor(dressImage, bgColor = { r: 255, g: 255, b: 255 }, tolerance = 30) {
    const canvas = document.createElement('canvas');
    canvas.width = dressImage.width;
    canvas.height = dressImage.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(dressImage, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Check if color is within tolerance of background color
      const rDiff = Math.abs(r - bgColor.r);
      const gDiff = Math.abs(g - bgColor.g);
      const bDiff = Math.abs(b - bgColor.b);

      if (rDiff < tolerance && gDiff < tolerance && bDiff < tolerance) {
        data[i + 3] = 0; // Make transparent
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  /**
   * Get dress bounds (non-transparent area)
   */
  getDressBounds(dressImage) {
    const canvas = document.createElement('canvas');
    canvas.width = dressImage.width;
    canvas.height = dressImage.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(dressImage, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let minX = canvas.width, maxX = 0;
    let minY = canvas.height, maxY = 0;

    // Find bounds of non-transparent pixels
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha > 128) { // Not fully transparent
        const pixelIndex = i / 4;
        const x = pixelIndex % canvas.width;
        const y = Math.floor(pixelIndex / canvas.width);

        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2
    };
  }

  /**
   * Get dominant color from dress
   */
  getDominantColor(dressImage) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(dressImage.width, 100); // Sample small area
    canvas.height = Math.min(dressImage.height, 100);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(dressImage, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let r = 0, g = 0, b = 0, count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha > 128) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }
    }

    if (count === 0) return { r: 0, g: 0, b: 0 };

    return {
      r: Math.round(r / count),
      g: Math.round(g / count),
      b: Math.round(b / count)
    };
  }

  /**
   * Auto-extract dress with intelligent background removal
   */
  autoExtract(dressImage) {
    console.log('Auto-extracting dress...');
    
    // Try white background removal first (most common)
    let extracted = this.removeWhiteBackground(dressImage);
    
    // Create image from canvas to check result
    const testImg = new Image();
    testImg.src = extracted.toDataURL();
    
    return extracted;
  }

  /**
   * Create image from canvas
   */
  canvasToImage(canvas) {
    const img = new Image();
    img.src = canvas.toDataURL('image/png');
    return img;
  }
}
