import React from 'react';
import { motion } from 'framer-motion';
import { Users, X } from 'lucide-react';

export default function RelationshipPanel({ relationships, isOpen, onToggle }) {
  const getBarColor = (value, type) => {
    if (type === 'trust') {
      if (value >= 70) return 'bg-green-500';
      if (value >= 40) return 'bg-yellow-500';
      return 'bg-red-500';
    }
    if (type === 'hostility') {
      if (value >= 70) return 'bg-red-500';
      if (value >= 40) return 'bg-yellow-500';
      return 'bg-green-500';
    }
    if (type === 'fear') {
      if (value >= 70) return 'bg-purple-500';
      if (value >= 40) return 'bg-yellow-500';
      return 'bg-blue-500';
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onToggle}
          className="fixed left-4 bottom-20 bg-amber-900/80 border border-amber-600/50 rounded-full p-3 hover:bg-amber-800/90 transition-colors z-40"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Users size={20} className="text-amber-400" />
        </motion.button>
      )}

      {/* Panel */}
      {isOpen && (
        <motion.div
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          className="fixed left-0 top-0 bottom-0 w-80 bg-black/95 border-r border-amber-600/30 z-40 overflow-y-auto"
          dir="rtl"
        >
          <div className="p-4 border-b border-amber-600/30 flex justify-between items-center">
            <h3 className="text-amber-400 font-bold">יחסים עם דמויות</h3>
            <button onClick={onToggle} className="text-amber-500 hover:text-amber-300">
              <X size={20} />
            </button>
          </div>

          <div className="p-4 space-y-6">
            {Object.entries(relationships).map(([name, rel]) => (
              <div key={name} className="bg-amber-900/10 border border-amber-600/20 rounded-lg p-3">
                <div className="text-amber-300 font-bold mb-3">{name}</div>
                
                {/* Trust */}
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-amber-500/70 mb-1">
                    <span>אמון</span>
                    <span>{rel.trust}</span>
                  </div>
                  <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rel.trust}%` }}
                      className={`h-full ${getBarColor(rel.trust, 'trust')}`}
                    />
                  </div>
                </div>

                {/* Hostility */}
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-amber-500/70 mb-1">
                    <span>עוינות</span>
                    <span>{rel.hostility}</span>
                  </div>
                  <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rel.hostility}%` }}
                      className={`h-full ${getBarColor(rel.hostility, 'hostility')}`}
                    />
                  </div>
                </div>

                {/* Fear */}
                <div>
                  <div className="flex justify-between text-xs text-amber-500/70 mb-1">
                    <span>פחד</span>
                    <span>{rel.fear}</span>
                  </div>
                  <div className="h-2 bg-black/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rel.fear}%` }}
                      className={`h-full ${getBarColor(rel.fear, 'fear')}`}
                    />
                  </div>
                </div>

                {/* Status text */}
                <div className="mt-2 text-xs text-amber-400/60">
                  {rel.trust >= 70 && '● פתוח ומשתף'}
                  {rel.trust < 70 && rel.trust >= 40 && '● זהיר'}
                  {rel.trust < 40 && '● סגור ולא משתף'}
                  {rel.hostility >= 70 && ' | עוין מאוד'}
                  {rel.fear >= 70 && ' | מפוחד מאוד'}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 text-xs text-amber-500/50 border-t border-amber-600/20">
            <p>אמון גבוה = מידע נוסף</p>
            <p>עוינות גבוהה = סגירות</p>
            <p>פחד גבוה = שבירה או השתקה</p>
          </div>
        </motion.div>
      )}
    </>
  );
}