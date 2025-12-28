/**
 * Game Boy Advance Color Palette System
 * GBA uses 15-bit color (RGB555) with limited palettes per sprite
 * This module provides GBA-style color quantization and palette management
 */

import type { Color } from '../rendering/types';

/**
 * Convert RGB888 to RGB555 (GBA format)
 */
export function rgb888To555(color: Color): number {
  const r5 = Math.floor(color.r / 8);
  const g5 = Math.floor(color.g / 8);
  const b5 = Math.floor(color.b / 8);
  return (b5 << 10) | (g5 << 5) | r5;
}

/**
 * Convert RGB555 to RGB888
 */
export function rgb555To888(rgb555: number): Color {
  const r5 = rgb555 & 0x1F;
  const g5 = (rgb555 >> 5) & 0x1F;
  const b5 = (rgb555 >> 10) & 0x1F;
  return {
    r: Math.floor((r5 * 255) / 31),
    g: Math.floor((g5 * 255) / 31),
    b: Math.floor((b5 * 255) / 31)
  };
}

/**
 * Generate GBA-style 16-color palette from base colors
 * GBA sprites typically use 16-color palettes
 */
export function generateGBAPalette(baseColors: Color[]): Color[] {
  const palette: Color[] = [];
  
  // Start with base colors, quantized to RGB555
  for (const color of baseColors) {
    const rgb555 = rgb888To555(color);
    palette.push(rgb555To888(rgb555));
  }
  
  // Fill remaining slots with interpolated colors
  while (palette.length < 16) {
    const c1 = baseColors[Math.floor(Math.random() * baseColors.length)];
    const c2 = baseColors[Math.floor(Math.random() * baseColors.length)];
    const t = Math.random();
    
    const blended: Color = {
      r: Math.round(c1.r + (c2.r - c1.r) * t),
      g: Math.round(c1.g + (c2.g - c1.g) * t),
      b: Math.round(c1.b + (c2.b - c1.b) * t)
    };
    
    const rgb555 = rgb888To555(blended);
    palette.push(rgb555To888(rgb555));
  }
  
  return palette.slice(0, 16);
}

/**
 * Quantize color to nearest palette color (GBA-style)
 */
export function quantizeToGBAPalette(color: Color, palette: Color[]): Color {
  let minDist = Infinity;
  let closest = palette[0];
  
  for (const paletteColor of palette) {
    // Use perceptual distance (weighted RGB)
    const dr = (color.r - paletteColor.r) * 0.3;
    const dg = (color.g - paletteColor.g) * 0.59;
    const db = (color.b - paletteColor.b) * 0.11;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    
    if (dist < minDist) {
      minDist = dist;
      closest = paletteColor;
    }
  }
  
  return closest;
}

/**
 * Apply stress-based color shift (pale when scared, flushed when angry)
 */
export function applyStressColorShift(baseColor: Color, stressLevel: number, fearLevel: number): Color {
  let shifted = { ...baseColor };
  
  // High fear = pale (reduce saturation, slight blue tint)
  if (fearLevel > 60) {
    const desaturate = (fearLevel - 60) / 40; // 0-1
    const gray = (shifted.r + shifted.g + shifted.b) / 3;
    shifted.r = Math.round(shifted.r * (1 - desaturate * 0.4) + gray * desaturate * 0.4);
    shifted.g = Math.round(shifted.g * (1 - desaturate * 0.4) + gray * desaturate * 0.4);
    shifted.b = Math.round(shifted.b * (1 - desaturate * 0.3) + gray * desaturate * 0.3);
    // Slight blue tint
    shifted.b = Math.min(255, shifted.b + Math.floor(desaturate * 10));
  }
  
  // High stress = flushed (red tint)
  if (stressLevel > 50 && fearLevel < 70) {
    const flush = (stressLevel - 50) / 50; // 0-1
    shifted.r = Math.min(255, shifted.r + Math.floor(flush * 20));
    shifted.g = Math.min(255, shifted.g + Math.floor(flush * 5));
  }
  
  // Extreme stress = very pale (shock)
  if (stressLevel > 80 && fearLevel > 70) {
    const shock = ((stressLevel + fearLevel) / 2 - 75) / 25; // 0-1
    const gray = (shifted.r + shifted.g + shifted.b) / 3;
    shifted.r = Math.round(shifted.r * (1 - shock * 0.5) + gray * shock * 0.5);
    shifted.g = Math.round(shifted.g * (1 - shock * 0.5) + gray * shock * 0.5);
    shifted.b = Math.round(shifted.b * (1 - shock * 0.4) + gray * shock * 0.4);
  }
  
  return shifted;
}

