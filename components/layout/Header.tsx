import React from 'react';
import Link from 'next/link';
import { NAV_ITEMS } from '@/constants';

export const Header = () => {
  return (
    <header className="fixed w-full top-0 z-40 border-b border-white/5 glass-panel">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="w-8 h-8 bg-[#0F1016] border border-[#4CA2FF]/30 flex items-center justify-center group-hover:border-[#4CA2FF] transition-colors">
            <svg className="w-5 h-5 text-[#4CA2FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <span className="font-mono font-bold tracking-[0.2em] text-lg text-white group-hover:text-[#4CA2FF] transition-colors">
            DORKSENSE
          </span>
        </Link>

        <nav className="hidden md:flex gap-8">
          <Link 
            href="/markets" 
            className="font-mono text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider hover:underline decoration-[#4CA2FF] underline-offset-4"
          >
            Markets
          </Link>
          <Link 
            href="/portfolio" 
            className="font-mono text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider hover:underline decoration-[#4CA2FF] underline-offset-4"
          >
            Portfolio
          </Link>
        </nav>

        <button className="relative group overflow-hidden pl-4 pr-6 py-2 bg-[#0F1016] border border-white/10 hover:border-[#CCFF00] transition-all duration-300 flex items-center gap-3">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-600 group-hover:bg-[#CCFF00] transition-colors"></div>
          <div className="flex flex-col gap-[2px]">
            {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 bg-gray-500 rounded-full"></div>)}
          </div>
          <span className="font-mono text-xs font-bold text-gray-300 group-hover:text-[#CCFF00] uppercase tracking-wide">
            Connect Hardware
          </span>
        </button>
      </div>
    </header>
  );
};
