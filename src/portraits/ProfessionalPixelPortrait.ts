/**
 * Fresh Game Boy Color Portrait Renderer
 * Clean pixel art style - geometric, blocky, authentic
 * Based on classic pixel art reference
 */

import type { Color } from '../rendering/types';

export interface ProfessionalPortraitFeatures {
  skinTone: Color;
  eyeColor: Color;
  age: number;
  expression: 'calm' | 'neutral' | 'intelligent' | 'mysterious';
}

/**
 * Fresh Game Boy Color Portrait Renderer
 * Clean geometric pixel art style
 */
export class ProfessionalPixelPortrait {
  // Clean pixel art palette (matching reference)
  private static readonly PALETTE = {
    // Skin tones
    skin1: { r: 216, g: 179, b: 138 },  // #d8b38a - Light
    skin2: { r: 199, g: 154, b: 114 },  // #c79a72 - Mid
    skin3: { r: 168, g: 116, b: 82 },   // #a87452 - Base
    skinShadow: { r: 107, g: 70, b: 53 }, // #6b4635 - Dark
    highlight: { r: 241, g: 211, b: 174 }, // #f1d3ae - Highlight
    
    // Eyes
    eyeWhite: { r: 223, g: 231, b: 242 },  // #dfe7f2
    eyeDark: { r: 27, g: 31, b: 42 },      // #1b1f2a
    
    // Background
    bg: { r: 43, g: 47, b: 58 },           // #2b2f3a
    
    // Clothing
    shirt: { r: 27, g: 31, b: 42 }         // #1b1f2a
  };

  /**
   * Render clean pixel art portrait
   */
  static render(
    ctx: CanvasRenderingContext2D,
    size: number,
    features: ProfessionalPortraitFeatures
  ): void {
    const centerX = size / 2;
    const centerY = size / 2;
    
    // Dark background
    ctx.fillStyle = `rgb(${this.PALETTE.bg.r}, ${this.PALETTE.bg.g}, ${this.PALETTE.bg.b})`;
    ctx.fillRect(0, 0, size, size);
    
    // Portrait dimensions
    const headTop = centerY - size * 0.35;
    const headBottom = centerY + size * 0.2;
    const headHeight = headBottom - headTop;
    const headWidth = size * 0.65;
    
    // Draw in layers (back to front)
    this.drawBody(ctx, centerX, headBottom, headWidth, size);
    this.drawHead(ctx, centerX, centerY, headWidth, headHeight);
    this.drawNeck(ctx, centerX, headBottom, headWidth * 0.4, size - headBottom);
    this.drawEyes(ctx, centerX, centerY, headWidth, headHeight);
    this.drawNose(ctx, centerX, centerY, headWidth, headHeight);
    this.drawMouth(ctx, centerX, centerY, headWidth, headHeight);
    this.drawBaldShine(ctx, centerX, centerY, headWidth, headHeight);
  }

  /**
   * Draw head - clean geometric shape
   */
  private static drawHead(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number
  ): void {
    const topY = centerY - height / 2;
    const bottomY = centerY + height / 2;
    
    // Head base (rounded rectangle)
    ctx.fillStyle = `rgb(${this.PALETTE.skin1.r}, ${this.PALETTE.skin1.g}, ${this.PALETTE.skin1.b})`;
    this.drawRoundedRect(ctx, centerX - width / 2, topY, width, height, width * 0.15);
    
    // Round the top of head
    ctx.beginPath();
    ctx.arc(centerX, topY, width * 0.48, 0, Math.PI, true);
    ctx.fill();
    
    // Left shadow side (darker)
    ctx.fillStyle = `rgb(${this.PALETTE.skin2.r}, ${this.PALETTE.skin2.g}, ${this.PALETTE.skin2.b})`;
    ctx.fillRect(centerX - width / 2, topY + height * 0.05, width * 0.2, height * 0.9);
    
    // Left darker shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - width / 2, topY + height * 0.25, width * 0.12, height * 0.6);
    
    // Left darkest shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skinShadow.r}, ${this.PALETTE.skinShadow.g}, ${this.PALETTE.skinShadow.b})`;
    ctx.fillRect(centerX - width / 2, topY + height * 0.5, width * 0.06, height * 0.35);
    
    // Right highlight side
    ctx.fillStyle = `rgb(${this.PALETTE.highlight.r}, ${this.PALETTE.highlight.g}, ${this.PALETTE.highlight.b})`;
    ctx.fillRect(centerX + width * 0.3, topY + height * 0.05, width * 0.12, height * 0.9);
    ctx.fillRect(centerX + width * 0.4, topY + height * 0.15, width * 0.06, height * 0.6);
    
    // Brow shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - width * 0.25, topY + height * 0.25, width * 0.5, height * 0.03);
    
    // Jaw shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - width * 0.35, bottomY - height * 0.1, width * 0.7, height * 0.05);
    ctx.fillStyle = `rgb(${this.PALETTE.skinShadow.r}, ${this.PALETTE.skinShadow.g}, ${this.PALETTE.skinShadow.b})`;
    ctx.fillRect(centerX - width * 0.3, bottomY - height * 0.05, width * 0.6, height * 0.03);
  }

