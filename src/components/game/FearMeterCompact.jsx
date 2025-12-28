import React from 'react';
import { motion } from 'framer-motion';

export default function FearMeterCompact({ level }) {
  const blocks = 10;
  const filled = Math.ceil((level / 100) * blocks);
  
  const getColor = (index) => {
    if (index >= 8) return '#ef476f'; // red
    if (index >= 5) return '#ffd166'; // amber
    return '#c7f9cc'; // green
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-[#c7f9cc]/60 text-xs">FEAR:</span>
      <div className="flex gap-0.5">
        {Array.from({ length: blocks }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: i < filled ? 1 : 0.3 }}
            transition={{ delay: i * 0.05 }}
            className="w-1.5 h-3"
            style={{ 
              backgroundColor: i < filled ? getColor(i) : '#c7f9cc',
              opacity: i < filled ? 1 : 0.2
            }}
          />
        ))}
      </div>
      <span className="text-[#c7f9cc]/60 text-xs">{level}</span>
    </div>
  );
}