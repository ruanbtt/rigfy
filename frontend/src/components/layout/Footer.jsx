import React from 'react';

export const Footer = () => {
  return (
    <footer className="border-t border-white/5 py-8 mt-auto bg-primary">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
        <div className="font-display font-bold text-xl tracking-tight mb-4 md:mb-0">
          <span className="text-white/80">Rig</span><span className="text-accent/80">fy</span>
        </div>
        <div className="text-white/30 text-sm font-light">
          &copy; {new Date().getFullYear()} Rigfy. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
