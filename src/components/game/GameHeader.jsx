import React from 'react';
import { motion } from 'framer-motion';
import StageIndicator from './StageIndicator';
import FearMeter from './FearMeter';
import { FileText, HelpCircle, Save } from 'lucide-react';

export default function GameHeader({ 
  stage, 
  fearLevel, 
  evidenceCount, 
  onOpenEvidence,
  onOpenHelp,
  onOpenSaveLoad 
}) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-black/80 border-b border-amber-600/30 px-4 py-3"
      dir="rtl"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <h1 className="text-amber-400 font-bold text-lg tracking-wide">
              ELIFLET
            </h1>
            <span className="text-amber-600/60 text-xs">חדר החקירות</span>
          </div>
          
          <div className="h-8 w-px bg-amber-600/30" />
          
          <StageIndicator currentStage={stage} />
        </div>

        <div className="flex items-center gap-4">
          <FearMeter level={fearLevel} />
          
          <div className="h-6 w-px bg-amber-600/30" />
          
          <button
            onClick={onOpenEvidence}
            className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors text-sm"
          >
            <FileText size={16} />
            <span>ראיות ({evidenceCount})</span>
          </button>
          
          <button
            onClick={onOpenSaveLoad}
            className="text-amber-400 hover:text-amber-300 transition-colors"
            title="שמור/טען"
          >
            <Save size={18} />
          </button>
          
          <button
            onClick={onOpenHelp}
            className="text-amber-500/50 hover:text-amber-400 transition-colors"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </div>
    </motion.header>
  );
}