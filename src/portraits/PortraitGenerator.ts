/**
 * Professional Procedural Portrait Generator
 * Generates high-quality, deterministic pixel-art portraits from seed strings
 * Features: Advanced facial anatomy, multi-layer shading, detailed features, professional pixel art techniques
 */

import type { PortraitConfig, PortraitFeatures, ExpressionPreset } from './types';
import type { Color } from '../rendering/types';

interface AdvancedFeatures extends PortraitFeatures {
  age: number; // 0-100
  eyebrowThickness: 'thin' | 'medium' | 'thick' | 'bushy';
  eyebrowAngle: number; // -30 to 30 degrees
  cheekboneHeight: 'low' | 'medium' | 'high';
  jawline: 'soft' | 'medium' | 'strong';
  eyeBags: boolean;
  wrinkles: 'none' | 'light' | 'moderate' | 'heavy';
  facialHair: 'none' | 'stubble' | 'beard' | 'mustache';
  earSize: 'small' | 'medium' | 'large';
}

export class PortraitGenerator {
  /**
   * Generate a deterministic seed number from a string
   */
  private stringToSeed(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Seeded random number generator
   */
  private seededRandom(seed: number): () => number {
    let value = seed;
    return () => {
      value = (value * 9301 + 49297) % 233280;
      return value / 233280;
    };
  }

  /**
   * Blend two colors
   */
  protected blendColors(c1: Color, c2: Color, t: number): Color {
    return {
      r: Math.round(c1.r + (c2.r - c1.r) * t),
      g: Math.round(c1.g + (c2.g - c1.g) * t),
      b: Math.round(c1.b + (c2.b - c1.b) * t)
    };
  }

  /**
   * Darken a color
   */
  protected darken(color: Color, amount: number): Color {
    return {
      r: Math.max(0, Math.floor(color.r * (1 - amount))),
      g: Math.max(0, Math.floor(color.g * (1 - amount))),
      b: Math.max(0, Math.floor(color.b * (1 - amount)))
    };
  }

  /**
   * Lighten a color
   */
  protected lighten(color: Color, amount: number): Color {
    return {
      r: Math.min(255, Math.floor(color.r + (255 - color.r) * amount)),
      g: Math.min(255, Math.floor(color.g + (255 - color.g) * amount)),
      b: Math.min(255, Math.floor(color.b + (255 - color.b) * amount))
    };
  }

  /**
   * Generate advanced portrait features from seed
   */
  protected generateAdvancedFeatures(config: PortraitConfig): AdvancedFeatures {
    const seed = this.stringToSeed(config.seed);
    const rng = this.seededRandom(seed);

    // Base features
    const headShapes: PortraitFeatures['headShape'][] = ['round', 'oval', 'square', 'angular'];
    const headShape = headShapes[Math.floor(rng() * headShapes.length)];

    const hairStyles: PortraitFeatures['hairStyle'][] = ['short', 'medium', 'long', 'bald', 'receding'];
    const hairStyle = hairStyles[Math.floor(rng() * hairStyles.length)];
    
    const hairColors = [
      { r: 25, g: 18, b: 12 },   // Very dark brown
      { r: 35, g: 25, b: 15 },   // Dark brown
      { r: 55, g: 40, b: 25 },   // Medium brown
      { r: 85, g: 60, b: 35 },   // Light brown
      { r: 15, g: 15, b: 15 },   // Black
      { r: 110, g: 90, b: 70 },  // Blonde
      { r: 70, g: 50, b: 35 },   // Auburn
      { r: 45, g: 35, b: 25 }    // Dark auburn
    ];
    const hairColor = hairColors[Math.floor(rng() * hairColors.length)];

    const eyeColors = [
      { r: 45, g: 75, b: 110 },  // Blue
      { r: 55, g: 45, b: 25 },   // Brown
      { r: 35, g: 55, b: 35 },   // Green
      { r: 25, g: 25, b: 25 },   // Dark brown/black
      { r: 60, g: 70, b: 90 },   // Gray
      { r: 50, g: 65, b: 50 }    // Hazel
    ];
    const eyeColor = eyeColors[Math.floor(rng() * eyeColors.length)];
    
    const eyeShapes: PortraitFeatures['eyeShape'][] = ['normal', 'narrow', 'wide', 'squint'];
    const eyeShape = eyeShapes[Math.floor(rng() * eyeShapes.length)];

    const noseTypes: PortraitFeatures['noseType'][] = ['normal', 'wide', 'narrow', 'prominent'];
    const noseType = noseTypes[Math.floor(rng() * noseTypes.length)];

    const mouthTypes: PortraitFeatures['mouthType'][] = ['normal', 'thin', 'wide', 'downturned'];
    const mouthType = mouthTypes[Math.floor(rng() * mouthTypes.length)];

    // Enhanced skin tones with more variation
    const skinTones = [
      { r: 195, g: 165, b: 145 }, // Very light
      { r: 180, g: 150, b: 130 }, // Light
      { r: 165, g: 135, b: 115 }, // Medium-light
      { r: 150, g: 120, b: 100 }, // Medium
      { r: 135, g: 105, b: 85 },  // Medium-dark
      { r: 120, g: 90, b: 70 },   // Dark
      { r: 105, g: 75, b: 55 },   // Very dark
      { r: 90, g: 60, b: 40 }     // Deep
    ];
    const skinTone = skinTones[Math.floor(rng() * skinTones.length)];

    const lightings: PortraitFeatures['lighting'][] = ['overhead', 'side', 'front'];
    const lighting = lightings[Math.floor(rng() * lightings.length)];

    // Advanced features
    const age = Math.floor(rng() * 60) + 25; // 25-85
    const eyebrowThicknesses: AdvancedFeatures['eyebrowThickness'][] = ['thin', 'medium', 'thick', 'bushy'];
    const eyebrowThickness = eyebrowThicknesses[Math.floor(rng() * eyebrowThicknesses.length)];
    const eyebrowAngle = (rng() - 0.5) * 60; // -30 to 30
    const cheekboneHeights: AdvancedFeatures['cheekboneHeight'][] = ['low', 'medium', 'high'];
    const cheekboneHeight = cheekboneHeights[Math.floor(rng() * cheekboneHeights.length)];
    const jawlines: AdvancedFeatures['jawline'][] = ['soft', 'medium', 'strong'];
    const jawline = jawlines[Math.floor(rng() * jawlines.length)];
    const eyeBags = rng() > 0.6 || age > 50;
    const wrinkleLevels: AdvancedFeatures['wrinkles'][] = age < 35 ? ['none', 'light'] : age < 50 ? ['none', 'light', 'moderate'] : ['light', 'moderate', 'heavy'];
    const wrinkles = wrinkleLevels[Math.floor(rng() * wrinkleLevels.length)];
    const facialHairs: AdvancedFeatures['facialHair'][] = ['none', 'stubble', 'beard', 'mustache'];
    const facialHair = facialHairs[Math.floor(rng() * facialHairs.length)];
    const earSizes: AdvancedFeatures['earSize'][] = ['small', 'medium', 'large'];
    const earSize = earSizes[Math.floor(rng() * earSizes.length)];

    return {
      headShape,
      hairStyle,
      hairColor,
      eyeColor,
      eyeShape,
      noseType,
      mouthType,
      skinTone,
      lighting,
      age,
      eyebrowThickness,
      eyebrowAngle,
      cheekboneHeight,
      jawline,
      eyeBags,
      wrinkles,
      facialHair,
      earSize
    };
  }

  /**
   * Apply expression modifications to features
   */
  private applyExpression(features: AdvancedFeatures, expression: ExpressionPreset): AdvancedFeatures {
    const modified = { ...features };

    switch (expression) {
      case 'anxious':
        modified.eyeShape = 'wide';
        modified.mouthType = 'thin';
        modified.eyebrowAngle = -15; // Furrowed
        break;
      case 'guarded':
        modified.eyeShape = 'narrow';
        modified.mouthType = 'thin';
        modified.eyebrowAngle = -10;
        break;
      case 'cold':
        modified.eyeShape = 'narrow';
        modified.mouthType = 'downturned';
        modified.eyebrowAngle = 5; // Slightly raised
        break;
      case 'legal':
        modified.eyeShape = 'normal';
        modified.mouthType = 'normal';
        modified.eyebrowAngle = 0;
        break;
      case 'neutral':
      default:
        break;
    }

    return modified;
  }

  /**
   * Generate portrait to canvas context
   */
  generateToContext(ctx: CanvasRenderingContext2D, config: PortraitConfig): void {
    const size = config.size;
    const features = this.applyExpression(this.generateAdvancedFeatures(config), config.expression);

    // Clear canvas with background
    ctx.fillStyle = `rgb(${features.skinTone.r}, ${features.skinTone.g}, ${features.skinTone.b})`;
    ctx.fillRect(0, 0, size, size);

    // Draw in layers for proper depth
    this.drawHeadBase(ctx, size, features);
    this.drawNeck(ctx, size, features);
    
    if (features.hairStyle !== 'bald') {
      this.drawHairAdvanced(ctx, size, features);
    }
    
    this.drawEars(ctx, size, features);
    this.drawEyebrows(ctx, size, features);
    this.drawEyesAdvanced(ctx, size, features);
    this.drawNoseAdvanced(ctx, size, features);
    this.drawMouthAdvanced(ctx, size, features);
    
    if (features.facialHair !== 'none') {
      this.drawFacialHair(ctx, size, features);
    }
    
    this.drawWrinkles(ctx, size, features);
    this.drawCollarAdvanced(ctx, size, features);
    
    // Apply professional lighting
    this.applyAdvancedLighting(ctx, size, features);
    
    // Final polish
    this.applyAmbientOcclusion(ctx, size, features);
  }

  /**
   * Draw head base with proper anatomy
   */
  protected drawHeadBase(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const baseColor = features.skinTone;

    ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;

    // Draw head shape with more sophisticated geometry
    switch (features.headShape) {
      case 'round':
        ctx.beginPath();
        ctx.arc(centerX, centerY, headRadius, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'oval':
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, headRadius * 0.88, headRadius * 1.12, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'square':
        // Rounded square
        ctx.beginPath();
        const squareSize = headRadius * 1.8;
        const cornerRadius = headRadius * 0.2;
        const x = centerX - squareSize / 2;
        const y = centerY - squareSize / 2;
        ctx.moveTo(x + cornerRadius, y);
        ctx.lineTo(x + squareSize - cornerRadius, y);
        ctx.quadraticCurveTo(x + squareSize, y, x + squareSize, y + cornerRadius);
        ctx.lineTo(x + squareSize, y + squareSize - cornerRadius);
        ctx.quadraticCurveTo(x + squareSize, y + squareSize, x + squareSize - cornerRadius, y + squareSize);
        ctx.lineTo(x + cornerRadius, y + squareSize);
        ctx.quadraticCurveTo(x, y + squareSize, x, y + squareSize - cornerRadius);
        ctx.lineTo(x, y + cornerRadius);
        ctx.quadraticCurveTo(x, y, x + cornerRadius, y);
        ctx.closePath();
        ctx.fill();
        break;
      case 'angular':
        // Diamond-like shape
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - headRadius);
        ctx.lineTo(centerX + headRadius * 0.75, centerY - headRadius * 0.2);
        ctx.lineTo(centerX + headRadius * 0.5, centerY + headRadius * 0.5);
        ctx.lineTo(centerX, centerY + headRadius);
        ctx.lineTo(centerX - headRadius * 0.5, centerY + headRadius * 0.5);
        ctx.lineTo(centerX - headRadius * 0.75, centerY - headRadius * 0.2);
        ctx.closePath();
        ctx.fill();
        break;
    }

    // Add cheekbone definition
    if (features.cheekboneHeight === 'high') {
      const highlight = this.lighten(baseColor, 0.15);
      ctx.fillStyle = `rgb(${highlight.r}, ${highlight.g}, ${highlight.b})`;
      ctx.beginPath();
      ctx.ellipse(centerX - headRadius * 0.4, centerY + headRadius * 0.1, headRadius * 0.15, headRadius * 0.2, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(centerX + headRadius * 0.4, centerY + headRadius * 0.1, headRadius * 0.15, headRadius * 0.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Jawline definition
    if (features.jawline === 'strong') {
      const shadow = this.darken(baseColor, 0.2);
      ctx.fillStyle = `rgb(${shadow.r}, ${shadow.g}, ${shadow.b})`;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + headRadius * 0.7, headRadius * 0.6, headRadius * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Draw neck
   */
  protected drawNeck(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const neckY = centerY + headRadius * 0.8;
    const neckWidth = size * 0.25;
    const neckHeight = size * 0.15;

    const baseColor = features.skinTone;
    const shadowColor = this.darken(baseColor, 0.15);

    // Neck shadow (under chin)
    ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, neckY, neckWidth * 0.6, neckHeight * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Neck base
    ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
    ctx.fillRect(centerX - neckWidth / 2, neckY, neckWidth, neckHeight);
  }

  /**
   * Draw advanced hair with texture and volume
   */
  protected drawHairAdvanced(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const baseColor = features.hairColor;
    const highlightColor = this.lighten(baseColor, 0.2);
    const shadowColor = this.darken(baseColor, 0.3);

    ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;

    switch (features.hairStyle) {
      case 'short':
        // Short hair with texture
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.25, headRadius * 1.15, 0, Math.PI);
        ctx.fill();
        
        // Add hair texture with highlights
        ctx.fillStyle = `rgb(${highlightColor.r}, ${highlightColor.g}, ${highlightColor.b})`;
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI;
          const x = centerX + Math.cos(angle) * headRadius * 0.7;
          const y = centerY - headRadius * 0.25 + Math.sin(angle) * headRadius * 0.3;
          ctx.fillRect(x - 1, y - 1, 2, 3);
        }
        break;

      case 'medium':
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.35, headRadius * 1.25, 0, Math.PI);
        ctx.fill();
        
        // Medium hair with more volume
        ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.35, headRadius * 1.2, 0, Math.PI);
        ctx.fill();
        
        ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.35, headRadius * 1.25, 0, Math.PI);
        ctx.fill();
        
        // Strands
        for (let i = 0; i < 6; i++) {
          const x = centerX - headRadius * 0.8 + (i * headRadius * 0.3);
          ctx.fillStyle = `rgb(${highlightColor.r}, ${highlightColor.g}, ${highlightColor.b})`;
          ctx.fillRect(x, centerY - headRadius * 0.1, 2, headRadius * 0.4);
        }
        break;

      case 'long':
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.45, headRadius * 1.35, 0, Math.PI);
        ctx.fill();
        
        // Long hair with layers
        ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.45, headRadius * 1.3, 0, Math.PI);
        ctx.fill();
        
        ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.45, headRadius * 1.35, 0, Math.PI);
        ctx.fill();
        
