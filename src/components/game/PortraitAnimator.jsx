/**
 * PortraitAnimator - Elite Game Boy Color Portrait Animation Component
 * 
 * Features:
 * - Pixel-perfect canvas rendering (no smoothing)
 * - Idle loop animation
 * - Random blink animation
 * - Talk animation when isTalking is true
 * - Look left/right animation
 * - Sprite sheet based frame system
 * 
 * Usage Example:
 * ```jsx
 * import PortraitAnimator from '@/components/game/PortraitAnimator';
 * 
 * function MyComponent() {
 *   const [isTalking, setIsTalking] = useState(false);
 *   const [lookDir, setLookDir] = useState('C');
 * 
 *   return (
 *     <div>
 *       <PortraitAnimator
 *         scale={6}
 *         isTalking={isTalking}
 *         lookDir={lookDir}
 *         className="portrait-animator"
 *       />
 *       <button onClick={() => setIsTalking(!isTalking)}>
 *         {isTalking ? 'Stop Talking' : 'Start Talking'}
 *       </button>
 *       <button onClick={() => setLookDir(lookDir === 'L' ? 'C' : 'L')}>
 *         Look Left
 *       </button>
 *       <button onClick={() => setLookDir(lookDir === 'R' ? 'C' : 'R')}>
 *         Look Right
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */

import React, { useEffect, useRef, useState } from 'react';

const FRAME_WIDTH = 160;
const FRAME_HEIGHT = 144;
const SHEET_COLS = 4;
const SHEET_ROWS = 2;

// Frame indices in sprite sheet (4x2 grid)
const FRAME_INDICES = {
  IDLE: 0,      // Row 0, Col 0
  BLINK: 1,     // Row 0, Col 1
  BLINK2: 2,    // Row 0, Col 2
  TALK1: 3,     // Row 0, Col 3
  TALK2: 4,     // Row 1, Col 0
  TALK3: 5,     // Row 1, Col 1
  LOOKL: 6,     // Row 1, Col 2
  LOOKR: 7      // Row 1, Col 3
};

const IDLE_FPS = 8;
const BLINK_INTERVAL_MIN = 1500; // 1.5 seconds - very frequent
const BLINK_INTERVAL_MAX = 3000; // 3 seconds - very frequent
const TALK_FPS = 12;

