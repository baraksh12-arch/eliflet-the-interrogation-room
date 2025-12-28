import React from 'react';
import { motion } from 'framer-motion';

export default function FearMeter({ level }) {
  const getColor = () => {
    if (level < 30) return 'bg-green-500';
    if (level < 60) return 'bg-yellow-500';
    if (level < 80) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getLabel = () => {
    if (level < 30) return 'רגוע';
    if (level < 60) return 'מתוח';
    if (level < 80) return 'חרד';
    return 'נבהל';
  };

  return (
    <div className="flex items-center gap-2" dir="rtl">
      <span className="text-amber-500/60 text-xs">פחד:</span>
      <div className="w-20 h-2 bg-black/50 rounded-full overflow-hidden border border-amber-600/20">
        <motion.div
          className={`h-full ${getColor()}`}
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <span className="text-amber-400/80 text-xs">{getLabel()}</span>
    </div>
  );
}