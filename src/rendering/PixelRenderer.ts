/**
 * Core PixelRenderer class
 * Handles low-res buffer rendering, upscaling, and post-processing
 */

import type { RendererConfig, Color } from './types';
import { generatePalette, quantizeColor } from './palette';
import { ditherColor } from './dithering';
import {
  applyScanlines,
  applyNoise,
  applyChromaticAberration,
  applyVignette
} from './postProcessing';

export class PixelRenderer {
  private bufferCanvas: HTMLCanvasElement;
  private bufferCtx: CanvasRenderingContext2D;
  private outputCanvas: HTMLCanvasElement;
  private outputCtx: CanvasRenderingContext2D;
  private config: RendererConfig;
  private palette: ReturnType<typeof generatePalette>;
  private frameCount: number = 0;

  constructor(canvas: HTMLCanvasElement, config: Partial<RendererConfig> = {}) {
    this.outputCanvas = canvas;
    const ctx = this.outputCanvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Failed to get 2D context');
    }
    this.outputCtx = ctx;

    // Set defaults
    this.config = {
      bufferWidth: config.bufferWidth || 320,
      bufferHeight: config.bufferHeight || 200,
      scale: config.scale || 2,
      paletteSize: config.paletteSize || 24,
      crtEnabled: config.crtEnabled !== false,
      noiseEnabled: config.noiseEnabled !== false,
      chromaticAberrationEnabled: config.chromaticAberrationEnabled !== false,
      ditheringEnabled: config.ditheringEnabled !== false,
      vignetteEnabled: config.vignetteEnabled !== false,
      seed: config.seed || 0
    };

    // Create internal buffer
    this.bufferCanvas = document.createElement('canvas');
    this.bufferCanvas.width = this.config.bufferWidth;
    this.bufferCanvas.height = this.config.bufferHeight;
    const bufferCtx = this.bufferCanvas.getContext('2d', { alpha: false });
    if (!bufferCtx) {
      throw new Error('Failed to get buffer context');
    }
    this.bufferCtx = bufferCtx;

    // Generate palette
    this.palette = generatePalette(this.config.paletteSize, this.config.seed);

    // Set up output canvas size
    this.outputCanvas.width = this.config.bufferWidth * this.config.scale;
    this.outputCanvas.height = this.config.bufferHeight * this.config.scale;
    this.outputCanvas.style.imageRendering = 'pixelated';
    this.outputCanvas.style.imageRendering = 'crisp-edges';
  }

  /**
   * Get the internal buffer context for drawing
   */
  getContext(): CanvasRenderingContext2D {
    return this.bufferCtx;
  }

  /**
   * Get buffer dimensions
   */
  getBufferDimensions(): { width: number; height: number } {
    return {
      width: this.config.bufferWidth,
      height: this.config.bufferHeight
    };
  }

  /**
   * Set a pixel color (with quantization and dithering)
   */
  setPixel(x: number, y: number, color: Color): void {
    if (x < 0 || x >= this.config.bufferWidth || y < 0 || y >= this.config.bufferHeight) {
      return;
    }

    let finalColor = color;

    // Apply dithering if enabled
    if (this.config.ditheringEnabled) {
      const dithered = ditherColor(color.r, color.g, color.b, x, y, 8);
      finalColor = { r: dithered.r, g: dithered.g, b: dithered.b };
    }

    // Quantize to palette
    const quantized = quantizeColor(finalColor, this.palette);

    // Set pixel
    this.bufferCtx.fillStyle = `rgb(${quantized.r}, ${quantized.g}, ${quantized.b})`;
    this.bufferCtx.fillRect(x, y, 1, 1);
  }

  /**
   * Clear the buffer
   */
  clear(color: Color = { r: 11, g: 15, b: 13 }): void {
    this.bufferCtx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    this.bufferCtx.fillRect(0, 0, this.config.bufferWidth, this.config.bufferHeight);
  }

  /**
   * Render the buffer to output with post-processing
   */
  render(): void {
    // Get buffer image data
    const bufferImageData = this.bufferCtx.getImageData(
      0,
      0,
      this.config.bufferWidth,
      this.config.bufferHeight
    );

    // Apply post-processing effects
    if (this.config.crtEnabled) {
      applyScanlines(bufferImageData, 0.15, 2);
    }

    if (this.config.noiseEnabled) {
      applyNoise(bufferImageData, 0.05, this.config.seed, this.frameCount);
    }

    if (this.config.chromaticAberrationEnabled) {
      applyChromaticAberration(bufferImageData, 1, 0.3);
    }

    if (this.config.vignetteEnabled) {
      applyVignette(bufferImageData, 0.4, 0.7);
    }

    // Put processed data back to buffer
    this.bufferCtx.putImageData(bufferImageData, 0, 0);

    // Upscale to output canvas using nearest-neighbor
    this.outputCtx.imageSmoothingEnabled = false;
    this.outputCtx.drawImage(
      this.bufferCanvas,
      0,
      0,
      this.config.bufferWidth,
      this.config.bufferHeight,
      0,
      0,
      this.outputCanvas.width,
      this.outputCanvas.height
    );

    this.frameCount++;
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<RendererConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.paletteSize) {
      this.palette = generatePalette(this.config.paletteSize, this.config.seed);
    }
    if (config.bufferWidth || config.bufferHeight) {
      this.bufferCanvas.width = this.config.bufferWidth;
      this.bufferCanvas.height = this.config.bufferHeight;
    }
    if (config.scale) {
      this.outputCanvas.width = this.config.bufferWidth * this.config.scale;
      this.outputCanvas.height = this.config.bufferHeight * this.config.scale;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): RendererConfig {
    return { ...this.config };
  }
}

