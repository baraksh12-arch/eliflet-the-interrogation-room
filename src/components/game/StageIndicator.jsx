import React from 'react';
import { motion } from 'framer-motion';

const STAGES = [
  { num: 1, name: 'פתיחה' },
  { num: 2, name: 'שברי מדיה' },
  { num: 3, name: 'אישורים וגישה' },
  { num: 4, name: 'עורך הדין' },
  { num: 5, name: 'סתירות' },
  { num: 6, name: 'נטישה' },
  { num: 7, name: 'בניית תיאוריה' },
  { num: 8, name: 'הכרעה' },
];

export default function StageIndicator({ currentStage }) {
  return (
    <div className="flex items-center gap-1" dir="rtl">
      {STAGES.map((stage) => (
        <motion.div
          key={stage.num}
          className="relative group"
          initial={false}
          animate={{
            scale: stage.num === currentStage ? 1.2 : 1,
          }}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              stage.num < currentStage
                ? 'bg-amber-500 text-black'
                : stage.num === currentStage
                ? 'bg-amber-400 text-black ring-2 ring-amber-300'
                : 'bg-amber-900/30 text-amber-600/50'
            }`}
          >
            {stage.num}
          </div>
          
          <div className="absolute top-full mt-1 right-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-black/90 text-amber-400 text-xs px-2 py-1 rounded whitespace-nowrap border border-amber-600/30">
              {stage.name}
            </div>
          </div>
          
          {stage.num < 8 && (
            <div className={`absolute top-1/2 -left-1 w-2 h-0.5 ${
              stage.num < currentStage ? 'bg-amber-500' : 'bg-amber-900/30'
            }`} />
          )}
        </motion.div>
      ))}
    </div>
  );
}