        // Long side strands
        ctx.fillRect(centerX - headRadius * 1.3, centerY - headRadius * 0.2, 3, headRadius * 0.9);
        ctx.fillRect(centerX + headRadius * 1.0, centerY - headRadius * 0.2, 3, headRadius * 0.9);
        break;

      case 'receding':
        // Receding hairline
        ctx.beginPath();
        ctx.arc(centerX, centerY - headRadius * 0.5, headRadius * 0.85, 0, Math.PI);
        ctx.fill();
        
        // Add some remaining hair on sides
        ctx.fillRect(centerX - headRadius * 1.1, centerY - headRadius * 0.4, headRadius * 0.3, headRadius * 0.3);
        ctx.fillRect(centerX + headRadius * 0.8, centerY - headRadius * 0.4, headRadius * 0.3, headRadius * 0.3);
        break;
    }
  }

  /**
   * Draw ears
   */
  protected drawEars(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const earSize = features.earSize === 'small' ? 0.12 : features.earSize === 'large' ? 0.18 : 0.15;
    const earWidth = size * earSize;
    const earHeight = size * earSize * 1.3;
    const earY = centerY - size * 0.05;
    const baseColor = features.skinTone;
    const shadowColor = this.darken(baseColor, 0.2);

    // Left ear
    ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - headRadius * 0.85, earY, earWidth / 2, earHeight / 2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear shadow
    ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX - headRadius * 0.85, earY, earWidth / 2.5, earHeight / 2.5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Right ear
    ctx.fillStyle = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX + headRadius * 0.85, earY, earWidth / 2, earHeight / 2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ear shadow
    ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX + headRadius * 0.85, earY, earWidth / 2.5, earHeight / 2.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draw eyebrows
   */
  protected drawEyebrows(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const eyeY = centerY - size * 0.1;
    const eyebrowY = eyeY - size * 0.08;
    const eyeSpacing = size * 0.15;
    const eyebrowWidth = size * 0.12;
    const eyebrowHeight = features.eyebrowThickness === 'thin' ? 2 : features.eyebrowThickness === 'bushy' ? 5 : 3;
    
    const eyebrowColor = this.darken(features.hairColor, 0.1);

    ctx.fillStyle = `rgb(${eyebrowColor.r}, ${eyebrowColor.g}, ${eyebrowColor.b})`;

    // Left eyebrow
    const leftAngle = features.eyebrowAngle * (Math.PI / 180);
    ctx.save();
    ctx.translate(centerX - eyeSpacing, eyebrowY);
    ctx.rotate(leftAngle);
    ctx.fillRect(-eyebrowWidth / 2, -eyebrowHeight / 2, eyebrowWidth, eyebrowHeight);
    ctx.restore();

    // Right eyebrow
    ctx.save();
    ctx.translate(centerX + eyeSpacing, eyebrowY);
    ctx.rotate(-leftAngle);
    ctx.fillRect(-eyebrowWidth / 2, -eyebrowHeight / 2, eyebrowWidth, eyebrowHeight);
    ctx.restore();
  }

  /**
   * Draw advanced eyes with detail
   */
  private drawEyesAdvanced(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const eyeSpacing = size * 0.15;
    const eyeY = centerY - size * 0.1;
    const baseEyeSize = size * 0.09;
    
    let eyeWidth = baseEyeSize;
    let eyeHeight = baseEyeSize;
    
    if (features.eyeShape === 'narrow') {
      eyeHeight = baseEyeSize * 0.55;
    } else if (features.eyeShape === 'wide') {
      eyeWidth = baseEyeSize * 1.4;
    } else if (features.eyeShape === 'squint') {
      eyeHeight = baseEyeSize * 0.7;
      eyeWidth = baseEyeSize * 0.9;
    }

    const eyeColor = features.eyeColor;
    const skinTone = features.skinTone;

    // Draw both eyes
    for (const offset of [-eyeSpacing, eyeSpacing]) {
      const eyeX = centerX + offset;
      
      // Eye socket shadow
      const socketShadow = this.darken(skinTone, 0.15);
      ctx.fillStyle = `rgb(${socketShadow.r}, ${socketShadow.g}, ${socketShadow.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, eyeWidth * 0.6, eyeHeight * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye white
      ctx.fillStyle = 'rgb(245, 245, 250)';
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, eyeWidth * 0.5, eyeHeight * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris
      ctx.fillStyle = `rgb(${eyeColor.r}, ${eyeColor.g}, ${eyeColor.b})`;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeWidth * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Iris highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(eyeX - eyeWidth * 0.1, eyeY - eyeHeight * 0.1, eyeWidth * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = 'rgb(20, 20, 25)';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeWidth * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Eyelid
      const eyelidColor = this.darken(skinTone, 0.1);
      ctx.fillStyle = `rgb(${eyelidColor.r}, ${eyelidColor.g}, ${eyelidColor.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY - eyeHeight * 0.3, eyeWidth * 0.55, eyeHeight * 0.15, 0, 0, Math.PI);
      ctx.fill();
    }

    // Eye bags
    if (features.eyeBags) {
      const bagColor = this.darken(skinTone, 0.25);
      ctx.fillStyle = `rgb(${bagColor.r}, ${bagColor.g}, ${bagColor.b})`;
      for (const offset of [-eyeSpacing, eyeSpacing]) {
        const eyeX = centerX + offset;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY + eyeHeight * 0.4, eyeWidth * 0.4, eyeHeight * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * Draw advanced nose with 3D structure
   */
  protected drawNoseAdvanced(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const noseY = centerY + size * 0.06;
    const noseWidth = features.noseType === 'wide' ? size * 0.13 : features.noseType === 'narrow' ? size * 0.06 : size * 0.1;
    const noseHeight = features.noseType === 'prominent' ? size * 0.16 : size * 0.11;
    
    const baseColor = features.skinTone;
    const shadowColor = this.darken(baseColor, 0.25);
    const highlightColor = this.lighten(baseColor, 0.2);

    // Nose bridge shadow (left side)
    ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - noseWidth / 2, noseY - noseHeight * 0.3);
    ctx.lineTo(centerX - noseWidth / 2, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY + noseHeight);
    ctx.lineTo(centerX - noseWidth / 4, noseY - noseHeight * 0.3);
    ctx.closePath();
    ctx.fill();

    // Nose bridge highlight (center)
    ctx.fillStyle = `rgb(${highlightColor.r}, ${highlightColor.g}, ${highlightColor.b})`;
    ctx.fillRect(centerX - 1, noseY - noseHeight * 0.3, 2, noseHeight * 1.3);

    // Nose tip shadow
    ctx.fillStyle = `rgb(${shadowColor.r}, ${shadowColor.g}, ${shadowColor.b})`;
    ctx.beginPath();
    ctx.ellipse(centerX, noseY + noseHeight * 0.7, noseWidth * 0.4, noseHeight * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nostrils
    ctx.fillStyle = 'rgb(80, 60, 50)';
    ctx.beginPath();
    ctx.ellipse(centerX - noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.1, noseHeight * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(centerX + noseWidth * 0.25, noseY + noseHeight * 0.8, noseWidth * 0.1, noseHeight * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draw advanced mouth with lips
   */
  private drawMouthAdvanced(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const mouthY = centerY + size * 0.22;
    let mouthWidth = size * 0.13;
    const mouthHeight = size * 0.05;

    if (features.mouthType === 'thin') {
      mouthWidth = size * 0.09;
    } else if (features.mouthType === 'wide') {
      mouthWidth = size * 0.18;
    }

    const lipColor = features.expression === 'cold' ? { r: 100, g: 80, b: 80 } : { r: 140, g: 100, b: 100 };
    const lipShadow = this.darken(lipColor, 0.3);

    if (features.mouthType === 'downturned') {
      // Downturned mouth
      ctx.fillStyle = `rgb(${lipShadow.r}, ${lipShadow.g}, ${lipShadow.b})`;
      ctx.beginPath();
      ctx.moveTo(centerX - mouthWidth / 2, mouthY);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 1.5, centerX + mouthWidth / 2, mouthY);
      ctx.lineTo(centerX + mouthWidth / 2, mouthY + mouthHeight);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 2.5, centerX - mouthWidth / 2, mouthY + mouthHeight);
      ctx.closePath();
      ctx.fill();
    } else {
      // Upper lip
      ctx.fillStyle = `rgb(${lipColor.r}, ${lipColor.g}, ${lipColor.b})`;
      ctx.beginPath();
      ctx.moveTo(centerX - mouthWidth / 2, mouthY);
      ctx.quadraticCurveTo(centerX, mouthY - mouthHeight * 0.3, centerX + mouthWidth / 2, mouthY);
      ctx.lineTo(centerX + mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 0.2, centerX - mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.closePath();
      ctx.fill();

      // Lower lip
      ctx.fillStyle = `rgb(${Math.min(255, lipColor.r + 20)}, ${Math.min(255, lipColor.g + 15)}, ${Math.min(255, lipColor.b + 15)})`;
      ctx.beginPath();
      ctx.moveTo(centerX - mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 1.2, centerX + mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.lineTo(centerX + mouthWidth / 2, mouthY + mouthHeight);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 0.7, centerX - mouthWidth / 2, mouthY + mouthHeight);
      ctx.closePath();
      ctx.fill();

      // Mouth line
      ctx.strokeStyle = `rgb(${lipShadow.r}, ${lipShadow.g}, ${lipShadow.b})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX - mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.quadraticCurveTo(centerX, mouthY + mouthHeight * 0.7, centerX + mouthWidth / 2, mouthY + mouthHeight * 0.5);
      ctx.stroke();
    }
  }

  /**
   * Draw facial hair
   */
  protected drawFacialHair(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const mouthY = centerY + size * 0.22;
    const hairColor = features.hairColor;
    const stubbleColor = this.darken(hairColor, 0.2);

    ctx.fillStyle = `rgb(${stubbleColor.r}, ${stubbleColor.g}, ${stubbleColor.b})`;

    switch (features.facialHair) {
      case 'stubble':
        // Stubble texture
        for (let i = 0; i < 20; i++) {
          const x = centerX - size * 0.15 + (Math.random() * size * 0.3);
          const y = mouthY - size * 0.1 + (Math.random() * size * 0.15);
          ctx.fillRect(x, y, 1, 1);
        }
        break;
      case 'beard':
        // Full beard
        ctx.beginPath();
        ctx.ellipse(centerX, mouthY + size * 0.1, size * 0.2, size * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        // Beard texture
        for (let i = 0; i < 30; i++) {
          const angle = (i / 30) * Math.PI * 2;
          const x = centerX + Math.cos(angle) * size * 0.15;
          const y = mouthY + size * 0.1 + Math.sin(angle) * size * 0.1;
          ctx.fillRect(x, y, 1, 2);
        }
        break;
      case 'mustache':
        // Mustache
        ctx.fillRect(centerX - size * 0.1, mouthY - size * 0.05, size * 0.2, size * 0.04);
        break;
    }
  }

  /**
   * Draw wrinkles based on age and expression
   */
  protected drawWrinkles(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    if (features.wrinkles === 'none') return;

    const centerX = size / 2;
    const centerY = size / 2;
    const wrinkleColor = this.darken(features.skinTone, 0.3);
    const intensity = features.wrinkles === 'light' ? 0.3 : features.wrinkles === 'moderate' ? 0.5 : 0.7;

    ctx.strokeStyle = `rgba(${wrinkleColor.r}, ${wrinkleColor.g}, ${wrinkleColor.b}, ${intensity})`;
    ctx.lineWidth = 1;

    // Forehead wrinkles
    if (features.age > 40) {
      for (let i = 0; i < 3; i++) {
        const y = centerY - size * 0.25 - i * 3;
        ctx.beginPath();
        ctx.moveTo(centerX - size * 0.2, y);
        ctx.lineTo(centerX + size * 0.2, y);
        ctx.stroke();
      }
    }

    // Eye wrinkles (crow's feet)
    if (features.age > 35) {
      const eyeSpacing = size * 0.15;
      for (const offset of [-eyeSpacing, eyeSpacing]) {
        const eyeX = centerX + offset;
        for (let i = 0; i < 3; i++) {
          const angle = 0.3 + i * 0.2;
          ctx.beginPath();
          ctx.moveTo(eyeX, centerY - size * 0.1);
          ctx.lineTo(eyeX + Math.cos(angle) * size * 0.08, centerY - size * 0.1 + Math.sin(angle) * size * 0.08);
          ctx.stroke();
        }
      }
    }

    // Mouth wrinkles
    if (features.age > 50) {
      const mouthY = centerY + size * 0.22;
      for (let i = 0; i < 2; i++) {
        const y = mouthY + size * 0.1 + i * 2;
        ctx.beginPath();
        ctx.moveTo(centerX - size * 0.15, y);
        ctx.quadraticCurveTo(centerX, y - 1, centerX + size * 0.15, y);
        ctx.stroke();
      }
    }
  }

  /**
   * Draw advanced collar with detail
   */
  protected drawCollarAdvanced(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const shoulderY = centerY + headRadius * 0.9;
    const shoulderWidth = size * 0.65;

    // Shirt base
    const shirtColor = { r: 55, g: 55, b: 65 };
    ctx.fillStyle = `rgb(${shirtColor.r}, ${shirtColor.g}, ${shirtColor.b})`;
    ctx.fillRect(centerX - shoulderWidth / 2, shoulderY, shoulderWidth, size - shoulderY);

    // Shirt shadow
    const shirtShadow = this.darken(shirtColor, 0.2);
    ctx.fillStyle = `rgb(${shirtShadow.r}, ${shirtShadow.g}, ${shirtShadow.b})`;
    ctx.fillRect(centerX - shoulderWidth / 2, shoulderY, shoulderWidth, 3);

    // Collar
    const collarColor = { r: 45, g: 45, b: 55 };
    ctx.fillStyle = `rgb(${collarColor.r}, ${collarColor.g}, ${collarColor.b})`;
    ctx.beginPath();
    ctx.moveTo(centerX - shoulderWidth / 2, shoulderY);
    ctx.lineTo(centerX - size * 0.08, shoulderY + size * 0.06);
    ctx.lineTo(centerX, shoulderY + size * 0.04);
    ctx.lineTo(centerX + size * 0.08, shoulderY + size * 0.06);
    ctx.lineTo(centerX + shoulderWidth / 2, shoulderY);
    ctx.closePath();
    ctx.fill();

    // Collar highlight
    const collarHighlight = this.lighten(collarColor, 0.2);
    ctx.strokeStyle = `rgb(${collarHighlight.r}, ${collarHighlight.g}, ${collarHighlight.b})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(centerX - size * 0.08, shoulderY + size * 0.06);
    ctx.lineTo(centerX, shoulderY + size * 0.04);
    ctx.lineTo(centerX + size * 0.08, shoulderY + size * 0.06);
    ctx.stroke();
  }

  /**
   * Apply advanced lighting with multiple light sources
   */
  protected applyAdvancedLighting(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const baseColor = features.skinTone;

    switch (features.lighting) {
      case 'overhead':
        // Strong overhead light with rim lighting
        const overheadGradient = ctx.createRadialGradient(
          centerX, centerY - headRadius * 0.5, 0,
          centerX, centerY, headRadius * 2.5
        );
        const highlight = this.lighten(baseColor, 0.25);
        const shadow = this.darken(baseColor, 0.35);
        overheadGradient.addColorStop(0, `rgba(${highlight.r}, ${highlight.g}, ${highlight.b}, 0.4)`);
        overheadGradient.addColorStop(0.5, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0)`);
        overheadGradient.addColorStop(1, `rgba(${shadow.r}, ${shadow.g}, ${shadow.b}, 0.5)`);
        ctx.fillStyle = overheadGradient;
        ctx.fillRect(0, 0, size, size);
        break;

      case 'side':
        // Dramatic side lighting with fill light
        const sideGradient = ctx.createLinearGradient(0, centerY, size, centerY);
        const sideHighlight = this.lighten(baseColor, 0.3);
        const sideShadow = this.darken(baseColor, 0.4);
        sideGradient.addColorStop(0, `rgba(${sideHighlight.r}, ${sideHighlight.g}, ${sideHighlight.b}, 0.5)`);
        sideGradient.addColorStop(0.5, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0)`);
        sideGradient.addColorStop(1, `rgba(${sideShadow.r}, ${sideShadow.g}, ${sideShadow.b}, 0.6)`);
        ctx.fillStyle = sideGradient;
        ctx.fillRect(0, 0, size, size);
        
        // Rim light on dark side
        const rimGradient = ctx.createLinearGradient(size * 0.7, 0, size, 0);
        rimGradient.addColorStop(0, `rgba(${Math.min(255, baseColor.r + 40)}, ${Math.min(255, baseColor.g + 40)}, ${Math.min(255, baseColor.b + 40)}, 0.2)`);
        rimGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rimGradient;
        ctx.fillRect(0, 0, size, size);
        break;

      case 'front':
        // Even front lighting with subtle depth
        const frontGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, headRadius * 2);
        const frontHighlight = this.lighten(baseColor, 0.15);
        const frontShadow = this.darken(baseColor, 0.2);
        frontGradient.addColorStop(0, `rgba(${frontHighlight.r}, ${frontHighlight.g}, ${frontHighlight.b}, 0.3)`);
        frontGradient.addColorStop(1, `rgba(${frontShadow.r}, ${frontShadow.g}, ${frontShadow.b}, 0.3)`);
        ctx.fillStyle = frontGradient;
        ctx.fillRect(0, 0, size, size);
        break;
    }
  }

  /**
   * Apply ambient occlusion for depth
   */
  protected applyAmbientOcclusion(ctx: CanvasRenderingContext2D, size: number, features: AdvancedFeatures): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const headRadius = size * 0.38;
    const aoColor = { r: 0, g: 0, b: 0 };

    // AO around head edges
    const aoGradient = ctx.createRadialGradient(centerX, centerY, headRadius * 0.9, centerX, centerY, headRadius * 1.1);
    aoGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    aoGradient.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
    ctx.fillStyle = aoGradient;
    ctx.fillRect(0, 0, size, size);

    // AO under chin
    const chinAO = ctx.createRadialGradient(centerX, centerY + headRadius * 0.7, 0, centerX, centerY + headRadius * 0.7, headRadius * 0.3);
    chinAO.addColorStop(0, 'rgba(0, 0, 0, 0.2)');
    chinAO.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = chinAO;
    ctx.fillRect(0, 0, size, size);
  }
}
