/**
 * ScenePanelCanvas - React component wrapper for pixel-rendered scene
 * Integrates PixelRenderer and SceneRenderer into React lifecycle
 */

import React, { useEffect, useRef, useState } from 'react';
import { PixelRenderer } from '@/rendering/PixelRenderer';
import { SceneRenderer } from '@/scenes/SceneRenderer';
import type { SceneStateType } from '@/scenes/types';

interface ScenePanelCanvasProps {
  fearLevel: number;
  sceneState: SceneStateType;
  isRecording: boolean;
  subjectPresent: boolean;
  width?: number;
  height?: number;
  scale?: number;
  /** Toggle to disable post-processing for debugging */
  debugMode?: boolean;
}

export default function ScenePanelCanvas({
  fearLevel,
  sceneState,
  isRecording,
  subjectPresent,
  width = 320,
  height = 200,
  scale = 2,
  debugMode = false
}: ScenePanelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<PixelRenderer | null>(null);
  const sceneRendererRef = useRef<SceneRenderer | null>(null);
  const animationFrameRef = useRef<number>();
  const [lastTimeRef] = useState({ value: performance.now() });

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize renderer
    const renderer = new PixelRenderer(canvasRef.current, {
      bufferWidth: width,
      bufferHeight: height,
      scale,
      crtEnabled: !debugMode,
      noiseEnabled: !debugMode,
      chromaticAberrationEnabled: !debugMode,
      ditheringEnabled: !debugMode,
      vignetteEnabled: !debugMode,
      seed: 42 // Deterministic seed
    });

    const sceneRenderer = new SceneRenderer(renderer);

    rendererRef.current = renderer;
    sceneRendererRef.current = sceneRenderer;

    // Animation loop
    let running = true;
    const animate = (currentTime: number) => {
      if (!running) return;

      const deltaTime = (currentTime - lastTimeRef.value) / 1000;
      lastTimeRef.value = currentTime;

      if (sceneRendererRef.current && rendererRef.current) {
        sceneRendererRef.current.render(
          {
            fearLevel,
            state: sceneState,
            isRecording,
            subjectPresent
          },
          deltaTime
        );
        rendererRef.current.render();
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [width, height, scale, debugMode]);

  // Update when props change
  useEffect(() => {
    if (sceneRendererRef.current && rendererRef.current) {
      sceneRendererRef.current.render(
        {
          fearLevel,
          state: sceneState,
          isRecording,
          subjectPresent
        },
        0
      );
      rendererRef.current.render();
    }
  }, [fearLevel, sceneState, isRecording, subjectPresent]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        imageRendering: 'pixelated',
        imageRendering: 'crisp-edges'
      }}
    />
  );
}

