/**
 * Game Boy Color Camera Component
 * Real-time camera feed with Game Boy Color graphics style
 * Pipeline: Camera → Grayscale → 4-color palette → Dithering → Pixelated upscale
 */

import React, { useEffect, useRef, useState } from 'react';
import { rgbToLuminance, mapToGBPalette } from '@/portraits/GameBoyColorPalette';

interface GameBoyCameraProps {
  width?: number;
  height?: number;
  internalWidth?: number;
  internalHeight?: number;
  className?: string;
}

export default function GameBoyCamera({
  width = 320,
  height = 288,
  internalWidth = 160,
  internalHeight = 144,
  className = ''
}: GameBoyCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const [isActive, setIsActive] = useState(false);
  const [ditherEnabled, setDitherEnabled] = useState(true);
  const [contrast, setContrast] = useState(1.0);
  const [brightness, setBrightness] = useState(0.0);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsActive(true);
        startProcessing();
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please allow camera permissions.');
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };


  // Process frame
  const processFrame = () => {
    const video = videoRef.current;
    const hiddenCanvas = hiddenCanvasRef.current;
    const outputCanvas = canvasRef.current;

    if (!video || !hiddenCanvas || !outputCanvas || !isActive) return;

    const hiddenCtx = hiddenCanvas.getContext('2d');
    const outputCtx = outputCanvas.getContext('2d');

    if (!hiddenCtx || !outputCtx) return;

    // Draw video to hidden canvas at internal resolution
    hiddenCtx.drawImage(video, 0, 0, internalWidth, internalHeight);

    // Get image data
    const imageData = hiddenCtx.getImageData(0, 0, internalWidth, internalHeight);
    const data = imageData.data;
    const outputData = outputCtx.createImageData(internalWidth, internalHeight);

    // Process each pixel
    for (let y = 0; y < internalHeight; y++) {
      for (let x = 0; x < internalWidth; x++) {
        const idx = (y * internalWidth + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // Convert to grayscale luminance
        const luminance = rgbToLuminance(r, g, b);

        // Map to Game Boy Color palette
        const gbColor = mapToGBPalette(luminance, x, y, ditherEnabled, contrast, brightness);

        // Set output pixel
        outputData.data[idx] = gbColor.r;
        outputData.data[idx + 1] = gbColor.g;
        outputData.data[idx + 2] = gbColor.b;
        outputData.data[idx + 3] = 255;
      }
    }

    // Put processed data to output canvas
    outputCtx.putImageData(outputData, 0, 0);
  };

  // Start processing loop
  const startProcessing = () => {
    const process = () => {
      if (isActive) {
        processFrame();
        animationFrameRef.current = requestAnimationFrame(process);
      }
    };
    animationFrameRef.current = requestAnimationFrame(process);
  };

  // Initialize hidden canvas
  useEffect(() => {
    if (hiddenCanvasRef.current) {
      hiddenCanvasRef.current.width = internalWidth;
      hiddenCanvasRef.current.height = internalHeight;
    }
  }, [internalWidth, internalHeight]);

  // Initialize output canvas
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = internalWidth;
      canvasRef.current.height = internalHeight;
    }
  }, [internalWidth, internalHeight]);

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Restart processing when settings change
  useEffect(() => {
    if (isActive) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      startProcessing();
    }
  }, [ditherEnabled, contrast, brightness, isActive]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {/* Hidden video element */}
      <video
        ref={videoRef}
        style={{ display: 'none' }}
        playsInline
        muted
      />

      {/* Hidden processing canvas */}
      <canvas
        ref={hiddenCanvasRef}
        style={{ display: 'none' }}
      />

      {/* Output canvas */}
      <div className="relative w-full h-full border-2 border-[#2b2f2c] bg-[#0b0f0d] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={internalWidth}
          height={internalHeight}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            imageRendering: 'pixelated',
            imageRendering: 'crisp-edges',
            display: 'block'
          }}
        />
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0b0f0d]/80">
            <span className="text-[#c7f9cc]/50 text-xs">CAMERA OFF</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-2 text-xs">
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-2 text-[#c7f9cc]/70">
            <input
              type="checkbox"
              checked={ditherEnabled}
              onChange={(e) => setDitherEnabled(e.target.checked)}
              className="accent-[#c7f9cc]"
            />
            <span>Dither</span>
          </label>

          <label className="flex items-center gap-2 text-[#c7f9cc]/70">
            <span className="w-16">Contrast:</span>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.01"
              value={contrast}
              onChange={(e) => setContrast(parseFloat(e.target.value))}
              className="flex-1 accent-[#c7f9cc]"
            />
            <span className="w-8 text-right">{contrast.toFixed(2)}</span>
          </label>

          <label className="flex items-center gap-2 text-[#c7f9cc]/70">
            <span className="w-16">Brightness:</span>
            <input
              type="range"
              min="-0.5"
              max="0.5"
              step="0.01"
              value={brightness}
              onChange={(e) => setBrightness(parseFloat(e.target.value))}
              className="flex-1 accent-[#c7f9cc]"
            />
            <span className="w-8 text-right">{brightness.toFixed(2)}</span>
          </label>
        </div>
      </div>
    </div>
  );
}

