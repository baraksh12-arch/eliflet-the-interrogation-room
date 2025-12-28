/**
 * Elite Animated Portrait Generator - GBA-Level Quality
 * Features:
 * - GBA-style 16-color palettes
 * - Real-time animations (blinking, breathing, micro-expressions)
 * - Stress and story reactivity
 * - Dynamic color shifts based on emotion
 * - Makes characters feel alive
 */

import { PortraitGenerator } from './PortraitGenerator';
import type { PortraitConfig, StoryContext, AnimationState } from './types';
import { generateGBAPalette, quantizeToGBAPalette, applyStressColorShift } from './GBAColorPalette';
import { RealisticHeadRenderer, type RealisticHeadFeatures } from './RealisticHeadRenderer';
import { ProfessionalPixelPortrait, type ProfessionalPortraitFeatures } from './ProfessionalPixelPortrait';
import type { Color } from '../rendering/types';

export class AnimatedPortraitGenerator extends PortraitGenerator {
  private animationState: AnimationState;
  private gbaPalette: Color[] | null = null;
  private lastConfig: PortraitConfig | null = null;

  constructor() {
    super();
    this.animationState = {
      blinkPhase: 0,
      breathPhase: 0,
      microExpressionPhase: 0,
      eyeOffsetX: 0,
      eyeOffsetY: 0,
      sweatDrops: [],
      tears: [],
      time: 0
    };
  }

  /**
   * Update animation state
   */
  updateAnimation(deltaTime: number, config: PortraitConfig): void {
    this.animationState.time += deltaTime;

    // Blinking animation (every 2-4 seconds) - more visible
    const blinkInterval = 2.5 + (Math.sin(this.animationState.time * 0.5) * 0.5 + 0.5) * 1.5;
    const blinkTime = this.animationState.time % blinkInterval;
    if (blinkTime < 0.2) {
      // Blink closing
      this.animationState.blinkPhase = blinkTime / 0.2;
    } else if (blinkTime < 0.25) {
      // Eyes closed
      this.animationState.blinkPhase = 0;
    } else if (blinkTime < 0.3) {
      // Blink opening
      this.animationState.blinkPhase = (blinkTime - 0.25) / 0.05;
    } else {
      // Eyes open
      this.animationState.blinkPhase = 1;
    }

    // Breathing animation (more noticeable chest movement)
    this.animationState.breathPhase = (Math.sin(this.animationState.time * 1.2) + 1) / 2;

    // Micro-expressions (subtle facial movements) - enhanced
    this.animationState.microExpressionPhase = Math.sin(this.animationState.time * 0.6) * 0.5 + 0.5;

    // Eye movement (more noticeable tracking/wandering)
    this.animationState.eyeOffsetX = Math.sin(this.animationState.time * 0.25) * 1.2;
    this.animationState.eyeOffsetY = Math.cos(this.animationState.time * 0.35) * 0.8;

    // Stress-based effects
    const stressLevel = config.stressLevel || 0;
    const fearLevel = config.fearLevel || 0;

    // Sweat drops (high stress)
    if (stressLevel > 60) {
      if (this.animationState.sweatDrops.length < 5 && Math.random() < 0.02) {
        this.animationState.sweatDrops.push({
          x: 0.3 + Math.random() * 0.4,
          y: 0.2 + Math.random() * 0.2,
          phase: 0
        });
      }
      this.animationState.sweatDrops = this.animationState.sweatDrops.map(drop => ({
        ...drop,
        phase: drop.phase + deltaTime * 2,
        y: drop.y + deltaTime * 0.3
      })).filter(drop => drop.phase < 1 && drop.y < 0.8);
    } else {
      this.animationState.sweatDrops = [];
    }

    // Tears (high fear + stress)
    if (fearLevel > 70 && stressLevel > 70) {
      if (this.animationState.tears.length < 3 && Math.random() < 0.01) {
        this.animationState.tears.push({
          x: 0.4 + Math.random() * 0.2,
          y: 0.25,
          phase: 0
        });
      }
      this.animationState.tears = this.animationState.tears.map(tear => ({
        ...tear,
        phase: tear.phase + deltaTime * 1.5,
        y: tear.y + deltaTime * 0.4
      })).filter(tear => tear.phase < 1 && tear.y < 0.9);
    } else {
      this.animationState.tears = [];
    }
  }

