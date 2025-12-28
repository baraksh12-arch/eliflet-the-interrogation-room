
import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#0b0f0d]">
      <style>{`
        :root {
          --bg-primary: #0b0f0d;
          --text-primary: #c7f9cc;
          --text-accent: #ffd166;
          --text-danger: #ef476f;
        }
        
        body {
          background-color: #0b0f0d;
          font-family: 'IBM Plex Mono', 'Courier New', monospace;
          color: #c7f9cc;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 4px;
        }
        
        ::-webkit-scrollbar-track {
          background: #0b0f0d;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #c7f9cc;
          opacity: 0.3;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          opacity: 0.5;
        }
        
        /* Text selection */
        ::selection {
          background: #c7f9cc;
          color: #0b0f0d;
        }
        
        /* Disable blue highlight on mobile */
        * {
          -webkit-tap-highlight-color: transparent;
        }
        
        /* Monospace everything */
        * {
          font-family: 'IBM Plex Mono', 'Courier New', monospace;
        }
      `}</style>
      {children}
    </div>
  );
}
