'use client';

import CircularProgress from '@/components/shared/CircularProgress';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { truncateAddress } from '@/libs/utils';
import { usePortfolio } from '@/hooks/usePortfolio';

const Icons = {
  Shield: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" strokeWidth="2"/></svg>,
};

export default function PortfolioHeader() {
  const currentAccount = useCurrentAccount();
  const { stats } = usePortfolio();
  
  const address = currentAccount?.address || '0x000...000';
  const displayAddress = truncateAddress(address, 3);
  
  // Calculate TVL ratio (percentage of total positions that are active)
  const tvlRatio = stats.totalPositions > 0 
    ? Math.round((stats.activePositions / stats.totalPositions) * 100) 
    : 0;
  
  const accuracy = Math.round(stats.winRate);
  
  return (
    <div className="glass-panel p-6 mb-12 flex flex-col md:flex-row items-center justify-between gap-8 border border-white/5 relative overflow-hidden">
      
      <div className="flex items-center gap-6 z-10">
        {/* Hexagon Avatar */}
        <div className="w-24 h-24 relative flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#4CA2FF] drop-shadow-[0_0_10px_rgba(76,162,255,0.3)]">
            <path d="M50 0 L93.3 25 L93.3 75 L50 100 L6.7 75 L6.7 25 Z" fill="none" stroke="currentColor" strokeWidth="2" />
            <image href="https://api.dicebear.com/7.x/pixel-art/svg?seed=Oyster" x="15" y="15" width="70" height="70" clipPath="polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" />
          </svg>
        </div>
        
        <div>
          <div className="font-mono text-xs text-gray-500 mb-1">AGENT IDENTIFIER</div>
          <h2 className="text-2xl font-bold font-mono text-white tracking-widest">{displayAddress}</h2>
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-[#4CA2FF]/10 border border-[#4CA2FF]/30 rounded-full">
            <div className="w-2 h-2 bg-[#4CA2FF] rounded-full animate-pulse"></div>
            <span className="text-[10px] font-mono text-[#4CA2FF] font-bold">LEVEL 3 ANALYST</span>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex gap-8 z-10">
        <CircularProgress value={tvlRatio} label="TVL RATIO" />
        <CircularProgress value={accuracy} label="ACCURACY" color="#CCFF00" />
        <div className="flex flex-col justify-center items-end">
          <span className="text-[10px] font-mono text-gray-500 mb-1">UNCLAIMED YIELD</span>
          <span className="text-3xl font-bold font-mono text-[#CCFF00] drop-shadow-[0_0_5px_rgba(204,255,0,0.5)]">
            {Math.floor(stats.unclaimedRewards * 100) / 100} SUI
          </span>
        </div>
      </div>
    </div>
  );
}
