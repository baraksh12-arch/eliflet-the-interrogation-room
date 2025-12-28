/**
 * Realistic Human Head Renderer
 * Based on actual human anatomy and facial proportions
 * Elite GBA-level pixel art with maximum realism
 */

import type { Color } from '../rendering/types';

export interface RealisticHeadFeatures {
  skinTone: Color;
  eyeColor: Color;
  hairColor: Color;
  age: number;
  gender: 'male' | 'female' | 'neutral';
  hairStyle?: 'short' | 'medium' | 'long' | 'bald' | 'receding'; // Optional hair style
}

export class RealisticHeadRenderer {
  /**
   * Draw realistic human head with proper anatomy
   * Game Boy Color style: Limited palette, clear shading zones, precise features
   */
  static drawRealisticHead(
    ctx: CanvasRenderingContext2D,
    size: number,
    features: RealisticHeadFeatures,
    expression: string = 'neutral',
    stressLevel: number = 0,
    fearLevel: number = 0,
    blinkPhase: number = 1,
    eyeOffsetX: number = 0,
    eyeOffsetY: number = 0
  ): void {
    const centerX = size / 2;
    const centerY = size / 2;
    
    // Game Boy Color close-up portrait proportions:
    // - Head fills most of canvas for close-up effect
    // - Eyes at 1/2 of head height (standard)
    // - Nose at 1/3 from top
    // - Mouth at 2/3 from top
    
    // Professional portrait proportions - clear and recognizable
    // Head takes up most of canvas for close-up portrait
    const headTop = centerY - size * 0.42;
    const headBottom = centerY + size * 0.32;
    const headHeight = headBottom - headTop;
    const headWidth = size * 0.72; // Wide enough to be clearly visible
    
    // Generate GBC-style limited color palette (4-5 skin tones)
    const skinPalette = this.generateGBCSkinPalette(features.skinTone);
    
    // Clear background - use neutral background for contrast
    ctx.fillStyle = '#2a2a2a'; // Dark background for contrast
    ctx.fillRect(0, 0, size, size);
    
    // Draw realistic body/shoulders first (behind head)
    this.drawGBCBody(ctx, centerX, headBottom, headWidth, size, skinPalette);
    
    // Draw head shape with GBC-style shading zones
    this.drawGBCHeadShape(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    
    // Draw neck with detailed shading
    this.drawGBCNeck(ctx, centerX, headBottom, headWidth * 0.42, size - headBottom, skinPalette);
    
    // Draw facial structure with clear shading zones
    this.drawGBCFacialStructure(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    
    // Draw ears with proper shading
    this.drawGBCEars(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    
    // Draw eyes with GBC-style clarity
    this.drawGBCEyes(ctx, centerX, centerY, headWidth, headHeight, features, expression, stressLevel, fearLevel, blinkPhase, eyeOffsetX, eyeOffsetY);
    
    // Draw eyebrows
    this.drawGBCEyebrows(ctx, centerX, centerY, headWidth, headHeight, features);
    
    // Draw nose with clear 3D shading
    this.drawGBCNose(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    
    // Draw mouth with clear definition
    this.drawGBCMouth(ctx, centerX, centerY, headWidth, headHeight, features, expression, stressLevel);
    
    // Draw hair or bald head shine
    if (features.hairStyle !== 'bald') {
      this.drawGBCHair(ctx, centerX, centerY, headWidth, headHeight, features);
    } else {
      this.drawGBCBaldShine(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    }
    
    // Draw face border/outline for definition (STRONG and CLEAR)
    this.drawFaceBorder(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
    
    // Apply simplified shadows (less is more for clarity)
    this.applySimplifiedShadows(ctx, centerX, centerY, headWidth, headHeight, skinPalette);
  }
  
  /**
   * Generate Game Boy Color style limited skin palette (4-5 tones)
   */
  private static generateGBCSkinPalette(baseTone: Color): {
    base: Color;
    highlight: Color;
    shadow: Color;
    darkShadow: Color;
    darkest: Color;
  } {
    return {
      base: baseTone,
      highlight: this.lighten(baseTone, 0.3), // Bright highlight
      shadow: this.darken(baseTone, 0.25), // Medium shadow
      darkShadow: this.darken(baseTone, 0.45), // Dark shadow
      darkest: this.darken(baseTone, 0.65) // Darkest for deep shadows
    };
  }
  
  /**
   * Draw realistic head shape (egg-like, anatomical)
   * Upgraded: Less circular, more realistic oval/egg shape with proper proportions
   */
  private static drawHeadShape(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    skinTone: Color
  ): void {
    // Realistic human head proportions:
    // - Forehead is widest (but not too wide)
    // - Temples narrow slightly
    // - Cheekbones are prominent
    // - Jaw narrows to chin
    // - More elongated oval shape, less circular
    
    const topWidth = width * 0.92; // Slightly narrower at top for realism
    const templeWidth = width * 0.88; // Temples narrow
    const cheekWidth = width * 0.94; // Cheekbones slightly wider
    const jawWidth = width * 0.75; // Jaw narrower
    const chinWidth = width * 0.55; // Chin is narrowest
    
    ctx.fillStyle = `rgb(${skinTone.r}, ${skinTone.g}, ${skinTone.b})`;
    
    // Draw head using bezier curves for realistic anatomical shape
    ctx.beginPath();
    const topY = centerY - height / 2;
    const bottomY = centerY + height / 2;
    const templeY = centerY - height * 0.25; // Temples at upper quarter
    const cheekY = centerY + height * 0.15; // Cheekbones at lower third
    const jawY = centerY + height * 0.35; // Jawline
    
    // Start at top-left (forehead)
    ctx.moveTo(centerX - topWidth / 2, topY);
    
    // Curve down to left temple (slight narrowing)
    ctx.quadraticCurveTo(
      centerX - topWidth / 2, topY + height * 0.08,
      centerX - templeWidth / 2, templeY
    );
    
    // Curve to cheekbone (slight widening)
    ctx.quadraticCurveTo(
      centerX - templeWidth / 2, centerY - height * 0.05,
      centerX - cheekWidth / 2, cheekY
    );
    
    // Curve to jaw (narrowing)
    ctx.quadraticCurveTo(
      centerX - cheekWidth / 2, centerY + height * 0.25,
      centerX - jawWidth / 2, jawY
    );
    
    // Curve to chin (narrowing further)
    ctx.quadraticCurveTo(
      centerX - jawWidth / 2, bottomY - height * 0.08,
      centerX - chinWidth / 2, bottomY
    );
    
    // Chin point
    ctx.quadraticCurveTo(
      centerX, bottomY + height * 0.03,
      centerX + chinWidth / 2, bottomY
    );
    
    // Mirror right side
    ctx.quadraticCurveTo(
      centerX + jawWidth / 2, bottomY - height * 0.08,
      centerX + jawWidth / 2, jawY
    );
    
    ctx.quadraticCurveTo(
      centerX + cheekWidth / 2, centerY + height * 0.25,
      centerX + cheekWidth / 2, cheekY
    );
    
    ctx.quadraticCurveTo(
      centerX + templeWidth / 2, centerY - height * 0.05,
      centerX + templeWidth / 2, templeY
    );
    
    ctx.quadraticCurveTo(
      centerX + topWidth / 2, topY + height * 0.08,
      centerX + topWidth / 2, topY
    );
    
    ctx.closePath();
    ctx.fill();
    
    // Add subtle forehead highlight for 3D effect
    const highlight = this.lighten(skinTone, 0.15);
    ctx.fillStyle = `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.3)`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + height * 0.12, width * 0.25, height * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic neck
   */
  private static drawNeckRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    topY: number,
    width: number,
    height: number,
    skinTone: Color
  ): void {
    // Neck is narrower than head, slightly trapezoidal
    const topNeckWidth = width;
    const bottomNeckWidth = width * 0.85;
    
    ctx.fillStyle = `rgb(${skinTone.r}, ${skinTone.g}, ${skinTone.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - topNeckWidth / 2, topY);
    ctx.lineTo(centerX - bottomNeckWidth / 2, topY + height);
    ctx.lineTo(centerX + bottomNeckWidth / 2, topY + height);
    ctx.lineTo(centerX + topNeckWidth / 2, topY);
    ctx.closePath();
    ctx.fill();
    
    // Neck shadow (under chin)
    const shadow = this.darken(skinTone, 0.2);
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.4)`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY, width * 0.6, height * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw facial structure (cheekbones, jawline)
   */
  private static drawFacialStructure(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    features: RealisticHeadFeatures
  ): void {
    const skinTone = features.skinTone;
    
    // Cheekbone highlights
    const cheekboneY = centerY + height * 0.1;
    const highlight = this.lighten(skinTone, 0.2);
    ctx.fillStyle = `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.4)`;
    
    // Left cheekbone
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, cheekboneY, width * 0.12, height * 0.15, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Right cheekbone
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, cheekboneY, width * 0.12, height * 0.15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Jawline shadow
    const shadow = this.darken(skinTone, 0.15);
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.3)`;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height * 0.4, width * 0.5, height * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic ears
   */
  private static drawEarsRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    skinTone: Color
  ): void {
    const earWidth = headWidth * 0.12;
    const earHeight = headHeight * 0.25;
    const earY = centerY - headHeight * 0.05; // Ears align with nose/eyes
    
    // Left ear
    ctx.fillStyle = `rgb(${skinTone.r}, ${skinTone.g}, ${skinTone.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - headWidth / 2 - earWidth / 2, earY, earWidth / 2, earHeight / 2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear inner shadow
    const shadow = this.darken(skinTone, 0.3);
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.5)`;
    ctx.beginPath();
    ctx.ellipse(centerX - headWidth / 2 - earWidth / 2, earY, earWidth / 3, earHeight / 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Right ear
    ctx.fillStyle = `rgb(${skinTone.r}, ${skinTone.g}, ${skinTone.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX + headWidth / 2 + earWidth / 2, earY, earWidth / 2, earHeight / 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear inner shadow
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.5)`;
    ctx.beginPath();
    ctx.ellipse(centerX + headWidth / 2 + earWidth / 2, earY, earWidth / 3, earHeight / 3, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic eyes with proper anatomy
   */
  private static drawEyesRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures,
    expression: string,
    stressLevel: number,
    fearLevel: number,
    blinkPhase: number = 1,
    eyeOffsetX: number = 0,
    eyeOffsetY: number = 0
  ): void {
    // Eyes are at 1/2 of head height (standard human proportion)
    const eyeY = centerY - headHeight * 0.05;
    const eyeSpacing = headWidth * 0.25; // Eyes are one eye-width apart
    const eyeWidth = headWidth * 0.15;
    const eyeHeight = headHeight * 0.08;
    
    // Expression modifications
    let actualEyeWidth = eyeWidth;
    let actualEyeHeight = eyeHeight;
    if (expression === 'terrified' || fearLevel > 70) {
      actualEyeWidth = eyeWidth * 1.3;
      actualEyeHeight = eyeHeight * 1.2;
    } else if (expression === 'guarded' || expression === 'cold') {
      actualEyeHeight = eyeHeight * 0.7;
    }
    
    // Apply blinking
    let eyeOpenness = blinkPhase;
    if (blinkPhase < 0.3) {
      eyeOpenness = Math.max(0.1, blinkPhase / 0.3);
    } else if (blinkPhase > 0.7) {
      eyeOpenness = Math.max(0.1, (1 - blinkPhase) / 0.3);
    }
    actualEyeHeight *= eyeOpenness;
    
    const eyeColor = features.eyeColor;
    const skinTone = features.skinTone;
    
    // Draw both eyes
    for (const offset of [-eyeSpacing, eyeSpacing]) {
      const eyeX = centerX + offset + eyeOffsetX;
      const eyeYPos = eyeY + eyeOffsetY;
      
      // Eye socket (subtle shadow)
      const socketShadow = this.darken(skinTone, 0.1);
      ctx.fillStyle = `rgba(${socketShadow.r}, ${socketShadow.g}, ${socketShadow.b}, 0.3)`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos, actualEyeWidth * 0.7, actualEyeHeight * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Eye white (sclera) - only if open enough
      if (eyeOpenness > 0.3) {
        ctx.fillStyle = 'rgb(245, 245, 250)';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeYPos, actualEyeWidth * 0.6, actualEyeHeight * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Iris (colored part)
        const irisSize = (fearLevel > 60) ? actualEyeWidth * 0.35 : actualEyeWidth * 0.3;
        ctx.fillStyle = `rgb(${eyeColor.r}, ${eyeColor.g}, ${eyeColor.b})`;
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, irisSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Iris pattern (subtle)
        const irisDark = this.darken(eyeColor, 0.2);
        ctx.fillStyle = `rgba(${irisDark.r}, ${irisDark.g}, ${irisDark.b}, 0.5)`;
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, irisSize * 0.7, 0, Math.PI * 2);
        ctx.fill();
        
        // Iris highlight (reflection)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(eyeX - irisSize * 0.2, eyeYPos - irisSize * 0.2, irisSize * 0.25, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupil (dilated when scared)
        const pupilSize = (fearLevel > 60) ? irisSize * 0.6 : irisSize * 0.5;
        ctx.fillStyle = 'rgb(15, 15, 20)';
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, pupilSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Eyelid (upper)
      const eyelidColor = this.darken(skinTone, 0.08);
      ctx.fillStyle = `rgba(${eyelidColor.r}, ${eyelidColor.g}, ${eyelidColor.b}, 0.6)`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos - actualEyeHeight * 0.3, actualEyeWidth * 0.65, actualEyeHeight * 0.2 * (1 - eyeOpenness), 0, 0, Math.PI);
      ctx.fill();
      
      // Eyelid (lower)
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos + actualEyeHeight * 0.3, actualEyeWidth * 0.65, actualEyeHeight * 0.15 * (1 - eyeOpenness), 0, 0, Math.PI, true);
      ctx.fill();
    }
    
    // Eye bags (if stressed or older)
    if (stressLevel > 50 || features.age > 40) {
      const bagColor = this.darken(skinTone, 0.25);
      ctx.fillStyle = `rgba(${bagColor.r}, ${bagColor.g}, ${bagColor.b}, 0.4)`;
      for (const offset of [-eyeSpacing, eyeSpacing]) {
        const eyeX = centerX + offset;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY + eyeHeight * 0.5, eyeWidth * 0.4, eyeHeight * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  /**
   * Draw realistic eyebrows
   */
  private static drawEyebrowsRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures
  ): void {
    const eyeY = centerY - headHeight * 0.05;
    const eyebrowY = eyeY - headHeight * 0.08;
    const eyeSpacing = headWidth * 0.25;
    const eyebrowWidth = headWidth * 0.18;
    const eyebrowHeight = 3;
    
    const eyebrowColor = this.darken(features.hairColor, 0.1);
    ctx.fillStyle = `rgb(${eyebrowColor.r}, ${eyebrowColor.g}, ${eyebrowColor.b})`;
    
    // Left eyebrow
    ctx.beginPath();
    ctx.moveTo(centerX - eyeSpacing - eyebrowWidth / 2, eyebrowY);
    ctx.quadraticCurveTo(centerX - eyeSpacing, eyebrowY - eyebrowHeight, centerX - eyeSpacing + eyebrowWidth / 2, eyebrowY);
    ctx.lineTo(centerX - eyeSpacing + eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.quadraticCurveTo(centerX - eyeSpacing, eyebrowY + eyebrowHeight, centerX - eyeSpacing - eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.closePath();
    ctx.fill();
    
    // Right eyebrow
    ctx.beginPath();
    ctx.moveTo(centerX + eyeSpacing - eyebrowWidth / 2, eyebrowY);
    ctx.quadraticCurveTo(centerX + eyeSpacing, eyebrowY - eyebrowHeight, centerX + eyeSpacing + eyebrowWidth / 2, eyebrowY);
    ctx.lineTo(centerX + eyeSpacing + eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.quadraticCurveTo(centerX + eyeSpacing, eyebrowY + eyebrowHeight, centerX + eyeSpacing - eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.closePath();
    ctx.fill();
  }
  
  /**
   * Draw realistic nose with 3D structure
   */
  private static drawNoseRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures
  ): void {
    const noseY = centerY + headHeight * 0.1;
    const noseWidth = headWidth * 0.12;
    const noseHeight = headHeight * 0.15;
    const skinTone = features.skinTone;
    
    // Nose bridge (center highlight)
    const highlight = this.lighten(skinTone, 0.2);
    ctx.fillStyle = `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.5)`;
    ctx.fillRect(centerX - 1, noseY - noseHeight * 0.3, 2, noseHeight * 1.3);
    
    // Nose sides (shadows)
    const shadow = this.darken(skinTone, 0.25);
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.4)`;
    
    // Left side
    ctx.beginPath();
    ctx.moveTo(centerX - noseWidth / 2, noseY - noseHeight * 0.3);
    ctx.lineTo(centerX - noseWidth / 2, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY - noseHeight * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Right side
    ctx.beginPath();
    ctx.moveTo(centerX + noseWidth / 2, noseY - noseHeight * 0.3);
    ctx.lineTo(centerX + noseWidth / 2, noseY + noseHeight);
    ctx.lineTo(centerX + noseWidth / 4, noseY + noseHeight);
    ctx.lineTo(centerX + noseWidth / 4, noseY - noseHeight * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Nose tip (rounded)
    ctx.fillStyle = `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.5)`;
    ctx.beginPath();
    ctx.ellipse(centerX, noseY + noseHeight * 0.7, noseWidth * 0.4, noseHeight * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Nostrils
    ctx.fillStyle = 'rgba(60, 45, 40, 0.8)';
    ctx.beginPath();
    ctx.ellipse(centerX - noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.08, noseHeight * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.08, noseHeight * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic mouth with proper lip structure
   */
  private static drawMouthRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures,
    expression: string,
    stressLevel: number
  ): void {
    const mouthY = centerY + headHeight * 0.25;
    const mouthWidth = headWidth * 0.2;
    const lipHeight = headHeight * 0.04;
    
    // Expression modifications
    let actualMouthWidth = mouthWidth;
    if (expression === 'terrified' || expression === 'stressed') {
      actualMouthWidth = mouthWidth * 1.1;
    } else if (expression === 'guarded' || expression === 'cold') {
      actualMouthWidth = mouthWidth * 0.85;
    }
    
    // Trembling when stressed
    const tremble = stressLevel > 70 ? (Math.sin(Date.now() / 50) * 0.5) : 0;
    const actualMouthX = centerX + tremble;
    
    // Upper lip
    const lipColor = { r: 140, g: 100, b: 100 };
    const upperLipColor = this.lighten(lipColor, 0.1);
    ctx.fillStyle = `rgb(${upperLipColor.r}, ${upperLipColor.g}, ${upperLipColor.b})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY);
    ctx.quadraticCurveTo(actualMouthX, mouthY - lipHeight * 0.5, actualMouthX + actualMouthWidth / 2, mouthY);
    ctx.lineTo(actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 0.3, actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.closePath();
    ctx.fill();
    
    // Lower lip (fuller, more prominent)
    const lowerLipColor = this.lighten(lipColor, 0.2);
    ctx.fillStyle = `rgb(${lowerLipColor.r}, ${lowerLipColor.g}, ${lowerLipColor.b})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 1.5, actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.lineTo(actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 1.8);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 1.2, actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 1.8);
    ctx.closePath();
    ctx.fill();
    
    // Mouth line (separation)
    const mouthLineColor = this.darken(lipColor, 0.4);
    ctx.strokeStyle = `rgb(${mouthLineColor.r}, ${mouthLineColor.g}, ${mouthLineColor.b})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 0.9, actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.stroke();
    
    // Lower lip highlight
    const highlight = this.lighten(lowerLipColor, 0.3);
    ctx.fillStyle = `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.6)`;
    ctx.beginPath();
    ctx.ellipse(actualMouthX, mouthY + lipHeight * 1.2, actualMouthWidth * 0.4, lipHeight * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic hair
   */
  private static drawHairRealistic(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures
  ): void {
    const hairColor = features.hairColor;
    const hairDark = this.darken(hairColor, 0.2);
    const hairLight = this.lighten(hairColor, 0.15);
    
    // Hair covers top and sides of head
    const hairTopY = centerY - headHeight / 2;
    const hairWidth = headWidth * 1.1;
    const hairHeight = headHeight * 0.4;
    
    // Base hair shape
    ctx.fillStyle = `rgb(${hairColor.r}, ${hairColor.g}, ${hairColor.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - hairWidth / 2, hairTopY);
    ctx.quadraticCurveTo(centerX - hairWidth / 2, hairTopY + hairHeight * 0.3, centerX - headWidth / 2, centerY - headHeight * 0.1);
    ctx.quadraticCurveTo(centerX, centerY - headHeight * 0.15, centerX + headWidth / 2, centerY - headHeight * 0.1);
    ctx.quadraticCurveTo(centerX + hairWidth / 2, hairTopY + hairHeight * 0.3, centerX + hairWidth / 2, hairTopY);
    ctx.closePath();
    ctx.fill();
    
    // Hair texture (highlights and shadows)
    ctx.fillStyle = `rgba(${hairLight.r}, ${hairLight.g}, ${hairLight.b}, 0.4)`;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * headWidth * 0.3;
      const y = hairTopY + hairHeight * 0.2 + Math.sin(angle) * headHeight * 0.15;
      ctx.fillRect(x - 1, y - 1, 2, 4);
    }
    
    // Hair shadow
    ctx.fillStyle = `rgba(${hairDark.r}, ${hairDark.g}, ${hairDark.b}, 0.3)`;
    ctx.beginPath();
    ctx.ellipse(centerX, hairTopY + hairHeight * 0.2, hairWidth * 0.4, hairHeight * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Apply realistic shading for 3D appearance
   */
  private static applyRealisticShading(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    skinTone: Color
  ): void {
    // Main light source from top-left
    const lightGradient = ctx.createRadialGradient(
      centerX - width * 0.2,
      centerY - height * 0.3,
      0,
      centerX,
      centerY,
      width * 1.5
    );
    
    const highlight = this.lighten(skinTone, 0.25);
    const shadow = this.darken(skinTone, 0.3);
    
    lightGradient.addColorStop(0, `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.4)`);
    lightGradient.addColorStop(0.5, `rgba(${skinTone.r}, ${skinTone.g}, ${skinTone.b}, 0)`);
    lightGradient.addColorStop(1, `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.5)`);
    
    ctx.fillStyle = lightGradient;
    ctx.fillRect(0, 0, width * 2, height * 2);
    
    // Rim light (subtle edge highlight)
    const rimGradient = ctx.createLinearGradient(
      centerX - width / 2, 0,
      centerX + width / 2, 0
    );
    rimGradient.addColorStop(0, `rgba(${Math.min(255, skinTone.r + 30)}, ${Math.min(255, skinTone.g + 30)}, ${Math.min(255, skinTone.b + 30)}, 0.2)`);
    rimGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    rimGradient.addColorStop(1, `rgba(${Math.min(255, skinTone.r + 30)}, ${Math.min(255, skinTone.g + 30)}, ${Math.min(255, skinTone.b + 30)}, 0.2)`);
    ctx.fillStyle = rimGradient;
    ctx.fillRect(0, 0, width * 2, height * 2);
  }
  
  /**
   * Draw subtle shine/reflection on bald head for realism
   */
  private static drawBaldHeadShine(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    skinTone: Color
  ): void {
    const topY = centerY - headHeight / 2;
    
    // Subtle highlight on top of bald head (light reflection)
    const highlight = this.lighten(skinTone, 0.25);
    ctx.fillStyle = `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.4)`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + headHeight * 0.1, headWidth * 0.35, headHeight * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Secondary smaller highlight for more realistic shine
    const brightHighlight = this.lighten(skinTone, 0.35);
    ctx.fillStyle = `rgba(${brightHighlight.r}, ${brightHighlight.g}, ${brightHighlight.b}, 0.3)`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + headHeight * 0.08, headWidth * 0.2, headHeight * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Game Boy Color style drawing methods
   * Using limited palette and clear shading zones
   */
  
  /**
   * Draw GBC-style head shape with clear shading zones
   */
  private static drawGBCHeadShape(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const topY = centerY - height / 2;
    const bottomY = centerY + height / 2;
    
    // Realistic head proportions: forehead → temples → cheekbones → jaw → chin
    const topWidth = width * 0.92;
    const templeWidth = width * 0.88;
    const cheekWidth = width * 0.94;
    const jawWidth = width * 0.75;
    const chinWidth = width * 0.55;
    
    // Base head shape
    ctx.fillStyle = `rgb(${palette.base.r}, ${palette.base.g}, ${palette.base.b})`;
    ctx.beginPath();
    const templeY = centerY - height * 0.25;
    const cheekY = centerY + height * 0.15;
    const jawY = centerY + height * 0.35;
    
    ctx.moveTo(centerX - topWidth / 2, topY);
    ctx.quadraticCurveTo(centerX - topWidth / 2, topY + height * 0.08, centerX - templeWidth / 2, templeY);
    ctx.quadraticCurveTo(centerX - templeWidth / 2, centerY - height * 0.05, centerX - cheekWidth / 2, cheekY);
    ctx.quadraticCurveTo(centerX - cheekWidth / 2, centerY + height * 0.25, centerX - jawWidth / 2, jawY);
    ctx.quadraticCurveTo(centerX - jawWidth / 2, bottomY - height * 0.08, centerX - chinWidth / 2, bottomY);
    ctx.quadraticCurveTo(centerX, bottomY + height * 0.03, centerX + chinWidth / 2, bottomY);
    ctx.quadraticCurveTo(centerX + jawWidth / 2, bottomY - height * 0.08, centerX + jawWidth / 2, jawY);
    ctx.quadraticCurveTo(centerX + cheekWidth / 2, centerY + height * 0.25, centerX + cheekWidth / 2, cheekY);
    ctx.quadraticCurveTo(centerX + templeWidth / 2, centerY - height * 0.05, centerX + templeWidth / 2, templeY);
    ctx.quadraticCurveTo(centerX + topWidth / 2, topY + height * 0.08, centerX + topWidth / 2, topY);
    ctx.closePath();
    ctx.fill();
    
    // GBC-style shading: Clear zones of light and shadow with more detail
    // Top highlight (forehead) - bright and clear
    ctx.fillStyle = `rgb(${palette.highlight.r}, ${palette.highlight.g}, ${palette.highlight.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + height * 0.15, width * 0.3, height * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Left side shadow (dramatic lighting) - multiple layers
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.28, centerY, width * 0.3, height * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Left side medium shadow (overlay)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, centerY, width * 0.35, height * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Right side medium shadow - enhanced
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.2, centerY + height * 0.1, width * 0.28, height * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Right side dark shadow (deeper)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, centerY + height * 0.15, width * 0.2, height * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Jawline shadow - enhanced
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height * 0.4, width * 0.52, height * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Additional jawline dark shadow
    ctx.fillStyle = `rgb(${palette.darkest.r}, ${palette.darkest.g}, ${palette.darkest.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height * 0.42, width * 0.4, height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
  
  /**
   * Draw GBC-style neck with shading
   */
  private static drawGBCNeck(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    topY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const topNeckWidth = width;
    const bottomNeckWidth = width * 0.85;
    
    // Base neck
    ctx.fillStyle = `rgb(${palette.base.r}, ${palette.base.g}, ${palette.base.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - topNeckWidth / 2, topY);
    ctx.lineTo(centerX - bottomNeckWidth / 2, topY + height);
    ctx.lineTo(centerX + bottomNeckWidth / 2, topY + height);
    ctx.lineTo(centerX + topNeckWidth / 2, topY);
    ctx.closePath();
    ctx.fill();
    
    // Under-chin shadow (dark, enhanced)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY, width * 0.65, height * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Under-chin darkest shadow (deep)
    ctx.fillStyle = `rgb(${palette.darkest.r}, ${palette.darkest.g}, ${palette.darkest.b})`;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX, topY, width * 0.5, height * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Left side neck shadow - enhanced
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.32, topY + height * 0.4, width * 0.22, height * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Left side neck dark shadow
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.3, topY + height * 0.45, width * 0.18, height * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Right side neck shadow
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, topY + height * 0.35, width * 0.15, height * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
  
  /**
   * Draw GBC-style facial structure with clear shading and more detail
   */
  private static drawGBCFacialStructure(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const cheekboneY = centerY + height * 0.1;
    
    // Cheekbone highlights (prominent, bright)
    ctx.fillStyle = `rgb(${palette.highlight.r}, ${palette.highlight.g}, ${palette.highlight.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, cheekboneY, width * 0.15, height * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, cheekboneY, width * 0.15, height * 0.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Cheekbone medium shadows (under highlights)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, cheekboneY + height * 0.08, width * 0.13, height * 0.12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, cheekboneY + height * 0.08, width * 0.13, height * 0.12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Cheekbone dark shadows (deeper)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, cheekboneY + height * 0.12, width * 0.1, height * 0.08, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, cheekboneY + height * 0.12, width * 0.1, height * 0.08, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Cheek hollows (under cheekbones, more defined)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.28, centerY + height * 0.18, width * 0.12, height * 0.15, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.28, centerY + height * 0.18, width * 0.12, height * 0.15, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
  
  /**
   * Draw GBC-style ears with clear shading
   */
  private static drawGBCEars(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const earWidth = headWidth * 0.12;
    const earHeight = headHeight * 0.25;
    const earY = centerY - headHeight * 0.05;
    
    // Left ear base
    ctx.fillStyle = `rgb(${palette.base.r}, ${palette.base.g}, ${palette.base.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - headWidth / 2 - earWidth / 2, earY, earWidth / 2, earHeight / 2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Left ear inner shadow (dark)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - headWidth / 2 - earWidth / 2, earY, earWidth / 3, earHeight / 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Right ear base
    ctx.fillStyle = `rgb(${palette.base.r}, ${palette.base.g}, ${palette.base.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX + headWidth / 2 + earWidth / 2, earY, earWidth / 2, earHeight / 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Right ear inner shadow
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX + headWidth / 2 + earWidth / 2, earY, earWidth / 3, earHeight / 3, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw GBC-style eyes with clear definition
   */
  private static drawGBCEyes(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures,
    expression: string,
    stressLevel: number,
    fearLevel: number,
    blinkPhase: number = 1,
    eyeOffsetX: number = 0,
    eyeOffsetY: number = 0
  ): void {
    // Make eyes VERY large and prominent - this is key for recognition
    const eyeY = centerY - headHeight * 0.02;
    const eyeSpacing = headWidth * 0.2; // Proper eye spacing
    const eyeWidth = headWidth * 0.28; // VERY large for clear visibility
    const eyeHeight = headHeight * 0.16; // VERY large for clear visibility
    
    // Expression modifications
    let actualEyeWidth = eyeWidth;
    let actualEyeHeight = eyeHeight;
    if (expression === 'terrified' || fearLevel > 70) {
      actualEyeWidth = eyeWidth * 1.3;
      actualEyeHeight = eyeHeight * 1.2;
    } else if (expression === 'guarded' || expression === 'cold') {
      actualEyeHeight = eyeHeight * 0.7;
    }
    
    // Blinking
    let eyeOpenness = blinkPhase;
    if (blinkPhase < 0.3) {
      eyeOpenness = Math.max(0.1, blinkPhase / 0.3);
    } else if (blinkPhase > 0.7) {
      eyeOpenness = Math.max(0.1, (1 - blinkPhase) / 0.3);
    }
    actualEyeHeight *= eyeOpenness;
    
    const eyeColor = features.eyeColor;
    const palette = this.generateGBCSkinPalette(features.skinTone);
    
    // Draw both eyes
    for (const offset of [-eyeSpacing, eyeSpacing]) {
      const eyeX = centerX + offset + eyeOffsetX;
      const eyeYPos = eyeY + eyeOffsetY;
      
      // Eye socket shadow (dark, clear definition)
      ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos, actualEyeWidth * 0.75, actualEyeHeight * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Eye white (only if open enough) - make more prominent
      if (eyeOpenness > 0.3) {
        ctx.fillStyle = 'rgb(250, 250, 255)'; // Brighter white
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeYPos, actualEyeWidth * 0.65, actualEyeHeight * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye white outline for definition
        ctx.strokeStyle = 'rgb(200, 200, 210)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeYPos, actualEyeWidth * 0.65, actualEyeHeight * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        // Iris (colored part, clear definition) - larger
        const irisSize = (fearLevel > 60) ? actualEyeWidth * 0.42 : actualEyeWidth * 0.36;
        ctx.fillStyle = `rgb(${eyeColor.r}, ${eyeColor.g}, ${eyeColor.b})`;
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, irisSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Iris dark ring
        const irisDark = this.darken(eyeColor, 0.3);
        ctx.fillStyle = `rgb(${irisDark.r}, ${irisDark.g}, ${irisDark.b})`;
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, irisSize * 0.75, 0, Math.PI * 2);
        ctx.fill();
        
        // Iris highlight (bright, clear)
        ctx.fillStyle = 'rgb(255, 255, 255)';
        ctx.beginPath();
        ctx.arc(eyeX - irisSize * 0.25, eyeYPos - irisSize * 0.25, irisSize * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupil (dark, clear)
        const pupilSize = (fearLevel > 60) ? irisSize * 0.6 : irisSize * 0.5;
        ctx.fillStyle = 'rgb(10, 10, 15)';
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, pupilSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Upper eyelid (with shadow)
      const eyelidShadow = this.darken(features.skinTone, 0.12);
      ctx.fillStyle = `rgb(${eyelidShadow.r}, ${eyelidShadow.g}, ${eyelidShadow.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos - actualEyeHeight * 0.3, actualEyeWidth * 0.65, actualEyeHeight * 0.2 * (1 - eyeOpenness), 0, 0, Math.PI);
      ctx.fill();
      
      // Lower eyelid
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos + actualEyeHeight * 0.3, actualEyeWidth * 0.65, actualEyeHeight * 0.15 * (1 - eyeOpenness), 0, 0, Math.PI, true);
      ctx.fill();
    }
    
    // Eye bags (if stressed or older)
    if (stressLevel > 50 || features.age > 40) {
      ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
      for (const offset of [-eyeSpacing, eyeSpacing]) {
        const eyeX = centerX + offset;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY + eyeHeight * 0.5, eyeWidth * 0.45, eyeHeight * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  
  /**
   * Draw GBC-style eyebrows
   */
  private static drawGBCEyebrows(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures
  ): void {
    // Make eyebrows more prominent and visible
    const eyeY = centerY - headHeight * 0.03;
    const eyebrowY = eyeY - headHeight * 0.1;
    const eyeSpacing = headWidth * 0.22; // Match eye spacing
    const eyebrowWidth = headWidth * 0.24; // Wider (was 0.19)
    const eyebrowHeight = 5; // Thicker (was 4)
    
    const eyebrowColor = this.darken(features.hairColor, 0.15);
    ctx.fillStyle = `rgb(${eyebrowColor.r}, ${eyebrowColor.g}, ${eyebrowColor.b})`;
    
    // Left eyebrow (thicker, more defined)
    ctx.beginPath();
    ctx.moveTo(centerX - eyeSpacing - eyebrowWidth / 2, eyebrowY);
    ctx.quadraticCurveTo(centerX - eyeSpacing, eyebrowY - eyebrowHeight, centerX - eyeSpacing + eyebrowWidth / 2, eyebrowY);
    ctx.lineTo(centerX - eyeSpacing + eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.quadraticCurveTo(centerX - eyeSpacing, eyebrowY + eyebrowHeight, centerX - eyeSpacing - eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.closePath();
    ctx.fill();
    
    // Right eyebrow
    ctx.beginPath();
    ctx.moveTo(centerX + eyeSpacing - eyebrowWidth / 2, eyebrowY);
    ctx.quadraticCurveTo(centerX + eyeSpacing, eyebrowY - eyebrowHeight, centerX + eyeSpacing + eyebrowWidth / 2, eyebrowY);
    ctx.lineTo(centerX + eyeSpacing + eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.quadraticCurveTo(centerX + eyeSpacing, eyebrowY + eyebrowHeight, centerX + eyeSpacing - eyebrowWidth / 2, eyebrowY + eyebrowHeight);
    ctx.closePath();
    ctx.fill();
  }
  
  /**
   * Draw GBC-style nose with clear 3D shading
   */
  private static drawGBCNose(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    // Make nose VERY prominent and visible
    const noseY = centerY + headHeight * 0.06;
    const noseWidth = headWidth * 0.2; // Much larger for visibility
    const noseHeight = headHeight * 0.22; // Much larger for visibility
    
    // Nose bridge highlight (center, bright, enhanced)
    ctx.fillStyle = `rgb(${palette.highlight.r}, ${palette.highlight.g}, ${palette.highlight.b})`;
    ctx.fillRect(centerX - 2, noseY - noseHeight * 0.3, 4, noseHeight * 1.3);
    
    // Nose bridge secondary highlight (very bright center line)
    const veryBright = this.lighten(palette.highlight, 0.15);
    ctx.fillStyle = `rgb(${veryBright.r}, ${veryBright.g}, ${veryBright.b})`;
    ctx.fillRect(centerX - 1, noseY - noseHeight * 0.3, 2, noseHeight * 1.3);
    
    // Left side shadow (dark, clear, enhanced)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - noseWidth / 2, noseY - noseHeight * 0.3);
    ctx.lineTo(centerX - noseWidth / 2, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY - noseHeight * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Left side darkest shadow (deep)
    ctx.fillStyle = `rgb(${palette.darkest.r}, ${palette.darkest.g}, ${palette.darkest.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(centerX - noseWidth / 2, noseY - noseHeight * 0.2);
    ctx.lineTo(centerX - noseWidth / 2, noseY + noseHeight * 0.8);
    ctx.lineTo(centerX - noseWidth / 3, noseY + noseHeight * 0.8);
    ctx.lineTo(centerX - noseWidth / 3, noseY - noseHeight * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Right side shadow (medium, enhanced)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX + noseWidth / 2, noseY - noseHeight * 0.3);
    ctx.lineTo(centerX + noseWidth / 2, noseY + noseHeight);
    ctx.lineTo(centerX + noseWidth / 4, noseY + noseHeight);
    ctx.lineTo(centerX + noseWidth / 4, noseY - noseHeight * 0.3);
    ctx.closePath();
    ctx.fill();
    
    // Right side dark shadow overlay
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(centerX + noseWidth / 2, noseY - noseHeight * 0.2);
    ctx.lineTo(centerX + noseWidth / 2, noseY + noseHeight * 0.9);
    ctx.lineTo(centerX + noseWidth / 3, noseY + noseHeight * 0.9);
    ctx.lineTo(centerX + noseWidth / 3, noseY - noseHeight * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Nose tip shadow (dark, enhanced)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, noseY + noseHeight * 0.7, noseWidth * 0.48, noseHeight * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Nose tip darkest shadow
    ctx.fillStyle = `rgb(${palette.darkest.r}, ${palette.darkest.g}, ${palette.darkest.b})`;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(centerX, noseY + noseHeight * 0.72, noseWidth * 0.35, noseHeight * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Nostrils (very dark, clear)
    ctx.fillStyle = 'rgb(50, 35, 30)';
    ctx.beginPath();
    ctx.ellipse(centerX - noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.1, noseHeight * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.1, noseHeight * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw GBC-style mouth with clear definition
   */
  private static drawGBCMouth(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures,
    expression: string,
    stressLevel: number
  ): void {
    // Make mouth VERY prominent and visible
    const mouthY = centerY + headHeight * 0.2;
    const mouthWidth = headWidth * 0.35; // VERY large for visibility
    const lipHeight = headHeight * 0.08; // Much larger for visibility
    
    // Expression modifications
    let actualMouthWidth = mouthWidth;
    if (expression === 'terrified' || expression === 'stressed') {
      actualMouthWidth = mouthWidth * 1.1;
    } else if (expression === 'guarded' || expression === 'cold') {
      actualMouthWidth = mouthWidth * 0.85;
    }
    
    // Trembling when stressed
    const tremble = stressLevel > 70 ? (Math.sin(Date.now() / 50) * 0.5) : 0;
    const actualMouthX = centerX + tremble;
    
    // Upper lip (darker)
    const lipColor = { r: 130, g: 90, b: 90 };
    ctx.fillStyle = `rgb(${lipColor.r}, ${lipColor.g}, ${lipColor.b})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY);
    ctx.quadraticCurveTo(actualMouthX, mouthY - lipHeight * 0.5, actualMouthX + actualMouthWidth / 2, mouthY);
    ctx.lineTo(actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 0.3, actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.closePath();
    ctx.fill();
    
    // Lower lip (lighter, more prominent)
    const lowerLipColor = { r: 150, g: 110, b: 110 };
    ctx.fillStyle = `rgb(${lowerLipColor.r}, ${lowerLipColor.g}, ${lowerLipColor.b})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 1.5, actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.lineTo(actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 1.8);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 1.2, actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 1.8);
    ctx.closePath();
    ctx.fill();
    
    // Mouth line (dark, clear separation)
    ctx.strokeStyle = 'rgb(100, 70, 70)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.quadraticCurveTo(actualMouthX, mouthY + lipHeight * 0.9, actualMouthX + actualMouthWidth / 2, mouthY + lipHeight * 0.6);
    ctx.stroke();
    
    // Lower lip highlight (bright)
    ctx.fillStyle = 'rgba(200, 170, 170, 0.7)';
    ctx.beginPath();
    ctx.ellipse(actualMouthX, mouthY + lipHeight * 1.2, actualMouthWidth * 0.4, lipHeight * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw GBC-style hair
   */
  private static drawGBCHair(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    features: RealisticHeadFeatures
  ): void {
    // Use existing hair drawing but with GBC-style
    this.drawHairRealistic(ctx, centerX, centerY, headWidth, headHeight, features);
  }
  
  /**
   * Draw GBC-style bald head shine
   */
  private static drawGBCBaldShine(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    headWidth: number,
    headHeight: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const topY = centerY - headHeight / 2;
    
    // Bright highlight on top (clear, defined)
    ctx.fillStyle = `rgb(${palette.highlight.r}, ${palette.highlight.g}, ${palette.highlight.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + headHeight * 0.1, headWidth * 0.38, headHeight * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Secondary bright spot (smaller, very bright)
    const veryBright = this.lighten(palette.highlight, 0.2);
    ctx.fillStyle = `rgb(${veryBright.r}, ${veryBright.g}, ${veryBright.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, topY + headHeight * 0.08, headWidth * 0.22, headHeight * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw realistic body/shoulders with detailed shading
   */
  private static drawGBCBody(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    neckTop: number,
    headWidth: number,
    size: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const bodyTop = neckTop;
    const bodyHeight = size - bodyTop;
    const shoulderWidth = headWidth * 1.4; // Shoulders wider than head
    const chestWidth = headWidth * 1.1;
    
    // Base body/shirt color (darker than skin for contrast)
    const shirtColor = { r: 50, g: 50, b: 60 };
    ctx.fillStyle = `rgb(${shirtColor.r}, ${shirtColor.g}, ${shirtColor.b})`;
    
    // Draw shoulders/chest shape (trapezoidal)
    ctx.beginPath();
    ctx.moveTo(centerX - shoulderWidth / 2, bodyTop);
    ctx.lineTo(centerX - chestWidth / 2, bodyTop + bodyHeight * 0.3);
    ctx.lineTo(centerX + chestWidth / 2, bodyTop + bodyHeight * 0.3);
    ctx.lineTo(centerX + shoulderWidth / 2, bodyTop);
    ctx.closePath();
    ctx.fill();
    
    // Shoulder shadows (dramatic)
    const shirtShadow = { r: 35, g: 35, b: 45 };
    ctx.fillStyle = `rgb(${shirtShadow.r}, ${shirtShadow.g}, ${shirtShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - shoulderWidth * 0.35, bodyTop + bodyHeight * 0.1, shoulderWidth * 0.2, bodyHeight * 0.15, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + shoulderWidth * 0.35, bodyTop + bodyHeight * 0.1, shoulderWidth * 0.2, bodyHeight * 0.15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Collar/shirt opening
    const collarColor = { r: 40, g: 40, b: 50 };
    ctx.fillStyle = `rgb(${collarColor.r}, ${collarColor.g}, ${collarColor.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - headWidth * 0.15, bodyTop);
    ctx.lineTo(centerX - headWidth * 0.08, bodyTop + bodyHeight * 0.08);
    ctx.lineTo(centerX, bodyTop + bodyHeight * 0.06);
    ctx.lineTo(centerX + headWidth * 0.08, bodyTop + bodyHeight * 0.08);
    ctx.lineTo(centerX + headWidth * 0.15, bodyTop);
    ctx.closePath();
    ctx.fill();
    
    // Collar highlight
    const collarHighlight = { r: 60, g: 60, b: 70 };
    ctx.strokeStyle = `rgb(${collarHighlight.r}, ${collarHighlight.g}, ${collarHighlight.b})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX - headWidth * 0.08, bodyTop + bodyHeight * 0.08);
    ctx.lineTo(centerX, bodyTop + bodyHeight * 0.06);
    ctx.lineTo(centerX + headWidth * 0.08, bodyTop + bodyHeight * 0.08);
    ctx.stroke();
    
    // Chest shadow (under collar)
    ctx.fillStyle = `rgb(${shirtShadow.r}, ${shirtShadow.g}, ${shirtShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, bodyTop + bodyHeight * 0.12, chestWidth * 0.4, bodyHeight * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Apply simplified shadows for clarity (less is more)
   */
  private static applySimplifiedShadows(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    // Only essential shadows for depth - keep it simple
    // Left side shadow (main shadow area)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.3, centerY, width * 0.3, height * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Under chin shadow (essential for depth)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height * 0.38, width * 0.4, height * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  
  /**
   * Draw face border/outline for clear definition - STRONG and CLEAR
   */
  private static drawFaceBorder(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    const topY = centerY - height / 2;
    const bottomY = centerY + height / 2;
    
    // Face outline (VERY dark, STRONG definition)
    const borderColor = { r: 20, g: 20, b: 25 }; // Almost black for maximum contrast
    ctx.strokeStyle = `rgb(${borderColor.r}, ${borderColor.g}, ${borderColor.b})`;
    ctx.lineWidth = 3; // Thicker for visibility
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    
    // Realistic head outline path
    const topWidth = width * 0.92;
    const templeWidth = width * 0.88;
    const cheekWidth = width * 0.94;
    const jawWidth = width * 0.75;
    const chinWidth = width * 0.55;
    const templeY = centerY - height * 0.25;
    const cheekY = centerY + height * 0.15;
    const jawY = centerY + height * 0.35;
    
    ctx.beginPath();
    ctx.moveTo(centerX - topWidth / 2, topY);
    ctx.quadraticCurveTo(centerX - topWidth / 2, topY + height * 0.08, centerX - templeWidth / 2, templeY);
    ctx.quadraticCurveTo(centerX - templeWidth / 2, centerY - height * 0.05, centerX - cheekWidth / 2, cheekY);
    ctx.quadraticCurveTo(centerX - cheekWidth / 2, centerY + height * 0.25, centerX - jawWidth / 2, jawY);
    ctx.quadraticCurveTo(centerX - jawWidth / 2, bottomY - height * 0.08, centerX - chinWidth / 2, bottomY);
    ctx.quadraticCurveTo(centerX, bottomY + height * 0.03, centerX + chinWidth / 2, bottomY);
    ctx.quadraticCurveTo(centerX + jawWidth / 2, bottomY - height * 0.08, centerX + jawWidth / 2, jawY);
    ctx.quadraticCurveTo(centerX + cheekWidth / 2, centerY + height * 0.25, centerX + cheekWidth / 2, cheekY);
    ctx.quadraticCurveTo(centerX + templeWidth / 2, centerY - height * 0.05, centerX + templeWidth / 2, templeY);
    ctx.quadraticCurveTo(centerX + topWidth / 2, topY + height * 0.08, centerX + topWidth / 2, topY);
    ctx.closePath();
    ctx.stroke();
    
    // Additional subtle inner border for depth (lighter)
    const innerBorder = palette.darkShadow;
    ctx.strokeStyle = `rgba(${innerBorder.r}, ${innerBorder.g}, ${innerBorder.b}, 0.4)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Slightly inset path
    const inset = 1.5;
    ctx.moveTo(centerX - topWidth / 2 + inset, topY + inset);
    ctx.quadraticCurveTo(centerX - topWidth / 2 + inset, topY + height * 0.08, centerX - templeWidth / 2 + inset, templeY + inset);
    ctx.quadraticCurveTo(centerX - templeWidth / 2 + inset, centerY - height * 0.05, centerX - cheekWidth / 2 + inset, cheekY);
    ctx.quadraticCurveTo(centerX - cheekWidth / 2 + inset, centerY + height * 0.25, centerX - jawWidth / 2 + inset, jawY);
    ctx.quadraticCurveTo(centerX - jawWidth / 2 + inset, bottomY - height * 0.08, centerX - chinWidth / 2 + inset, bottomY - inset);
    ctx.quadraticCurveTo(centerX, bottomY + height * 0.03 - inset, centerX + chinWidth / 2 - inset, bottomY - inset);
    ctx.quadraticCurveTo(centerX + jawWidth / 2 - inset, bottomY - height * 0.08, centerX + jawWidth / 2 - inset, jawY);
    ctx.quadraticCurveTo(centerX + cheekWidth / 2 - inset, centerY + height * 0.25, centerX + cheekWidth / 2 - inset, cheekY);
    ctx.quadraticCurveTo(centerX + templeWidth / 2 - inset, centerY - height * 0.05, centerX + templeWidth / 2 - inset, templeY + inset);
    ctx.quadraticCurveTo(centerX + topWidth / 2 - inset, topY + height * 0.08, centerX + topWidth / 2 - inset, topY + inset);
    ctx.closePath();
    ctx.stroke();
  }
  
  /**
   * Apply detailed shadows throughout the face for depth
   */
  private static applyDetailedShadows(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    // Temple shadows (deep)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.38, centerY - height * 0.2, width * 0.12, height * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.38, centerY - height * 0.2, width * 0.12, height * 0.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Under-eye shadows (detailed)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.25, centerY - height * 0.02, width * 0.1, height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.25, centerY - height * 0.02, width * 0.1, height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Nasolabial folds (subtle lines from nose to mouth)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(centerX - width * 0.08, centerY + height * 0.12);
    ctx.quadraticCurveTo(centerX - width * 0.18, centerY + height * 0.2, centerX - width * 0.2, centerY + height * 0.25);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX + width * 0.08, centerY + height * 0.12);
    ctx.quadraticCurveTo(centerX + width * 0.18, centerY + height * 0.2, centerX + width * 0.2, centerY + height * 0.25);
    ctx.stroke();
    ctx.globalAlpha = 1.0;
    
    // Chin shadow (under lower lip)
    ctx.fillStyle = `rgb(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + height * 0.32, width * 0.25, height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Side of face shadows (enhanced)
    ctx.fillStyle = `rgb(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b})`;
    ctx.globalAlpha = 0.5;
    // Left side
    ctx.beginPath();
    ctx.ellipse(centerX - width * 0.32, centerY + height * 0.05, width * 0.15, height * 0.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Right side
    ctx.beginPath();
    ctx.ellipse(centerX + width * 0.32, centerY + height * 0.05, width * 0.15, height * 0.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    // Forehead creases (subtle horizontal lines)
    ctx.strokeStyle = `rgba(${palette.shadow.r}, ${palette.shadow.g}, ${palette.shadow.b}, 0.3)`;
    ctx.lineWidth = 1;
    const foreheadY = centerY - height * 0.3;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX - width * 0.2, foreheadY + i * 2);
      ctx.lineTo(centerX + width * 0.2, foreheadY + i * 2);
      ctx.stroke();
    }
  }
  
  /**
   * Apply GBC-style final shading pass
   */
  private static applyGBCShading(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    palette: ReturnType<typeof RealisticHeadRenderer.generateGBCSkinPalette>
  ): void {
    // Dramatic side lighting (GBC style: clear light/dark zones)
    const sideGradient = ctx.createLinearGradient(0, centerY, width * 2, centerY);
    sideGradient.addColorStop(0, `rgba(${palette.highlight.r}, ${palette.highlight.g}, ${palette.highlight.b}, 0.3)`);
    sideGradient.addColorStop(0.4, 'rgba(0, 0, 0, 0)');
    sideGradient.addColorStop(1, `rgba(${palette.darkShadow.r}, ${palette.darkShadow.g}, ${palette.darkShadow.b}, 0.4)`);
    ctx.fillStyle = sideGradient;
    ctx.fillRect(0, 0, width * 2, height * 2);
  }
  
  // Helper methods
  private static lighten(color: Color, amount: number): Color {
    return {
      r: Math.min(255, Math.floor(color.r + (255 - color.r) * amount)),
      g: Math.min(255, Math.floor(color.g + (255 - color.g) * amount)),
      b: Math.min(255, Math.floor(color.b + (255 - color.b) * amount))
    };
  }
  
  private static darken(color: Color, amount: number): Color {
    return {
      r: Math.max(0, Math.floor(color.r * (1 - amount))),
      g: Math.max(0, Math.floor(color.g * (1 - amount))),
      b: Math.max(0, Math.floor(color.b * (1 - amount)))
    };
  }
}

