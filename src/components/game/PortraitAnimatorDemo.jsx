/**
 * PortraitAnimatorDemo - Example usage of PortraitAnimator component
 * 
 * This is a demo component showing how to use PortraitAnimator.
 * You can import and use this as a reference or integrate it into your app.
 */

import React, { useState } from 'react';
import PortraitAnimator from './PortraitAnimator';

export default function PortraitAnimatorDemo() {
  const [isTalking, setIsTalking] = useState(false);
  const [lookDir, setLookDir] = useState('C'); // 'L' | 'R' | 'C'

  return (
    <div className="flex flex-col items-center gap-4 p-8 bg-gray-900">
      <h2 className="text-2xl font-bold text-white mb-4">
        Elite Game Boy Color Portrait Animator
      </h2>
      
      {/* Portrait Display */}
      <div className="border-2 border-amber-600/50 p-4 bg-black">
        <PortraitAnimator
          scale={6}
          isTalking={isTalking}
          lookDir={lookDir}
          className="portrait-animator"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 items-center">
        <button
          onClick={() => setIsTalking(!isTalking)}
          className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-mono transition-colors"
        >
          {isTalking ? 'Stop Talking' : 'Start Talking'}
        </button>

        <div className="flex gap-2">
          <button
            onClick={() => setLookDir('L')}
            className={`px-4 py-2 font-mono transition-colors ${
              lookDir === 'L' 
                ? 'bg-amber-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Look Left
          </button>
          <button
            onClick={() => setLookDir('C')}
            className={`px-4 py-2 font-mono transition-colors ${
              lookDir === 'C' 
                ? 'bg-amber-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Look Center
          </button>
          <button
            onClick={() => setLookDir('R')}
            className={`px-4 py-2 font-mono transition-colors ${
              lookDir === 'R' 
                ? 'bg-amber-600 text-white' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            Look Right
          </button>
        </div>

        <div className="text-sm text-gray-400 mt-4 text-center max-w-md">
          <p>Features:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Idle animation loop (8 fps)</li>
            <li>Random blink every 3-6 seconds</li>
            <li>Talk animation when isTalking is true</li>
            <li>Look left/right/center control</li>
            <li>Pixel-perfect rendering (no smoothing)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

