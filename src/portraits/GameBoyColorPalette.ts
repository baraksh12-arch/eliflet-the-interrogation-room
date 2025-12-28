/**
 * Game Boy Color Palette System
 * 4-color green palette matching Game Boy Color aesthetic
 */

import type { Color } from '../rendering/types';

// Game Boy Color 4-color palette
export const GBC_PALETTE = [
  { r: 155, g: 188, b: 15 },   // Light green
  { r: 139, g: 172, b: 15 },   // Medium green
  { r: 48, g: 98, b: 48 },     // Dark green
  { r: 15, g: 56, b: 15 }      // Darkest green
];

// 4x4 Bayer matrix for ordered dithering
export const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

/**
 * Convert RGB to grayscale luminance
 */
export function rgbToLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Map luminance to Game Boy Color palette
 */
export function mapToGBPalette(
  luminance: number,
  x: number,
  y: number,
  dither: boolean = true,
  contrast: number = 1.0,
  brightness: number = 0.0
): Color {
  // Apply contrast and brightness
  let adjusted = (luminance / 255) * contrast + brightness;
  adjusted = Math.max(0, Math.min(1, adjusted));

  // Apply dithering if enabled
  if (dither) {
    const bayerValue = BAYER_4X4[y % 4][x % 4];
    const ditherThreshold = bayerValue / 16;
    adjusted += (ditherThreshold - 0.5) * 0.1;
    adjusted = Math.max(0, Math.min(1, adjusted));
  }

  // Map to 4-color palette
  if (adjusted < 0.25) return GBC_PALETTE[3];      // Darkest
  if (adjusted < 0.5) return GBC_PALETTE[2];       // Dark
  if (adjusted < 0.75) return GBC_PALETTE[1];      // Medium
  return GBC_PALETTE[0];                           // Light
}

/**
 * Apply Game Boy Color palette to image data
 */
export function applyGBPaletteToImageData(
  imageData: ImageData,
  dither: boolean = true,
  contrast: number = 1.0,
  brightness: number = 0.0
): void {
  const data = imageData.data;
  const width = imageData.width;
  const height = imageData.height;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Convert to grayscale luminance
      const luminance = rgbToLuminance(r, g, b);

      // Map to Game Boy Color palette
      const gbColor = mapToGBPalette(luminance, x, y, dither, contrast, brightness);

      // Set output pixel
      data[idx] = gbColor.r;
      data[idx + 1] = gbColor.g;
      data[idx + 2] = gbColor.b;
      // Alpha stays the same
    }
  }
}

