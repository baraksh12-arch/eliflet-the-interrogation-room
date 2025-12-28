/**
 * Post-processing effects for CRT-style rendering
 * Includes scanlines, noise, chromatic aberration, and vignette
 */

import type { Color } from './types';

/**
 * Apply CRT scanlines overlay
 */
export function applyScanlines(
  imageData: ImageData,
  intensity: number = 0.15,
  lineHeight: number = 2
): void {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  for (let y = 0; y < height; y++) {
    const isScanline = (y % (lineHeight * 2)) < lineHeight;
    if (isScanline) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        data[idx] = Math.max(0, data[idx] * (1 - intensity));     // R
        data[idx + 1] = Math.max(0, data[idx + 1] * (1 - intensity)); // G
        data[idx + 2] = Math.max(0, data[idx + 2] * (1 - intensity)); // B
      }
    }
  }
}

/**
 * Apply temporal noise (seeded for consistency)
 */
export function applyNoise(
  imageData: ImageData,
  intensity: number = 0.05,
  seed: number = 0,
  frame: number = 0
): void {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const rng = seededRandom(seed + frame);

  for (let i = 0; i < data.length; i += 4) {
    const noise = (rng() - 0.5) * intensity * 255;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));       // R
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // G
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // B
  }
}

/**
 * Apply subtle chromatic aberration
 */
export function applyChromaticAberration(
  imageData: ImageData,
  offset: number = 1,
  intensity: number = 0.3
): void {
  const width = imageData.width;
  const height = imageData.height;
  const sourceData = new Uint8ClampedArray(imageData.data);
  const targetData = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      // Red channel shifted left
      const redX = Math.max(0, Math.min(width - 1, x - offset));
      const redIdx = (y * width + redX) * 4;
      
      // Blue channel shifted right
      const blueX = Math.max(0, Math.min(width - 1, x + offset));
      const blueIdx = (y * width + blueX) * 4;
      
      // Blend original with shifted channels
      targetData[idx] = sourceData[redIdx] * intensity + sourceData[idx] * (1 - intensity);     // R
      targetData[idx + 1] = sourceData[idx + 1]; // G stays same
      targetData[idx + 2] = sourceData[blueIdx] * intensity + sourceData[idx + 2] * (1 - intensity); // B
    }
  }
}

/**
 * Apply vignette effect
 */
export function applyVignette(
  imageData: ImageData,
  intensity: number = 0.4,
  radius: number = 0.7
): void {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const maxDist = Math.sqrt(centerX * centerX + centerY * centerY) * radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const vignette = Math.min(1, dist / maxDist);
      const factor = 1 - (vignette * intensity);

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, data[idx] * factor));       // R
      data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] * factor)); // G
      data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] * factor)); // B
    }
  }
}

/**
 * Seeded random number generator
 */
function seededRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

