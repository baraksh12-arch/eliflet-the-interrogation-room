import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, AlertTriangle } from 'lucide-react';

const THEORIES = [
  {
    id: 'gatekeeper',
    name: 'השומר',
    nameEn: 'The Gatekeeper',
    description: 'מישהו שלט בזרימת המידע והחליט מה ייחשף ומתי',
    icon: '🚪'
  },
  {
    id: 'channel',
    name: 'הערוץ',
    nameEn: 'The Channel',
    description: 'לחץ חיצוני הוביל לחשיפה - לא בחירה פנימית',
    icon: '📡'
  },
  {
    id: 'architect',
    name: 'האדריכל',
    nameEn: 'The Architect',
    description: 'מישהו תכנן את המבנה שבו הכל מתרחש',
    icon: '📐'
  },
  {
    id: 'system',
    name: 'המערכת',
    nameEn: 'The System',
    description: 'אין נבל - רק מבנה שפועל כמתוכנן',
    icon: '⚙️'
  },
  {
    id: 'fear',
    name: 'הפחד עצמו',
    nameEn: 'The Fear Itself',
    description: 'הפחד היה פנימי. השתיקה הייתה הישרדות',
    icon: '👁️'
  }
];

export default function TheoryBoard({ isOpen, onClose, pinnedEvidence, onSelectTheory, selectedTheory }) {
  const pinnedCount = pinnedEvidence?.length || 0;
  const canSelect = pinnedCount >= 5;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gradient-to-b from-amber-950/90 to-black border border-amber-600/40 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
            dir="rtl"
          >
            <div className="p-6 border-b border-amber-600/30 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-amber-400">לוח תיאוריות</h2>
                <p className="text-amber-500/60 text-sm mt-1">
                  בחר את הפרשנות שלך לאירועים
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-amber-500 hover:text-amber-300 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 p-4 bg-amber-900/20 rounded-lg border border-amber-600/20">
                <div className="flex items-center gap-3">
                  {canSelect ? (
                    <Check className="text-green-400" size={20} />
                  ) : (
                    <AlertTriangle className="text-yellow-400" size={20} />
                  )}
                  <span className="text-amber-200">
                    ראיות מוצמדות: <span className="font-bold text-amber-400">{pinnedCount}/5</span>
                  </span>
                </div>
                {!canSelect && (
                  <p className="text-amber-500/60 text-sm mt-2">
                    הצמד לפחות 5 ראיות כדי לבחור תיאוריה
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {THEORIES.map((theory) => (
                  <motion.button
                    key={theory.id}
                    onClick={() => canSelect && onSelectTheory(theory.id)}
                    disabled={!canSelect}
                    whileHover={canSelect ? { scale: 1.02 } : {}}
                    whileTap={canSelect ? { scale: 0.98 } : {}}
                    className={`p-4 rounded-lg border text-right transition-all ${
                      selectedTheory === theory.id
                        ? 'border-amber-400 bg-amber-600/20'
                        : canSelect
                        ? 'border-amber-600/30 bg-amber-900/10 hover:bg-amber-900/30 hover:border-amber-500/50'
                        : 'border-amber-900/20 bg-black/30 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-3xl mb-2">{theory.icon}</div>
                    <div className="text-amber-300 font-bold text-lg">{theory.name}</div>
                    <div className="text-amber-500/60 text-xs mb-2">{theory.nameEn}</div>
                    <div className="text-amber-100/70 text-sm">{theory.description}</div>
                    
                    {selectedTheory === theory.id && (
                      <div className="mt-3 flex items-center gap-2 text-amber-400 text-sm">
                        <Check size={16} />
                        נבחר
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>

              {selectedTheory && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 text-center"
                >
                  <button
                    onClick={() => onSelectTheory(selectedTheory, true)}
                    className="bg-amber-500 text-black px-8 py-3 rounded-lg font-bold text-lg hover:bg-amber-400 transition-colors"
                  >
                    אשר תיאוריה והמשך לסיום
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}