import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function HelpModal({ isOpen, onClose }) {
  const commands = [
    { cmd: 'ממי אתה מפחד / מה השם', desc: '🎯 המשימה המרכזית - גלה את השם' },
    { cmd: 'מי ביב', desc: 'חקור את הדמות המסתורית' },
    { cmd: 'שאל [דמות] על [נושא]', desc: 'שאל דמות על נושא מסוים' },
    { cmd: 'תעמת את ביב', desc: 'דרוש לדבר עם ביב (שלבים מאוחרים)' },
    { cmd: 'עמת [דמות] עם [ראיה]', desc: 'הצג ראיה לדמות' },
    { cmd: 'השווה ראיות', desc: 'חפש סתירות בין ראיות' },
    { cmd: 'שמור / טען', desc: 'שמור או טען משחק' },
    { cmd: 'עזרה / help', desc: 'הצג את המדריך הזה' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-black border border-amber-600/40 rounded-lg max-w-md w-full"
            onClick={e => e.stopPropagation()}
            dir="rtl"
          >
            <div className="p-4 border-b border-amber-600/30 flex justify-between items-center">
              <h2 className="text-amber-400 font-bold">מדריך פקודות</h2>
              <button onClick={onClose} className="text-amber-500 hover:text-amber-300">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {commands.map((item, i) => (
                <div key={i} className="flex gap-3">
                  <code className="text-green-400 text-sm bg-green-900/20 px-2 py-1 rounded whitespace-nowrap">
                    {item.cmd}
                  </code>
                  <span className="text-amber-100/70 text-sm">{item.desc}</span>
                </div>
              ))}
              
              <div className="border-t border-amber-600/20 pt-3 mt-4">
                <h3 className="text-amber-400 text-sm font-bold mb-2">סוגי ראיות</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span>🟢</span>
                    <span className="text-green-400">הצהרה פומבית</span>
                    <span className="text-amber-100/50">- מידע רשמי ומאומת</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🟡</span>
                    <span className="text-yellow-400">דיווח עיתונאי</span>
                    <span className="text-amber-100/50">- מקור עיתונאי</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🔴</span>
                    <span className="text-red-400">פרשנות / הסקה</span>
                    <span className="text-amber-100/50">- מסקנה שהסקת</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-amber-600/20 pt-3 mt-4">
                <h3 className="text-amber-400 text-sm font-bold mb-2">טיפים</h3>
                <ul className="text-amber-100/60 text-sm space-y-1">
                  <li>🎯 <strong>המטרה:</strong> לגלות ממי אליפלט מפחד</li>
                  <li>• הקלד Tab להצגת פקודות מוצעות</li>
                  <li>• ביב הוא המפתח - אבל קשה להגיע אליו</li>
                  <li>• בנה אמון עם דמויות כדי לקבל מידע</li>
                  <li>• שים לב למטרי יחסים של הדמויות</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}