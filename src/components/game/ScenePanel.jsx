import React from 'react';
import { motion } from 'framer-motion';
import ScenePanelCanvas from './ScenePanelCanvas';

/**
 * Map visualState string to SceneStateType
 */
function mapVisualStateToSceneState(visualState) {
  const mapping = {
    'normal': 'NORMAL',
    'tense': 'TENSE',
    'confrontation': 'CONFRONTATION',
    'silence': 'SILENCE',
    'left': 'EMPTY_CHAIR',
    'empty': 'EMPTY_CHAIR'
  };
  return mapping[visualState] || 'NORMAL';
}

export default function ScenePanel({ 
  fearLevel, 
  charactersPresent = ['ELIFLET'],
  isRecording = true,
  visualState = 'normal',
  customText = null
}) {
  const getRecorderState = () => {
    if (!isRecording) return '○';
    if (fearLevel > 70) return '⚠';
    return '◉';
  };

  // Determine scene state from visualState and fearLevel
  let sceneState = mapVisualStateToSceneState(visualState);
  if (sceneState === 'NORMAL' && fearLevel >= 80) {
    sceneState = 'MAX_FEAR';
  } else if (sceneState === 'NORMAL' && fearLevel >= 50) {
    sceneState = 'TENSE';
  }

  const subjectPresent = charactersPresent.length > 0 && visualState !== 'empty' && visualState !== 'left';

  return (
    <div className="border border-[#c7f9cc]/30 bg-[#0b0f0d] p-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#c7f9cc]/20">
        <span className="text-[#c7f9cc] text-xs">INTERROGATION ROOM</span>
        <div className="flex items-center gap-2">
          {isRecording && (
            <motion.span
              className="text-[#ef476f]"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {getRecorderState()}
            </motion.span>
          )}
          <span className="text-[#c7f9cc]/50 text-xs">
            {isRecording ? 'REC' : 'PAUSED'}
          </span>
        </div>
      </div>

      {/* Canvas Scene Renderer */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="w-full h-full">
          <ScenePanelCanvas
            fearLevel={fearLevel}
            sceneState={sceneState}
            isRecording={isRecording}
            subjectPresent={subjectPresent}
            width={320}
            height={200}
            scale={2}
          />
        </div>
      </div>

      {/* Present characters */}
      <div className="mt-4 pt-2 border-t border-[#c7f9cc]/20">
        <div className="text-[#c7f9cc]/50 text-xs">
          PRESENT: {charactersPresent.join(', ') || 'NONE'}
        </div>
      </div>
    </div>
  );
}