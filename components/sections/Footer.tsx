import React, { RefObject } from 'react';
import { FOOTER_LINKS } from '@/constants';

interface FooterProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export const Footer: React.FC<FooterProps> = ({ canvasRef }) => {
  return (
    <footer className="relative bg-black h-[500px] flex flex-col items-center justify-center overflow-hidden border-t border-white/10">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-30 pointer-events-none"></canvas>
      
      <div className="relative z-10 text-center px-4">
        <h2 className="text-5xl md:text-8xl font-bold tracking-tighter text-white mb-6">
          NO INSIDERS.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4CA2FF] to-[#CCFF00]">
            JUST ALPHA.
          </span>
        </h2>
        
        <div className="flex flex-wrap justify-center gap-6 mt-12 font-mono text-sm">
          {FOOTER_LINKS.map((link, i) => (
            <a 
              key={i} 
              href="#" 
              className={`px-6 py-2 border border-white/20 text-gray-400 hover:text-white transition-all uppercase tracking-widest ${link.hoverClass}`}
            >
              {link.text}
            </a>
          ))}
        </div>

        <p className="mt-16 text-gray-600 text-xs font-mono">
          DORKSENSE PROTOCOL © 2024. ALL RIGHTS RESERVED.<br />
          BUILT ON SUI. SECURED BY WALRUS.
        </p>
      </div>
    </footer>
  );
};
