/**
 * Color palette quantization and management
 * Provides deterministic color palettes for pixel art rendering
 */

import type { Color, Palette } from './types';

/**
 * Generate a deterministic color palette
 * Uses a seeded approach to ensure consistency
 */
export function generatePalette(size: number, seed: number = 0): Palette {
  const colors: Color[] = [];
  const rng = seededRandom(seed);

  // Base colors for interrogation room aesthetic
  const baseColors: Color[] = [
    { r: 11, g: 15, b: 13 },      // Dark background
    { r: 199, g: 249, b: 204 },   // Green terminal
    { r: 255, g: 209, b: 102 },   // Amber/yellow
    { r: 239, g: 71, b: 111 },    // Red (recorder)
    { r: 45, g: 45, b: 45 },        // Dark gray
    { r: 100, g: 100, b: 100 },   // Medium gray
    { r: 150, g: 150, b: 150 },   // Light gray
    { r: 200, g: 200, b: 200 },   // Very light gray
    { r: 30, g: 30, b: 40 },      // Dark blue-gray
    { r: 60, g: 60, b: 70 },      // Medium blue-gray
    { r: 120, g: 120, b: 130 },   // Light blue-gray
    { r: 40, g: 30, b: 20 },      // Brown
    { r: 80, g: 60, b: 40 },      // Medium brown
    { r: 120, g: 90, b: 60 },     // Light brown
    { r: 20, g: 20, b: 20 },      // Near black
    { r: 250, g: 250, b: 250 },   // Near white
  ];

  // If palette size is smaller than base colors, use subset
  if (size <= baseColors.length) {
    return {
      colors: baseColors.slice(0, size),
      size
    };
  }

  // Start with base colors
  colors.push(...baseColors);

  // Generate additional colors by interpolating and varying
  while (colors.length < size) {
    const c1 = baseColors[Math.floor(rng() * baseColors.length)];
    const c2 = baseColors[Math.floor(rng() * baseColors.length)];
    const t = rng();
    
    colors.push({
      r: Math.round(c1.r + (c2.r - c1.r) * t),
      g: Math.round(c1.g + (c2.g - c1.g) * t),
      b: Math.round(c1.b + (c2.b - c1.b) * t)
    });
  }

  return {
    colors: colors.slice(0, size),
    size
  };
}

/**
 * Quantize a color to the nearest palette color
 */
export function quantizeColor(color: Color, palette: Palette): Color {
  let minDist = Infinity;
  let closest = palette.colors[0];

  for (const paletteColor of palette.colors) {
    const dist = colorDistance(color, paletteColor);
    if (dist < minDist) {
      minDist = dist;
      closest = paletteColor;
    }
  }

  return closest;
}

/**
 * Calculate Euclidean distance between two colors
 */
function colorDistance(c1: Color, c2: Color): number {
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Seeded random number generator for deterministic results
 */
function seededRandom(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

