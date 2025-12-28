import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DialoguePanel({ messages }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="border border-[#c7f9cc]/30 bg-[#0b0f0d] p-4 h-full flex flex-col">
      {/* Header */}
      <div className="mb-3 pb-2 border-b border-[#c7f9cc]/20">
        <span className="text-[#c7f9cc] text-xs">DIALOGUE</span>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-3"
        dir="rtl"
      >
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              {msg.type === 'dialogue' && (
                <div className="mb-2 border-r-2 border-[#ffd166]/30 pr-2">
                  {msg.speaker && (
                    <div className="text-[#ffd166] text-xs font-bold mb-1">
                      {msg.speaker}
                    </div>
                  )}
                  <div className="text-[#c7f9cc] text-sm leading-relaxed">
                    "{msg.text}"
                  </div>
                  {msg.action && (
                    <div className="text-[#c7f9cc]/40 text-xs mt-1 italic">
                      ({msg.action})
                    </div>
                  )}
                </div>
              )}

              {msg.type === 'narration' && (
                <div className="text-[#c7f9cc]/70 text-xs leading-relaxed">
                  {msg.text.startsWith('>') ? (
                    <span className="text-[#4ade80]">{msg.text}</span>
                  ) : (
                    <span className="italic">{msg.text}</span>
                  )}
                </div>
              )}

              {msg.type === 'system' && (
                <div className="text-[#ffd166]/70 text-xs text-center py-1 border-t border-b border-[#ffd166]/20 my-2">
                  {msg.text}
                </div>
              )}

              {msg.type === 'cue' && (
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className={`text-xs font-bold text-center py-1 ${
                    msg.level === 'warning' ? 'text-[#ffd166]' : 'text-[#ef476f]'
                  }`}
                >
                  [{msg.text}]
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}