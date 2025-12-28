import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function InputPanel({ onSubmit, disabled }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current && !disabled) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSubmit(input.trim());
      setHistory(prev => [...prev, input.trim()]);
      setHistoryIndex(-1);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex] || '');
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="border-t border-[#c7f9cc]/30 bg-[#0b0f0d] p-3">
      <form onSubmit={handleSubmit} className="flex items-center gap-2" dir="rtl">
        <span className="text-[#c7f9cc] text-sm">&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? "ממתין..." : "הקלד פקודה..."}
          className="flex-1 bg-transparent text-[#c7f9cc] text-sm outline-none placeholder:text-[#c7f9cc]/30"
          autoComplete="off"
        />
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          className="text-[#c7f9cc]"
        >
          _
        </motion.span>
      </form>
    </div>
  );
}