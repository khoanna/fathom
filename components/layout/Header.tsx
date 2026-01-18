import React from 'react';
import Link from 'next/link';
import { NAV_ITEMS } from '@/constants';
import { WalletButton } from './Wallet';

export const Header = () => {
  return (
    <header className="fixed w-full top-0 z-40 border-b border-white/5 glass-panel">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 relative group-hover:scale-110 transition-transform duration-300">
            <img 
              src="/Logo.png" 
              alt="Oyster Logo" 
              className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(76,162,255,0.5)] group-hover:drop-shadow-[0_0_15px_rgba(76,162,255,0.8)] transition-all"
            />
          </div>
          <span className="font-mono font-bold tracking-[0.2em] text-lg text-white group-hover:text-[#4CA2FF] transition-colors">
            OYSTER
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
            href="/oracle" 
            className="font-mono text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider hover:underline decoration-[#CCFF00] underline-offset-4"
          >
            Oracle
          </Link>
          <Link 
            href="/portfolio" 
            className="font-mono text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider hover:underline decoration-[#4CA2FF] underline-offset-4"
          >
            Portfolio
          </Link>
          <Link 
            href="/docs" 
            className="font-mono text-sm text-gray-400 hover:text-white transition-colors uppercase tracking-wider hover:underline decoration-[#A78BFA] underline-offset-4"
          >
            Docs
          </Link>
        </nav>

        <WalletButton />
      </div>
    </header>
  );
};
