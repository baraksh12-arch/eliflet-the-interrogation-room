import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const getTrustSymbol = (level) => {
  switch (level) {
    case 'public': return '🟢';
    case 'journalistic': return '🟡';
    case 'inference': return '🔴';
    default: return '○';
  }
};

export default function EvidencePanelCompact({ evidence, onSelect }) {
  return (
    <div className="border border-[#c7f9cc]/30 bg-[#0b0f0d] p-4 h-full flex flex-col">
      {/* Header */}
      <div className="mb-3 pb-2 border-b border-[#c7f9cc]/20 flex items-center justify-between">
        <span className="text-[#c7f9cc] text-xs">EVIDENCE</span>
        <span className="text-[#c7f9cc]/50 text-xs">{evidence.length}</span>
      </div>

      {/* Evidence list */}
      <div className="flex-1 overflow-y-auto space-y-2" dir="rtl">
        <AnimatePresence>
          {evidence.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-[#c7f9cc]/5 border-r-4 border-t border-b border-l border-[#c7f9cc]/20 p-2 cursor-pointer hover:bg-[#c7f9cc]/10 transition-colors group"
              style={{
                borderRightColor: item.trust_level === 'public' ? '#4ade80' : 
                                 item.trust_level === 'journalistic' ? '#fbbf24' : '#ef4444'
              }}
              onClick={() => onSelect && onSelect(item)}
            >
              <div className="flex items-start gap-2">
                <span className="text-xs">{getTrustSymbol(item.trust_level)}</span>
                <div className="flex-1">
                  <div className="text-[#c7f9cc] text-xs font-bold">
                    {item.title}
                  </div>
                  <div className="text-[#c7f9cc]/60 text-xs mt-1 line-clamp-2">
                    {item.content}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {evidence.length === 0 && (
          <div className="text-[#c7f9cc]/40 text-center text-xs py-4">
            NO EVIDENCE YET
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 pt-2 border-t border-[#c7f9cc]/20 text-xs text-[#c7f9cc]/40" dir="rtl">
        🟢 פומבי 🟡 עיתונאי 🔴 פרשנות
      </div>
    </div>
  );
}