export default function PortraitAnimator({
  scale = 6,
  isTalking = false,
  lookDir = 'C', // 'L' | 'R' | 'C'
  className = '',
  spriteSheetPath = '/assets/Portraits/bald_gbc_sheet.png' // Can also use import: import sheet from '@/assets/Portraits/bald_gbc_sheet.png'
}) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const animationFrameRef = useRef(null);
  const lastFrameTimeRef = useRef(0);
  const blinkTimerRef = useRef(null);
  const nextBlinkTimeRef = useRef(0);
  
  const [isBlinking, setIsBlinking] = useState(false);
  const [talkFrameIndex, setTalkFrameIndex] = useState(0);
  const [blinkStartTime, setBlinkStartTime] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [autoEyePosition, setAutoEyePosition] = useState(0); // -1 (L), 0 (C), 1 (R)
  const [targetEyePosition, setTargetEyePosition] = useState(0);
  const [idleVariation, setIdleVariation] = useState(0); // For subtle idle variations
  const eyeMovementTimerRef = useRef(null);
  const eyeInterpolationRef = useRef(null);
  const currentEyePosRef = useRef(0);
  const idleVariationTimerRef = useRef(null);

  // Load sprite sheet image
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      console.log('Sprite sheet loaded:', spriteSheetPath);
    };
    img.onerror = (error) => {
      console.error('Failed to load sprite sheet:', spriteSheetPath, error);
      setImageLoaded(false);
    };
    img.src = spriteSheetPath;
  }, [spriteSheetPath]);

  // Calculate frame position in sprite sheet
  const getFramePosition = (frameIndex) => {
    const row = Math.floor(frameIndex / SHEET_COLS);
    const col = frameIndex % SHEET_COLS;
    return {
      sx: col * FRAME_WIDTH,
      sy: row * FRAME_HEIGHT
    };
  };

  // Smooth eye interpolation - continuously running
  useEffect(() => {
    if (isTalking) {
      // Quick return to center when talking
      const startPos = currentEyePosRef.current;
      const endPos = 0;
      const startTime = Date.now();
      const duration = 500; // Faster when talking
      
      const interpolate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = progress;
        const currentPos = startPos + (endPos - startPos) * eased;
        currentEyePosRef.current = currentPos;
        setAutoEyePosition(currentPos);
        
        if (progress < 1) {
          eyeInterpolationRef.current = requestAnimationFrame(interpolate);
        } else {
          currentEyePosRef.current = endPos;
          setAutoEyePosition(endPos);
        }
      };
      
      if (Math.abs(startPos - endPos) > 0.01) {
        eyeInterpolationRef.current = requestAnimationFrame(interpolate);
      }
      return;
    }
    
    let startTime = Date.now();
    let startPos = currentEyePosRef.current;
    let endPos = targetEyePosition;
    const duration = 1000; // Faster for more visible movement
    
    const interpolate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease in-out for smooth movement
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      const currentPos = startPos + (endPos - startPos) * eased;
      currentEyePosRef.current = currentPos;
      setAutoEyePosition(currentPos);
      
      if (progress < 1) {
        eyeInterpolationRef.current = requestAnimationFrame(interpolate);
      } else {
        currentEyePosRef.current = endPos;
        setAutoEyePosition(endPos);
        // Check if target changed and continue interpolating
        if (Math.abs(endPos - targetEyePosition) > 0.01) {
          startTime = Date.now();
          startPos = endPos;
          endPos = targetEyePosition;
          eyeInterpolationRef.current = requestAnimationFrame(interpolate);
        }
      }
    };
    
    if (Math.abs(startPos - endPos) > 0.01) {
      eyeInterpolationRef.current = requestAnimationFrame(interpolate);
    }
    
    return () => {
      if (eyeInterpolationRef.current) {
        cancelAnimationFrame(eyeInterpolationRef.current);
      }
    };
  }, [targetEyePosition, isTalking]);

  // Automatic slow eye movement - always active and more frequent
  useEffect(() => {
    if (isTalking) {
      setTargetEyePosition(0); // Return to center when talking
      return;
    }
    
    // More extreme and frequent movements
    const eyeSequence = [0, -1, 0, 1, 0, -0.7, 0, 0.7, 0, -0.5, 0.5, 0]; // More varied and extreme
    let sequenceIndex = 0;
    
    const moveEyes = () => {
      if (!isTalking) {
        setTargetEyePosition(eyeSequence[sequenceIndex]);
        sequenceIndex = (sequenceIndex + 1) % eyeSequence.length;
      }
    };
    
    // Start immediately with first movement
    moveEyes();
    
    // Much more frequent - every 1-2.5 seconds
    eyeMovementTimerRef.current = setInterval(() => {
      moveEyes();
    }, 1000 + Math.random() * 1500);
    
    return () => {
      if (eyeMovementTimerRef.current) {
        clearInterval(eyeMovementTimerRef.current);
      }
    };
  }, [isTalking]);

  // Get current frame index based on state - use useCallback to avoid stale closures
  const getCurrentFrameIndex = React.useCallback(() => {
    // BLINK TAKES HIGHEST PRIORITY - must be checked first
    if (isBlinking && !isTalking) {
      const blinkElapsed = Date.now() - blinkStartTime;
      if (blinkElapsed < 150) {
        return FRAME_INDICES.BLINK;
      } else if (blinkElapsed < 300) {
        return FRAME_INDICES.BLINK2;
      } else {
        // Blink complete, reset state
        setIsBlinking(false);
        // Continue to check other animations
      }
    }
    
    // Talk animation takes next priority
    if (isTalking) {
      const talkFrames = [FRAME_INDICES.TALK1, FRAME_INDICES.TALK2, FRAME_INDICES.TALK3];
      return talkFrames[talkFrameIndex % talkFrames.length];
    }
    
    // Then eye movement/look direction
    let effectiveLookDir = lookDir;
    
    if (!isTalking) {
      // Blend fear-based direction with automatic eye movement
      const fearDirValue = lookDir === 'L' ? -1 : lookDir === 'R' ? 1 : 0;
      // Auto movement has very strong influence for visible movement
      const blended = fearDirValue * 0.2 + autoEyePosition * 0.8;
      
      // Very low threshold for extremely responsive eye movement
      if (blended < -0.08) {
        effectiveLookDir = 'L';
      } else if (blended > 0.08) {
        effectiveLookDir = 'R';
      } else {
        effectiveLookDir = 'C';
      }
    }
    
    // Look animations
    if (effectiveLookDir === 'L') {
      return FRAME_INDICES.LOOKL;
    }
    if (effectiveLookDir === 'R') {
      return FRAME_INDICES.LOOKR;
    }
    
    // Default: idle
    return FRAME_INDICES.IDLE;
  }, [lookDir, isBlinking, isTalking, talkFrameIndex, blinkStartTime, autoEyePosition]);

  // Schedule next blink - more natural and frequent
  const scheduleNextBlink = () => {
    if (blinkTimerRef.current) {
      clearTimeout(blinkTimerRef.current);
    }
    const delay = BLINK_INTERVAL_MIN + Math.random() * (BLINK_INTERVAL_MAX - BLINK_INTERVAL_MIN);
    nextBlinkTimeRef.current = Date.now() + delay;
    blinkTimerRef.current = setTimeout(() => {
      if (!isTalking) {
        const now = Date.now();
        setBlinkStartTime(now);
        setIsBlinking(true);
        // Auto-reset after blink completes
        setTimeout(() => {
          setIsBlinking(false);
        }, 300);
      }
      scheduleNextBlink();
    }, delay);
  };

  // Idle variation system - more pronounced movements to make it feel alive
  useEffect(() => {
    if (isTalking) {
      setIdleVariation(0);
      return;
    }

    const variations = [0, 0.3, -0.3, 0.2, -0.2, 0.15, -0.15, 0];
    let variationIndex = 0;

    const applyVariation = () => {
      if (!isTalking) {
        setIdleVariation(variations[variationIndex]);
        variationIndex = (variationIndex + 1) % variations.length;
      }
    };

    // Start immediately
    applyVariation();
    
    // More frequent - every 0.8-2 seconds
    idleVariationTimerRef.current = setInterval(() => {
      applyVariation();
    }, 800 + Math.random() * 1200);

    return () => {
      if (idleVariationTimerRef.current) {
        clearInterval(idleVariationTimerRef.current);
      }
    };
  }, [isTalking]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Disable image smoothing for pixel-perfect rendering
    ctx.imageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.mozImageSmoothingEnabled = false;
    ctx.msImageSmoothingEnabled = false;

    // Set canvas size
    const displayWidth = FRAME_WIDTH * scale;
    const displayHeight = FRAME_HEIGHT * scale;
    canvas.width = displayWidth;
    canvas.height = displayHeight;

    let lastTime = performance.now();
    let talkFrameCounter = 0;
    let talkLastUpdate = 0;

    const animate = (currentTime) => {
      if (!imageRef.current || !imageLoaded) {
        // Draw placeholder while loading
        ctx.fillStyle = 'rgb(30, 50, 30)'; // GBC dark background
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgb(100, 130, 80)'; // GBC medium
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Loading...', canvas.width / 2, canvas.height / 2);
        
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      // Update talk animation
      if (isTalking) {
        const talkDelta = currentTime - talkLastUpdate;
        if (talkDelta >= 1000 / TALK_FPS) {
          talkFrameCounter++;
          setTalkFrameIndex(talkFrameCounter);
          talkLastUpdate = currentTime;
        }
      } else {
        talkFrameCounter = 0;
        talkLastUpdate = currentTime;
      }

      // Get current frame - this will use the latest autoEyePosition
      // We call this every frame to ensure smooth eye movement
      const frameIndex = getCurrentFrameIndex();
      const { sx, sy } = getFramePosition(frameIndex);
      

      // Clear canvas
      ctx.fillStyle = 'rgb(30, 50, 30)'; // GBC dark background
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Apply more pronounced transformations for idle variation
      ctx.save();
      if (idleVariation !== 0 && !isTalking) {
        // More visible vertical offset for breathing effect
        ctx.translate(0, idleVariation * 4);
        // Subtle horizontal drift
        ctx.translate(idleVariation * 0.5, 0);
      }

      // Draw current frame
      try {
        ctx.drawImage(
          imageRef.current,
          sx, sy, FRAME_WIDTH, FRAME_HEIGHT, // Source rectangle
          0, 0, displayWidth, displayHeight  // Destination rectangle
        );
      } catch (error) {
        console.error('Error drawing frame:', error);
        // Draw error indicator
        ctx.fillStyle = 'rgb(139, 172, 15)'; // GBC medium green
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgb(15, 56, 15)'; // GBC darkest
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Error', canvas.width / 2, canvas.height / 2);
      }
      
      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    // Schedule first blink
    scheduleNextBlink();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (blinkTimerRef.current) {
        clearTimeout(blinkTimerRef.current);
      }
      if (eyeMovementTimerRef.current) {
        clearTimeout(eyeMovementTimerRef.current);
        clearInterval(eyeMovementTimerRef.current);
      }
      if (eyeInterpolationRef.current) {
        cancelAnimationFrame(eyeInterpolationRef.current);
      }
      if (idleVariationTimerRef.current) {
        clearInterval(idleVariationTimerRef.current);
      }
    };
  }, [isTalking, lookDir, isBlinking, talkFrameIndex, imageLoaded, scale, getCurrentFrameIndex, idleVariation]);

  return (
    <div className={className} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        style={{
          imageRendering: 'pixelated',
          imageRendering: 'crisp-edges',
          display: 'block',
          maxWidth: '100%',
          maxHeight: '100%',
          width: 'auto',
          height: 'auto'
        }}
      />
      {!imageLoaded && (
        <div style={{ position: 'absolute', color: 'rgb(100, 130, 80)', fontSize: '12px', fontFamily: 'monospace' }}>
          Loading...
        </div>
      )}
    </div>
  );
}

