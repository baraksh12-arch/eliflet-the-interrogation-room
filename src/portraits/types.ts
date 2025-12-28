/**
 * Portrait generation types
 */

export type ExpressionPreset = 'anxious' | 'guarded' | 'cold' | 'legal' | 'neutral' | 'stressed' | 'terrified' | 'defiant' | 'broken';

export interface PortraitConfig {
  seed: string;
  expression: ExpressionPreset;
  size: number; // 64 or 96
  /** Stress level 0-100, affects appearance */
  stressLevel?: number;
  /** Fear level 0-100, affects expression */
  fearLevel?: number;
  /** Story context for reactive expressions */
  storyContext?: StoryContext;
}

export interface StoryContext {
  /** Current stage in investigation */
  stage?: number;
  /** Recent confrontation happened */
  justConfronted?: boolean;
  /** Evidence presented */
  evidenceShown?: boolean;
  /** Character is lying */
  isLying?: boolean;
  /** Character is breaking */
  isBreaking?: boolean;
}

export interface PortraitFeatures {
  headShape: 'round' | 'oval' | 'square' | 'angular';
  hairStyle: 'short' | 'medium' | 'long' | 'bald' | 'receding';
  hairColor: { r: number; g: number; b: number };
  eyeColor: { r: number; g: number; b: number };
  eyeShape: 'normal' | 'narrow' | 'wide' | 'squint';
  noseType: 'normal' | 'wide' | 'narrow' | 'prominent';
  mouthType: 'normal' | 'thin' | 'wide' | 'downturned';
  skinTone: { r: number; g: number; b: number };
  lighting: 'overhead' | 'side' | 'front';
}

export interface AnimationState {
  /** Blink animation phase 0-1 */
  blinkPhase: number;
  /** Breathing animation phase 0-1 */
  breathPhase: number;
  /** Micro-expression phase 0-1 */
  microExpressionPhase: number;
  /** Eye movement offset */
  eyeOffsetX: number;
  eyeOffsetY: number;
  /** Sweat drops */
  sweatDrops: Array<{ x: number; y: number; phase: number }>;
  /** Tears */
  tears: Array<{ x: number; y: number; phase: number }>;
  /** Time for animations */
  time: number;
}