  /**
   * Determine expression from config and story context
   */
  private determineExpression(config: PortraitConfig): string {
    const stressLevel = config.stressLevel || 0;
    const fearLevel = config.fearLevel || 0;
    const context = config.storyContext;

    // Story-driven expressions take priority
    if (context?.isBreaking) return 'broken';
    if (context?.justConfronted && stressLevel > 60) return 'defiant';
    if (context?.evidenceShown && fearLevel > 50) return 'terrified';
    if (context?.isLying) return 'guarded';

    // Stress/fear-based expressions
    if (fearLevel > 80) return 'terrified';
    if (fearLevel > 60 || (stressLevel > 70 && fearLevel > 40)) return 'stressed';
    if (stressLevel > 50) return 'anxious';
    if (fearLevel > 40) return 'guarded';

    return config.expression || 'neutral';
  }

  /**
   * Generate portrait with animations and reactivity
   */
  generateAnimatedToContext(
    ctx: CanvasRenderingContext2D,
    config: PortraitConfig,
    deltaTime: number = 0
  ): void {
    // Update animations
    this.updateAnimation(deltaTime, config);

    // Determine actual expression from context
    const actualExpression = this.determineExpression(config) as any;
    const enhancedConfig = {
      ...config,
      expression: actualExpression
    };

    // Generate base portrait
    const size = config.size;
    let baseFeatures = this.generateAdvancedFeatures(enhancedConfig);
    
    // Special handling for "eliflet" seed: Generic bald white man
    if (config.seed === 'eliflet') {
      baseFeatures = {
        ...baseFeatures,
        hairStyle: 'bald', // Bald
        skinTone: { r: 195, g: 165, b: 145 }, // Light/white skin tone
        headShape: 'oval', // More realistic oval shape
        age: 40, // Middle-aged
        jawline: 'medium', // Average jawline
        cheekboneHeight: 'medium', // Average cheekbones
        eyebrowThickness: 'medium', // Medium eyebrows
        facialHair: 'none', // Clean-shaven
        eyeBags: false, // No eye bags
        wrinkles: 'light' // Light wrinkles for realism
      };
    }

    // Apply stress color shifts
    const stressLevel = config.stressLevel || 0;
    const fearLevel = config.fearLevel || 0;
    const adjustedSkinTone = applyStressColorShift(baseFeatures.skinTone, stressLevel, fearLevel);

    // Generate GBA palette if needed
    if (!this.gbaPalette || this.lastConfig?.seed !== config.seed) {
      const baseColors = [
        adjustedSkinTone,
        baseFeatures.hairColor,
        baseFeatures.eyeColor,
        { r: 245, g: 245, b: 250 }, // Eye white
        { r: 20, g: 20, b: 25 },    // Pupil
        { r: 140, g: 100, b: 100 }, // Lip
        { r: 55, g: 55, b: 65 },    // Shirt
        { r: 45, g: 45, b: 55 }     // Collar
      ];
      this.gbaPalette = generateGBAPalette(baseColors);
      this.lastConfig = { ...config };
    }

    // Clear canvas
    ctx.fillStyle = `rgb(${adjustedSkinTone.r}, ${adjustedSkinTone.g}, ${adjustedSkinTone.b})`;
    ctx.fillRect(0, 0, size, size);

    // Draw portrait with animations
    this.drawAnimatedPortrait(ctx, size, {
      ...baseFeatures,
      skinTone: adjustedSkinTone
    }, enhancedConfig);
  }

