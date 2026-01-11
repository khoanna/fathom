import React from 'react';

const Icons = {
  Lock: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/>
    </svg>
  ),
  Signal: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/>
      <path d="M17 20V8"/><path d="M22 4v16" strokeWidth="2"/>
    </svg>
  ),
  Cpu: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect width="16" height="16" x="4" y="4" rx="2" strokeWidth="2"/>
      <rect width="6" height="6" x="9" y="9" rx="1"/>
      <path d="M9 1h6"/><path d="M9 23h6"/><path d="M1 9v6"/><path d="M23 9v6" strokeWidth="2"/>
    </svg>
  ),
};

interface MarketCardProps {
  id: string;
  title: string;
  volume: string;
  agents: string;
  status?: 'open' | 'locked';
  featured?: boolean;
}

export const MarketCard: React.FC<MarketCardProps> = ({ 
  id, 
  title, 
  volume, 
  agents, 
  status = 'open', 
  featured = false 
}) => {
  const Icon = status === 'locked' ? Icons.Lock : featured ? Icons.Signal : Icons.Cpu;
  
  return (
    <article className={`group relative glass-panel p-6 flex flex-col justify-between transition-all duration-300 hover:border-[#4CA2FF]/50 overflow-hidden ${featured ? 'md:col-span-2 md:row-span-2 min-h-[400px]' : 'col-span-1 min-h-[300px]'}`}>
      
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[#4CA2FF]/0 group-hover:bg-[#4CA2FF]/5 transition-colors duration-500"></div>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjNENBMkZGIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')]"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${status === 'open' ? 'bg-[#CCFF00] animate-pulse' : 'bg-red-500'}`}></div>
          <span className="font-mono text-[10px] text-gray-500">{id}</span>
        </div>
        <div className="p-2 border border-white/10 rounded-sm text-[#4CA2FF]">
          <Icon />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-grow flex flex-col justify-center items-center text-center my-4">
        <h3 className={`${featured ? 'text-3xl' : 'text-xl'} font-bold text-white mb-2 group-hover:text-[#4CA2FF] transition-colors max-w-[80%]`}>
          {title}
        </h3>
        
        {/* Confidential Stamp */}
        <div className="relative mt-4 transform -rotate-6 select-none group-hover:rotate-0 group-hover:scale-105 transition-transform duration-300">
          <div className="border-4 border-dashed border-white/10 px-4 py-2 text-white/10 text-2xl md:text-4xl font-black tracking-widest uppercase mix-blend-overlay group-hover:text-[#4CA2FF]/20 group-hover:border-[#4CA2FF]/20">
            CONFIDENTIAL
          </div>
          <div className="absolute inset-0 text-[#CCFF00]/0 group-hover:text-[#CCFF00]/10 flex items-center justify-center font-black tracking-widest uppercase blur-sm transition-colors duration-100">
            CONFIDENTIAL
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="relative z-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-4 font-mono text-xs">
        <div>
          <div className="text-gray-500 mb-1">VOL (SUI)</div>
          <div className="text-white text-lg">{volume}</div>
        </div>
        <div className="text-right">
          <div className="text-gray-500 mb-1">AGENTS</div>
          <div className="text-white text-lg">{agents}</div>
        </div>
      </div>
    </article>
  );
};
