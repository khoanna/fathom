'use client';

import { useState } from 'react';

const Icons = {
  Check: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
  Lock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Unlock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1" strokeWidth="2"/></svg>,
  Briefcase: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  History: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="12 8 12 12 14 14"/><path d="M3.05 11a9 9 0 1 1 .5 9m-.5-9v-5.5h-5.5"/></svg>,
};

export default function PositionHistory() {
  const [claiming, setClaiming] = useState<number | null>(null);

  const handleClaim = (id: number) => {
    setClaiming(id);
    setTimeout(() => setClaiming(null), 2000);
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono text-sm font-bold text-gray-300 flex items-center gap-2">
          <Icons.History className="text-[#4CA2FF]" /> SETTLED OPERATIONS
        </h3>
        <div className="text-[10px] font-mono text-gray-500">ORACLE VERIFIED</div>
      </div>

      <div className="space-y-3">
        {/* Winning Item */}
        <div className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-[#CCFF00]/20 hover:bg-[#CCFF00]/5 transition-all">
          <div className="flex items-center gap-6 w-1/3">
            <div className="p-2 border border-[#CCFF00]/30 rounded text-[#CCFF00]">
              <Icons.Check className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">ETH ETF APPROVAL</div>
              <div className="text-[10px] font-mono text-[#CCFF00]">OUTCOME: YES (WIN)</div>
            </div>
          </div>

          <div className="w-1/4 text-center">
            <span className="font-mono text-sm text-gray-400">P/L: </span>
            <span className="font-mono text-lg text-[#CCFF00] font-bold">+420.0 SUI</span>
          </div>

          <div className="w-1/4 text-right flex justify-end">
            <button 
              onClick={() => handleClaim(1)}
              className="px-6 py-2 bg-[#CCFF00] text-black text-xs font-bold font-mono hover:bg-white transition-colors flex items-center gap-2 skew-x-[-10deg]"
            >
              <span className="skew-x-[10deg] flex items-center gap-2">
                {claiming === 1 ? (
                  <span className="animate-pulse">UNLOCKING VAULT...</span>
                ) : (
                  <>
                    <Icons.Unlock className="w-4 h-4" /> EXTRACT VALUE
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Losing Item */}
        <div className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-white/5 opacity-60 grayscale hover:grayscale-0 transition-all">
          <div className="flex items-center gap-6 w-1/3">
            <div className="p-2 border border-white/10 rounded text-gray-500">
              <Icons.Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">SOLANA DOWNTIME</div>
              <div className="text-[10px] font-mono text-gray-400">OUTCOME: NO (LOSS)</div>
            </div>
          </div>

          <div className="w-1/4 text-center">
            <span className="font-mono text-sm text-gray-500">P/L: </span>
            <span className="font-mono text-lg text-red-500 font-bold">-100.0 SUI</span>
          </div>

          <div className="w-1/4 text-right flex justify-end">
            <span className="px-4 py-2 border border-red-500/30 text-red-500 text-xs font-mono">
              LIQUIDATED
            </span>
          </div>
        </div>

        {/* Claimed Item */}
        <div className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-[#4CA2FF]/20">
          <div className="flex items-center gap-6 w-1/3">
            <div className="p-2 border border-[#4CA2FF]/30 rounded text-[#4CA2FF]">
              <Icons.Briefcase className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">BTC HALVING DATE</div>
              <div className="text-[10px] font-mono text-[#4CA2FF]">OUTCOME: APRIL (WIN)</div>
            </div>
          </div>

          <div className="w-1/4 text-center">
            <span className="font-mono text-sm text-gray-400">P/L: </span>
            <span className="font-mono text-lg text-[#4CA2FF] font-bold">+1,200.0 SUI</span>
          </div>

          <div className="w-1/4 text-right flex justify-end">
            <span className="flex items-center gap-2 text-[#4CA2FF] text-xs font-mono font-bold">
              <Icons.Check className="w-4 h-4" /> EXTRACTED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
