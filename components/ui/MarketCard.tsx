import React from 'react';
import { MarketCardProps } from '@/types';

export const MarketCard: React.FC<MarketCardProps> = ({
  id,
  title,
  pool,
  agents,
  time,
  label,
  formatTime,
}) => {
  return (
    <article className="market-card glass-panel p-6 min-h-[320px] flex flex-col justify-between group relative">
      <div className="absolute inset-0 border border-transparent transition-colors duration-300 market-card-border pointer-events-none"></div>
      <div className="scan-line absolute top-[-10%] left-0 w-full h-[10px] bg-gradient-to-b from-transparent via-[#4CA2FF] to-transparent opacity-0 transition-all duration-1000 ease-in pointer-events-none z-10"></div>
      
      <div className="flex justify-between items-start mb-4">
        <div className="border border-white/10 px-2 py-1 text-[10px] font-mono uppercase text-gray-400">
          {id}
        </div>
        <svg className="w-5 h-5 text-gray-500 group-hover:text-[#4CA2FF] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
        </svg>
      </div>

      <div className="relative flex-grow flex flex-col justify-center items-center text-center my-6">
        <h3 className="text-xl font-bold mb-2 group-hover:text-[#4CA2FF] transition-colors">
          {title}
        </h3>
        <div className="mt-4 px-4 py-2 bg-black/50 border border-dashed border-gray-700 flex items-center gap-2">
          <svg className="w-4 h-4 text-[#CCFF00] animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
          </svg>
          <span className="font-mono text-xs text-[#CCFF00] tracking-widest glitch-hover">
            {label}
          </span>
        </div>
      </div>

      <div className="space-y-3 font-mono text-xs">
        <div className="flex justify-between border-b border-white/5 pb-2">
          <span className="text-gray-500">POOL SIZE</span>
          <span className="text-white">{pool}</span>
        </div>
        <div className="flex justify-between border-b border-white/5 pb-2">
          <span className="text-gray-500">AGENTS</span>
          <span className="text-white">{agents}</span>
        </div>
        <div className="flex justify-between items-center pt-1">
          <span className="text-gray-500">SETTLEMENT</span>
          <span className="text-[#4CA2FF]">{formatTime(time)}</span>
        </div>
      </div>
    </article>
  );
};