  /**
   * Draw portrait with all animations and effects - REALISTIC VERSION
   */
  private drawAnimatedPortrait(
    ctx: CanvasRenderingContext2D,
    size: number,
    features: any,
    config: PortraitConfig
  ): void {
    const stressLevel = config.stressLevel || 0;
    const fearLevel = config.fearLevel || 0;
    const expression = this.determineExpression(config);

    // Breathing offset (more noticeable vertical movement)
    const breathOffset = (this.animationState.breathPhase - 0.5) * 1.2;

    ctx.save();
    ctx.translate(0, breathOffset);

    // Use professional pixel art renderer for museum-quality results
    // Ensure clean-shaven, no beard
    const professionalFeatures: ProfessionalPortraitFeatures = {
      skinTone: features.skinTone,
      eyeColor: features.eyeColor || { r: 75, g: 55, b: 35 }, // Default brown eyes
      age: features.age || 35,
      expression: 'calm'
    };

    // Draw professional pixel art portrait
    ProfessionalPixelPortrait.render(ctx, size, professionalFeatures);
    
    // Apply subtle animations (blinking only, keep it professional)
    const centerX = size / 2;
    const centerY = size / 2;
    const headWidth = size * 0.75; // Match new renderer
    const headTop = centerY - size * 0.42;
    const headBottom = centerY + size * 0.28;
    const headHeight = headBottom - headTop;
    const eyeY = centerY; // Eyes are at center
    const eyeSpacing = headWidth * 0.16; // Match new renderer
    const eyeWidth = headWidth * 0.32; // Match new renderer
    
    // Only draw closed eyes during actual blink
    if (this.animationState.blinkPhase > 0.3 && this.animationState.blinkPhase < 0.7) {
      // Draw closed eyes during blink (subtle line)
      ctx.fillStyle = `rgb(${features.skinTone.r}, ${features.skinTone.g}, ${features.skinTone.b})`;
      ctx.strokeStyle = `rgb(${Math.max(0, features.skinTone.r - 40)}, ${Math.max(0, features.skinTone.g - 35)}, ${Math.max(0, features.skinTone.b - 30)})`;
      ctx.lineWidth = 2;
      for (const offset of [-eyeSpacing, eyeSpacing]) {
        const eyeX = centerX + offset;
        ctx.beginPath();
        ctx.moveTo(eyeX - eyeWidth * 0.34, eyeY);
        ctx.quadraticCurveTo(eyeX, eyeY - 1, eyeX + eyeWidth * 0.34, eyeY);
        ctx.stroke();
      }
    }

    // Add stress effects on top
    if (stressLevel > 60) {
      this.drawSweat(ctx, size);
    }
    if (fearLevel > 70 && stressLevel > 70) {
      this.drawTears(ctx, size);
    }

    // Draw collar
    this.drawCollarAdvanced(ctx, size, features);

    ctx.restore();

    // Apply GBA color quantization
    this.applyGBAColorQuantization(ctx, size);
  }

  /**
   * Draw animated eyes with blinking and movement
   */
  private drawAnimatedEyes(
    ctx: CanvasRenderingContext2D,
    size: number,
    features: any,
    config: PortraitConfig
  ): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const eyeSpacing = size * 0.15;
    const eyeY = centerY - size * 0.1;
    const baseEyeSize = size * 0.09;
    
    const stressLevel = config.stressLevel || 0;
    const fearLevel = config.fearLevel || 0;
    const expression = config.expression;

    // Expression-based eye modifications
    let eyeWidth = baseEyeSize;
    let eyeHeight = baseEyeSize;
    let eyeOpenness = 1;

    if (expression === 'terrified' || expression === 'stressed') {
      eyeWidth = baseEyeSize * 1.5;
      eyeHeight = baseEyeSize * 1.2;
    } else if (expression === 'guarded' || expression === 'cold') {
      eyeHeight = baseEyeSize * 0.6;
    } else if (expression === 'broken') {
      eyeHeight = baseEyeSize * 0.7;
      eyeOpenness = 0.8;
    }

