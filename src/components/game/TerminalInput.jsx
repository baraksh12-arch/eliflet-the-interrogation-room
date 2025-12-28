import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function TerminalInput({ onSubmit, disabled, suggestions }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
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
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setShowSuggestions(!showSuggestions);
    }
  };

  const applySuggestion = (suggestion) => {
    setInput(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  return (
    <div className="relative border-t border-amber-600/30 bg-black/50" dir="rtl">
      {showSuggestions && suggestions?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-full right-0 left-0 bg-black/90 border border-amber-600/30 p-2 mb-1"
        >
          <div className="text-amber-500/50 text-xs mb-2">פקודות אפשריות (Tab לסגירה):</div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => applySuggestion(s)}
                className="text-xs bg-amber-900/30 text-amber-400 px-2 py-1 rounded hover:bg-amber-900/50 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>
      )}
      
      <form onSubmit={handleSubmit} className="flex items-center p-3 gap-2">
        <span className="text-green-500 font-mono">&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? "ממתין..." : "הקלד פקודה..."}
          className="flex-1 bg-transparent text-amber-100 font-mono text-sm outline-none placeholder:text-amber-600/40"
          autoComplete="off"
        />
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="text-amber-400 font-mono"
        >
          ▊
        </motion.span>
      </form>
      
      <div className="text-amber-600/40 text-xs px-3 pb-2 font-mono">
        Tab לפקודות | ↑↓ להיסטוריה
      </div>
    </div>
  );
}