  /**
   * Draw body/shoulders
   */
  private static drawBody(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    neckTop: number,
    headWidth: number,
    size: number
  ): void {
    const bodyTop = neckTop;
    const bodyHeight = size - bodyTop;
    const shoulderW = headWidth * 1.3;
    
    // Shirt
    ctx.fillStyle = `rgb(${this.PALETTE.shirt.r}, ${this.PALETTE.shirt.g}, ${this.PALETTE.shirt.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - shoulderW / 2, bodyTop);
    ctx.lineTo(centerX - headWidth * 0.4, bodyTop + bodyHeight * 0.25);
    ctx.lineTo(centerX + headWidth * 0.4, bodyTop + bodyHeight * 0.25);
    ctx.lineTo(centerX + shoulderW / 2, bodyTop);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Draw neck
   */
  private static drawNeck(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    topY: number,
    width: number,
    height: number
  ): void {
    const topNW = width;
    const bottomNW = width * 0.9;
    
    ctx.fillStyle = `rgb(${this.PALETTE.skin2.r}, ${this.PALETTE.skin2.g}, ${this.PALETTE.skin2.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - topNW / 2, topY);
    ctx.lineTo(centerX - bottomNW / 2, topY + height);
    ctx.lineTo(centerX + bottomNW / 2, topY + height);
    ctx.lineTo(centerX + topNW / 2, topY);
    ctx.closePath();
    ctx.fill();
    
    // Neck shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - bottomNW / 2, topY + height * 0.6, bottomNW, height * 0.3);
  }

  /**
   * Draw eyes - simple geometric
   */
  private static drawEyes(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number
  ): void {
    const eyeY = centerY;
    const eyeSpacing = headWidth * 0.14;
    const eyeW = headWidth * 0.22;
    const eyeH = headHeight * 0.12;
    
    for (const offset of [-eyeSpacing, eyeSpacing]) {
      const eyeX = centerX + offset;
      
      // Eye white (simple rectangle, slightly rounded)
      ctx.fillStyle = `rgb(${this.PALETTE.eyeWhite.r}, ${this.PALETTE.eyeWhite.g}, ${this.PALETTE.eyeWhite.b})`;
      this.drawRoundedRect(ctx, eyeX - eyeW / 2, eyeY - eyeH / 2, eyeW, eyeH, eyeW * 0.2);
      
      // Pupil (small dark rectangle)
      ctx.fillStyle = `rgb(${this.PALETTE.eyeDark.r}, ${this.PALETTE.eyeDark.g}, ${this.PALETTE.eyeDark.b})`;
      ctx.fillRect(eyeX - eyeW * 0.15, eyeY - eyeH * 0.15, eyeW * 0.3, eyeH * 0.3);
    }
  }

  /**
   * Draw nose - simple geometric
   */
  private static drawNose(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number
  ): void {
    const noseY = centerY + headHeight * 0.05;
    const noseW = headWidth * 0.18;
    const noseH = headHeight * 0.2;
    
    // Nose bridge (vertical rectangle)
    ctx.fillStyle = `rgb(${this.PALETTE.skin2.r}, ${this.PALETTE.skin2.g}, ${this.PALETTE.skin2.b})`;
    ctx.fillRect(centerX - noseW / 4, noseY, noseW / 2, noseH);
    
    // Nose tip shadow
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - noseW / 4, noseY + noseH * 0.7, noseW / 2, noseH * 0.2);
  }

  /**
   * Draw mouth - simple line
   */
  private static drawMouth(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number
  ): void {
    const mouthY = centerY + headHeight * 0.2;
    const mouthW = headWidth * 0.3;
    
    // Mouth line (dark)
    ctx.strokeStyle = `rgb(${this.PALETTE.skinShadow.r}, ${this.PALETTE.skinShadow.g}, ${this.PALETTE.skinShadow.b})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - mouthW / 2, mouthY);
    ctx.lineTo(centerX + mouthW / 2, mouthY);
    ctx.stroke();
    
    // Lower lip hint
    ctx.fillStyle = `rgb(${this.PALETTE.skin3.r}, ${this.PALETTE.skin3.g}, ${this.PALETTE.skin3.b})`;
    ctx.fillRect(centerX - mouthW * 0.35, mouthY + 1, mouthW * 0.7, headHeight * 0.03);
  }

  /**
   * Draw bald head shine
   */
  private static drawBaldShine(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number
  ): void {
    const topY = centerY - headHeight / 2;
    
    // Main shine (top-left)
    ctx.fillStyle = `rgb(${this.PALETTE.highlight.r}, ${this.PALETTE.highlight.g}, ${this.PALETTE.highlight.b})`;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(centerX - headWidth * 0.05, topY + headHeight * 0.08, headWidth * 0.3, headHeight * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }

  /**
   * Helper: Draw rounded rectangle
   */
  private static drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
  }
}
