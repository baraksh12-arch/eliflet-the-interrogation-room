/**
 * PortraitCanvas - React component for displaying animated, reactive portraits
 * GBA-level quality with real-time animations and story reactivity
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatedPortraitGenerator } from '@/portraits/AnimatedPortraitGenerator';
import type { PortraitConfig, StoryContext } from '@/portraits/types';
import { applyGBPaletteToImageData } from '@/portraits/GameBoyColorPalette';

interface PortraitCanvasProps {
  seed: string;
  expression?: PortraitConfig['expression'];
  size?: number;
  className?: string;
  /** Stress level 0-100 */
  stressLevel?: number;
  /** Fear level 0-100 */
  fearLevel?: number;
  /** Story context for reactive expressions */
  storyContext?: StoryContext;
}

export default function PortraitCanvas({
  seed,
  expression = 'neutral',
  size = 96,
  className = '',
  stressLevel = 0,
  fearLevel = 0,
  storyContext
}: PortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const generatorRef = useRef<AnimatedPortraitGenerator | null>(null);
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(performance.now());
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Initialize generator
    if (!generatorRef.current) {
      generatorRef.current = new AnimatedPortraitGenerator();
    }

    const generator = generatorRef.current;

    // Animation loop
    let running = true;
    const animate = (currentTime: number) => {
      if (!running || !canvasRef.current) return;

      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      const config: PortraitConfig = {
        seed,
        expression,
        size,
        stressLevel,
        fearLevel,
        storyContext
      };

      generator.generateAnimatedToContext(ctx, config, deltaTime);

      // Apply enhanced Game Boy Color effect (preserves colors but with GBC limitations)
      const imageData = ctx.getImageData(0, 0, size, size);
      applyEnhancedGBEffect(imageData);
      ctx.putImageData(imageData, 0, 0);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    setIsAnimating(true);

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setIsAnimating(false);
    };
  }, [seed, expression, size, stressLevel, fearLevel, JSON.stringify(storyContext)]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        imageRendering: 'pixelated',
        imageRendering: 'crisp-edges',
        display: 'block'
      }}
    />
  );
}

/**
 * Apply enhanced Game Boy Color effect
 * Uses limited palette but preserves portrait recognizability
 */
function applyEnhancedGBEffect(imageData: ImageData): void {
    const data = imageData.data;
    const width = imageData.width;
    const height = imageData.height;

    // Professional limited palette - preserves portrait quality
    // More colors for better recognition (12 colors)
    const gbcPalette = [
      { r: 195, g: 165, b: 145 }, // Light skin
      { r: 180, g: 150, b: 130 }, // Light-medium skin
      { r: 165, g: 135, b: 115 }, // Medium skin
      { r: 150, g: 120, b: 100 }, // Medium-dark skin
      { r: 135, g: 105, b: 85 },  // Dark skin
      { r: 100, g: 80, b: 60 },   // Darkest skin/shadow
      { r: 250, g: 250, b: 255 }, // Bright eye white
      { r: 55, g: 45, b: 25 },    // Brown eyes
      { r: 140, g: 100, b: 100 }, // Lips
      { r: 50, g: 50, b: 60 },    // Shirt
      { r: 20, g: 20, b: 25 },    // Dark outlines
      { r: 255, g: 255, b: 255 }  // Highlights
    ];

    // Quantize colors to nearest palette color with dithering
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // Find nearest palette color
        let minDist = Infinity;
        let closest = gbcPalette[0];
        
        for (const paletteColor of gbcPalette) {
          const dr = r - paletteColor.r;
          const dg = g - paletteColor.g;
          const db = b - paletteColor.b;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          
          if (dist < minDist) {
            minDist = dist;
            closest = paletteColor;
          }
        }

        // Apply subtle dithering for smoother transitions (less aggressive)
        const bayerValue = ((y % 4) * 4 + (x % 4)) % 16;
        const ditherThreshold = bayerValue / 16;
        const error = Math.sqrt((r - closest.r) ** 2 + (g - closest.g) ** 2 + (b - closest.b) ** 2);
        
        // Only dither if error is significant and threshold is high
        if (error > 50 && ditherThreshold > 0.7) {
          // Try second closest color for dithering
          let secondClosest = gbcPalette[0];
          let secondMinDist = Infinity;
          for (const paletteColor of gbcPalette) {
            if (paletteColor === closest) continue;
            const dr = r - paletteColor.r;
            const dg = g - paletteColor.g;
            const db = b - paletteColor.b;
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            if (dist < secondMinDist) {
              secondMinDist = dist;
              secondClosest = paletteColor;
            }
          }
          closest = secondClosest;
        }

        data[idx] = closest.r;
        data[idx + 1] = closest.g;
        data[idx + 2] = closest.b;
      }
    }
}
