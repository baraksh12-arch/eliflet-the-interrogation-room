import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Play, Info, Volume2, VolumeX } from 'lucide-react';

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [glitchText, setGlitchText] = useState('ELIFLET');
  
  useEffect(() => {
    const glitchChars = 'אבגדהוזחטיכלמנסעפצקרשת';
    let interval;
    
    const runGlitch = () => {
      interval = setInterval(() => {
        const shouldGlitch = Math.random() > 0.7;
        if (shouldGlitch) {
          const glitched = 'ELIFLET'.split('').map(char => 
            Math.random() > 0.8 ? glitchChars[Math.floor(Math.random() * glitchChars.length)] : char
          ).join('');
          setGlitchText(glitched);
          setTimeout(() => setGlitchText('ELIFLET'), 100);
        }
      }, 2000);
    };
    
    runGlitch();
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        {/* Noise texture */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
        }} />
        
        {/* Vignette */}
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black" />
        
        {/* Scan lines */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)'
        }} />
      </div>

      {/* Flickering light effect */}
      <motion.div
        className="absolute top-1/4 w-96 h-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(180,120,50,0.15) 0%, transparent 70%)' }}
        animate={{ 
          opacity: [0.3, 0.5, 0.3, 0.4, 0.3],
          scale: [1, 1.05, 0.98, 1.02, 1]
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <div className="relative z-10 text-center px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <motion.h1 
            className="text-6xl md:text-8xl font-mono font-bold tracking-widest mb-4 relative"
            style={{ 
              color: '#d4a855',
              textShadow: '0 0 20px rgba(212,168,85,0.5), 0 0 40px rgba(212,168,85,0.3)'
            }}
          >
            <motion.span
              animate={{ opacity: [1, 0.8, 1] }}
              transition={{ duration: 0.1, repeat: Infinity, repeatDelay: 3 }}
            >
              {glitchText}
            </motion.span>
          </motion.h1>
          
          <motion.p 
            className="text-amber-600/70 text-lg md:text-xl tracking-[0.3em] uppercase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            חדר החקירות
          </motion.p>
          
          <motion.p 
            className="text-amber-700/50 text-xs tracking-widest mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            THE INTERROGATION ROOM
          </motion.p>
        </motion.div>

        {/* Divider */}
        <motion.div 
          className="w-48 h-px bg-gradient-to-r from-transparent via-amber-600/50 to-transparent mx-auto my-12"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        />

        {/* Description */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="max-w-md mx-auto mb-12"
          dir="rtl"
        >
          <p className="text-amber-200/60 text-sm leading-relaxed">
            משחק חקירה נרטיבי. אתה שולט באליפלט, פנימי לשעבר שטוען שהוא מפחד ממשהו אחד.
            <br /><br />
            אין נבל ברור. אין אמת אחת.
            <br />
            רק סתירות, ציר זמן, ושתיקה.
          </p>
        </motion.div>

        {/* Play button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5 }}
        >
          <Link to={createPageUrl('Game')}>
            <motion.button
              className="group relative px-12 py-4 bg-transparent border-2 border-amber-600/50 text-amber-400 font-mono text-lg tracking-wider hover:bg-amber-600/10 transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="flex items-center gap-3">
                <Play size={20} className="group-hover:translate-x-1 transition-transform" />
                התחל חקירה
              </span>
              
              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-amber-500" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-amber-500" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-amber-500" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-amber-500" />
            </motion.button>
          </Link>
        </motion.div>

        {/* Info text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          className="mt-16 text-amber-700/40 text-xs"
          dir="rtl"
        >
          <p>כל הדמויות בדיוניות ומבוססות על תפקידים ציבוריים</p>
          <p className="mt-1">Narrative Investigation • Text-Input Quest</p>
        </motion.div>
      </div>

      {/* Blinking cursor */}
      <motion.div
        className="absolute bottom-8 right-8 text-amber-600 font-mono text-2xl"
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        ▊
      </motion.div>

      {/* Recording indicator */}
      <motion.div
        className="absolute top-8 right-8 flex items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.div
          className="w-2 h-2 rounded-full bg-red-500"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
        <span className="text-red-500/70 text-xs font-mono">REC</span>
      </motion.div>
    </div>
  );
}