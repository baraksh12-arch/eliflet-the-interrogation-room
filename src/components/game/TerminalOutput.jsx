import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TerminalOutput({ messages, isTyping }) {
  const scrollRef = React.useRef(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getTrustColor = (trustLevel) => {
    switch (trustLevel) {
      case 'public': return 'text-green-400';
      case 'journalistic': return 'text-yellow-400';
      case 'inference': return 'text-red-400';
      default: return 'text-amber-100';
    }
  };

  const getTrustIcon = (trustLevel) => {
    switch (trustLevel) {
      case 'public': return '🟢';
      case 'journalistic': return '🟡';
      case 'inference': return '🔴';
      default: return '';
    }
  };

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed scrollbar-thin"
      dir="rtl"
    >
      <AnimatePresence>
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-4"
          >
            {msg.type === 'system' && (
              <div className="text-amber-500/70 italic text-xs mb-2">
                [{msg.content}]
              </div>
            )}
            
            {msg.type === 'narration' && (
              <div className="text-amber-100/90 whitespace-pre-wrap">
                {msg.content}
              </div>
            )}
            
            {msg.type === 'dialogue' && (
              <div className="border-r-2 border-amber-600/50 pr-3 mr-2">
                <span className="text-amber-400 font-bold">{msg.speaker}:</span>
                <span className="text-amber-100/80 mr-2">"{msg.content}"</span>
              </div>
            )}
            
            {msg.type === 'player' && (
              <div className="text-green-400/90">
                <span className="text-green-600">&gt;</span> {msg.content}
              </div>
            )}
            
            {msg.type === 'evidence' && (
              <motion.div 
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="bg-amber-900/20 border border-amber-600/30 rounded p-3 my-2 max-w-md"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span>{getTrustIcon(msg.trustLevel)}</span>
                  <span className={`text-xs ${getTrustColor(msg.trustLevel)}`}>
                    {msg.trustLevel === 'public' && 'הצהרה פומבית'}
                    {msg.trustLevel === 'journalistic' && 'דיווח עיתונאי'}
                    {msg.trustLevel === 'inference' && 'פרשנות / הסקה'}
                  </span>
                </div>
                <div className="text-amber-200 font-bold text-sm">{msg.title}</div>
                <div className="text-amber-100/70 text-xs mt-1">{msg.content}</div>
                {msg.source && (
                  <div className="text-amber-500/50 text-xs mt-2">מקור: {msg.source}</div>
                )}
              </motion.div>
            )}

            {msg.type === 'stage' && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-4 my-4 border-t border-b border-amber-600/30"
              >
                <div className="text-amber-500/50 text-xs">שלב</div>
                <div className="text-amber-400 text-2xl font-bold">{msg.stageNumber}</div>
                <div className="text-amber-300 text-sm">{msg.stageName}</div>
              </motion.div>
            )}

            {msg.type === 'mechanic' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-green-900/20 border border-green-600/30 rounded p-2 my-2 text-green-400 text-xs"
              >
                🔓 מכניקה חדשה: {msg.content}
              </motion.div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
      
      {isTyping && (
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-amber-400"
        >
          ▊
        </motion.div>
      )}
    </div>
  );
}