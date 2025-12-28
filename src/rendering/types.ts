/**
 * Type definitions for the pixel rendering system
 */

export interface RendererConfig {
  /** Internal buffer width (default: 320) */
  bufferWidth: number;
  /** Internal buffer height (default: 200) */
  bufferHeight: number;
  /** Upscale factor (default: 2-3 for 60fps) */
  scale: number;
  /** Color palette size (16-32, default: 24) */
  paletteSize: number;
  /** Enable CRT scanlines */
  crtEnabled: boolean;
  /** Enable noise */
  noiseEnabled: boolean;
  /** Enable chromatic aberration */
  chromaticAberrationEnabled: boolean;
  /** Enable dithering */
  ditheringEnabled: boolean;
  /** Enable vignette */
  vignetteEnabled: boolean;
  /** Seed for deterministic rendering */
  seed: number;
}

export interface SceneState {
  type: 'NORMAL' | 'TENSE' | 'MAX_FEAR' | 'EMPTY_CHAIR' | 'CONFRONTATION' | 'SILENCE';
  fearLevel: number;
  timestamp: number;
}

export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface Palette {
  colors: Color[];
  size: number;
}

