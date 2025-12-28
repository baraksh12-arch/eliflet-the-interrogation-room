import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pin, FileText, Eye } from 'lucide-react';

export default function EvidencePanel({ evidence, onPin, onCompare, isOpen, onToggle }) {
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [filter, setFilter] = useState('all');

  const getTrustColor = (trustLevel) => {
    switch (trustLevel) {
      case 'public': return 'border-green-500 bg-green-900/20';
      case 'journalistic': return 'border-yellow-500 bg-yellow-900/20';
      case 'inference': return 'border-red-500 bg-red-900/20';
      default: return 'border-amber-500 bg-amber-900/20';
    }
  };

  const getTrustLabel = (trustLevel) => {
    switch (trustLevel) {
      case 'public': return '🟢 פומבי';
      case 'journalistic': return '🟡 עיתונאי';
      case 'inference': return '🔴 פרשנות';
      default: return '';
    }
  };

  const filteredEvidence = filter === 'all' 
    ? evidence 
    : evidence.filter(e => e.trust_level === filter);

  const handleCompareSelect = (id) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(prev => prev.filter(i => i !== id));
    } else if (selectedForCompare.length < 2) {
      setSelectedForCompare(prev => [...prev, id]);
    }
  };

  const executeCompare = () => {
    if (selectedForCompare.length === 2) {
      onCompare(selectedForCompare[0], selectedForCompare[1]);
      setSelectedForCompare([]);
    }
  };

  return (
    <>
      <button
        onClick={onToggle}
        className="fixed left-0 top-1/2 -translate-y-1/2 z-30 bg-amber-900/80 text-amber-400 p-2 rounded-r border-r border-t border-b border-amber-600/30 hover:bg-amber-900 transition-colors"
      >
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        <span className="absolute -top-2 -right-2 bg-amber-500 text-black text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
          {evidence.length}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-black/95 border-r border-amber-600/30 z-20 flex flex-col"
            dir="rtl"
          >
            <div className="p-4 border-b border-amber-600/30">
              <h2 className="text-amber-400 font-bold text-lg flex items-center gap-2">
                <FileText size={18} />
                ראיות
              </h2>
              
              <div className="flex gap-1 mt-3 text-xs">
                {['all', 'public', 'journalistic', 'inference'].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-2 py-1 rounded ${filter === f ? 'bg-amber-600 text-black' : 'bg-amber-900/30 text-amber-400'}`}
                  >
                    {f === 'all' && 'הכל'}
                    {f === 'public' && '🟢'}
                    {f === 'journalistic' && '🟡'}
                    {f === 'inference' && '🔴'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {filteredEvidence.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  className={`p-3 rounded border-r-4 ${getTrustColor(item.trust_level)} relative`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="text-xs text-amber-500/60 mb-1">
                        {getTrustLabel(item.trust_level)}
                      </div>
                      <div className="text-amber-200 text-sm font-medium">
                        {item.title}
                      </div>
                      <div className="text-amber-100/60 text-xs mt-1 line-clamp-2">
                        {item.content}
                      </div>
                      {item.source && (
                        <div className="text-amber-600/40 text-xs mt-2">
                          {item.source}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => onPin(item.id)}
                        className={`p-1 rounded ${item.pinned ? 'bg-amber-500 text-black' : 'bg-amber-900/50 text-amber-400'}`}
                        title="הצמד לתיאוריה"
                      >
                        <Pin size={14} />
                      </button>
                      <button
                        onClick={() => handleCompareSelect(item.id)}
                        className={`p-1 rounded ${selectedForCompare.includes(item.id) ? 'bg-blue-500 text-white' : 'bg-amber-900/50 text-amber-400'}`}
                        title="בחר להשוואה"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </div>
                  
                  {item.pinned && (
                    <div className="absolute top-1 left-1 text-amber-400 text-xs">📌</div>
                  )}
                </motion.div>
              ))}
              
              {filteredEvidence.length === 0 && (
                <div className="text-amber-600/50 text-center text-sm py-8">
                  אין ראיות עדיין
                </div>
              )}
            </div>

            {selectedForCompare.length === 2 && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="p-3 border-t border-amber-600/30"
              >
                <button
                  onClick={executeCompare}
                  className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition-colors"
                >
                  השווה ראיות נבחרות
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}