    // Blinking
    if (this.animationState.blinkPhase < 0.3) {
      eyeOpenness = Math.max(0.1, this.animationState.blinkPhase / 0.3);
    } else if (this.animationState.blinkPhase > 0.7) {
      eyeOpenness = Math.max(0.1, (1 - this.animationState.blinkPhase) / 0.3);
    }

    eyeHeight *= eyeOpenness;

    const eyeColor = features.eyeColor;
    const skinTone = features.skinTone;

    // Draw both eyes
    for (const offset of [-eyeSpacing, eyeSpacing]) {
      const eyeX = centerX + offset + this.animationState.eyeOffsetX;
      const eyeYPos = eyeY + this.animationState.eyeOffsetY;
      
      // Eye socket shadow
      const socketShadow = this.darken(skinTone, 0.15);
      ctx.fillStyle = `rgb(${socketShadow.r}, ${socketShadow.g}, ${socketShadow.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos, eyeWidth * 0.6, eyeHeight * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eye white (only if open enough)
      if (eyeOpenness > 0.3) {
        ctx.fillStyle = 'rgb(245, 245, 250)';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeYPos, eyeWidth * 0.5, eyeHeight * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Iris (dilated when scared)
        const irisSize = (fearLevel > 60) ? eyeWidth * 0.3 : eyeWidth * 0.25;
        ctx.fillStyle = `rgb(${eyeColor.r}, ${eyeColor.g}, ${eyeColor.b})`;
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, irisSize, 0, Math.PI * 2);
        ctx.fill();

        // Iris highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(eyeX - eyeWidth * 0.1, eyeYPos - eyeHeight * 0.1, eyeWidth * 0.1, 0, Math.PI * 2);
        ctx.fill();

        // Pupil (dilated when scared)
        const pupilSize = (fearLevel > 60) ? eyeWidth * 0.18 : eyeWidth * 0.15;
        ctx.fillStyle = 'rgb(20, 20, 25)';
        ctx.beginPath();
        ctx.arc(eyeX, eyeYPos, pupilSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // Eyelid
      const eyelidColor = this.darken(skinTone, 0.1);
      ctx.fillStyle = `rgb(${eyelidColor.r}, ${eyelidColor.g}, ${eyelidColor.b})`;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeYPos - eyeHeight * 0.3, eyeWidth * 0.55, eyeHeight * 0.15 * (1 - eyeOpenness), 0, 0, Math.PI);
      ctx.fill();
    }

    // Eye bags (more pronounced when stressed)
    if (features.eyeBags || stressLevel > 50) {
      const bagIntensity = Math.min(1, (stressLevel - 50) / 50);
      const bagColor = this.darken(skinTone, 0.25 + bagIntensity * 0.1);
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
   * Draw animated mouth with micro-expressions
   */
  private drawAnimatedMouth(
    ctx: CanvasRenderingContext2D,
    size: number,
    features: any,
    config: PortraitConfig
  ): void {
    const centerX = size / 2;
    const centerY = size / 2;
    const mouthY = centerY + size * 0.22;
    const expression = config.expression;
    const stressLevel = config.stressLevel || 0;

    // Micro-expression offset
    const microOffset = (this.animationState.microExpressionPhase - 0.5) * 0.3;
    const actualMouthY = mouthY + microOffset;

    let mouthWidth = size * 0.13;
    const mouthHeight = size * 0.05;

    // Expression-based mouth modifications
    if (expression === 'terrified' || expression === 'stressed') {
      mouthWidth = size * 0.15;
    } else if (expression === 'guarded' || expression === 'cold') {
      mouthWidth = size * 0.09;
    } else if (expression === 'broken') {
      mouthWidth = size * 0.11;
    }

    // Trembling when stressed
    const tremble = stressLevel > 70 ? (Math.sin(this.animationState.time * 20) * 0.5) : 0;
    const actualMouthX = centerX + tremble;

    const lipColor = expression === 'cold' ? { r: 100, g: 80, b: 80 } : 
                     expression === 'broken' ? { r: 120, g: 100, b: 100 } :
                     { r: 140, g: 100, b: 100 };
    const lipShadow = this.darken(lipColor, 0.3);

    // Upper lip
    ctx.fillStyle = `rgb(${lipColor.r}, ${lipColor.g}, ${lipColor.b})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - mouthWidth / 2, actualMouthY);
    ctx.quadraticCurveTo(actualMouthX, actualMouthY - mouthHeight * 0.3, actualMouthX + mouthWidth / 2, actualMouthY);
    ctx.lineTo(actualMouthX + mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.quadraticCurveTo(actualMouthX, actualMouthY + mouthHeight * 0.2, actualMouthX - mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.closePath();
    ctx.fill();

    // Lower lip
    ctx.fillStyle = `rgb(${Math.min(255, lipColor.r + 20)}, ${Math.min(255, lipColor.g + 15)}, ${Math.min(255, lipColor.b + 15)})`;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.quadraticCurveTo(actualMouthX, actualMouthY + mouthHeight * 1.2, actualMouthX + mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.lineTo(actualMouthX + mouthWidth / 2, actualMouthY + mouthHeight);
    ctx.quadraticCurveTo(actualMouthX, actualMouthY + mouthHeight * 0.7, actualMouthX - mouthWidth / 2, actualMouthY + mouthHeight);
    ctx.closePath();
    ctx.fill();

    // Mouth line
    ctx.strokeStyle = `rgb(${lipShadow.r}, ${lipShadow.g}, ${lipShadow.b})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(actualMouthX - mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.quadraticCurveTo(actualMouthX, actualMouthY + mouthHeight * 0.7, actualMouthX + mouthWidth / 2, actualMouthY + mouthHeight * 0.5);
    ctx.stroke();
  }

  /**
   * Draw sweat drops
   */
  private drawSweat(ctx: CanvasRenderingContext2D, size: number): void {
    const skinTone = { r: 200, g: 200, b: 220 };
    ctx.fillStyle = `rgba(${skinTone.r}, ${skinTone.g}, ${skinTone.b}, 0.7)`;

    for (const drop of this.animationState.sweatDrops) {
      const x = drop.x * size;
      const y = drop.y * size;
      const sizeDrop = 2 + drop.phase * 1;
      
      ctx.beginPath();
      ctx.arc(x, y, sizeDrop, 0, Math.PI * 2);
      ctx.fill();
      
      // Trail
      ctx.beginPath();
      ctx.moveTo(x, y - sizeDrop);
      ctx.lineTo(x, y - sizeDrop - 3);
      ctx.stroke();
    }
  }

  /**
   * Draw tears
   */
  private drawTears(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = 'rgba(200, 220, 255, 0.8)';
    ctx.strokeStyle = 'rgba(180, 200, 255, 0.6)';

    for (const tear of this.animationState.tears) {
      const x = tear.x * size;
      const y = tear.y * size;
      const tearSize = 1 + tear.phase * 2;
      
      ctx.beginPath();
      ctx.ellipse(x, y, tearSize, tearSize * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  /**
   * Apply GBA color quantization to final image
   */
  private applyGBAColorQuantization(ctx: CanvasRenderingContext2D, size: number): void {
    if (!this.gbaPalette) return;

    const imageData = ctx.getImageData(0, 0, size, size);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const color: Color = {
        r: data[i],
        g: data[i + 1],
        b: data[i + 2]
      };

      const quantized = quantizeToGBAPalette(color, this.gbaPalette);
      data[i] = quantized.r;
      data[i + 1] = quantized.g;
      data[i + 2] = quantized.b;
    }

    ctx.putImageData(imageData, 0, 0);
  }
}

