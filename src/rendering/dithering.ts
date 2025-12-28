/**
 * Ordered dithering using Bayer matrix
 * Provides smooth gradients in limited color palettes
 */

/**
 * 4x4 Bayer matrix for ordered dithering
 */
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

/**
 * Apply ordered dithering to a color value
 * @param value Original color component (0-255)
 * @param x X coordinate in image
 * @param y Y coordinate in image
 * @param threshold Threshold value (0-15)
 * @returns Dithered color component
 */
export function ditherValue(value: number, x: number, y: number, threshold: number = 8): number {
  const bayerValue = BAYER_4X4[y % 4][x % 4];
  const ditherThreshold = (bayerValue / 16) * threshold;
  
  if (value % (256 / threshold) < ditherThreshold) {
    return Math.floor(value / (256 / threshold)) * (256 / threshold);
  } else {
    return Math.ceil(value / (256 / threshold)) * (256 / threshold);
  }
}

/**
 * Apply dithering to an RGB color
 */
export function ditherColor(
  r: number,
  g: number,
  b: number,
  x: number,
  y: number,
  threshold: number = 8
): { r: number; g: number; b: number } {
  return {
    r: Math.max(0, Math.min(255, ditherValue(r, x, y, threshold))),
    g: Math.max(0, Math.min(255, ditherValue(g, x, y, threshold))),
    b: Math.max(0, Math.min(255, ditherValue(b, x, y, threshold)))
  };
}

