'use client';

import React, { useState } from 'react';

const Icons = {
  Lock: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Check: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
};

export const BetConsole: React.FC = () => {
  const [betSide, setBetSide] = useState<'YES' | 'NO'>('YES');
  const [betAmount, setBetAmount] = useState('');
  const [betStatus, setBetStatus] = useState<'IDLE' | 'SCANNING' | 'UPLOADING' | 'CONFIRMED'>('IDLE');

  const handleCommit = () => {
    if (!betAmount) return;
    setBetStatus('SCANNING');
    setTimeout(() => setBetStatus('UPLOADING'), 1500);
    setTimeout(() => setBetStatus('CONFIRMED'), 4500);
  };

  return (
    <div className="sticky top-28 glass-panel border border-[#4CA2FF]/20 shadow-[0_0_50px_rgba(76,162,255,0.1)] p-0 overflow-hidden flex flex-col">
      {/* Status Bar */}
      <div className="bg-[#0F1016] border-b border-white/10 p-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-[#CCFF00] rounded-full animate-pulse"></div>
          <span className="font-mono text-xs font-bold text-[#CCFF00] tracking-widest">ACTIVE</span>
        </div>
        <div className="font-mono text-[10px] text-gray-500">SECURE_CHANNEL_ESTABLISHED</div>
      </div>

      <div className="p-6 space-y-8">
        {/* Outcome Selector (Binary Switch) */}
        <div className="space-y-3">
          <label className="font-mono text-xs text-gray-400 uppercase tracking-wider">Select Outcome</label>
          <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-lg border border-white/10">
            <button 
              onClick={() => setBetSide('YES')}
              className={`py-3 font-mono font-bold text-sm transition-all rounded ${betSide === 'YES' ? 'bg-[#CCFF00] text-black shadow-[0_0_15px_rgba(204,255,0,0.4)]' : 'text-gray-500 hover:text-white'}`}
            >
              YES
            </button>
            <button 
              onClick={() => setBetSide('NO')}
              className={`py-3 font-mono font-bold text-sm transition-all rounded ${betSide === 'NO' ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'text-gray-500 hover:text-white'}`}
            >
              NO
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-3">
          <label className="font-mono text-xs text-gray-400 uppercase tracking-wider">Commit Amount (SUI)</label>
          <div className="relative">
            <input 
              type="number" 
              value={betAmount}
              onChange={(e) => setBetAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-black/40 border border-white/20 p-4 font-mono text-2xl text-white outline-none focus:border-[#4CA2FF] transition-colors"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-gray-500">
              BALANCE: 420.69
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="border border-white/5 bg-white/5 p-4 rounded font-mono text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">PROTOCOL FEE</span>
            <span className="text-white">0.1%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">EST. GAS</span>
            <span className="text-white">0.002 SUI</span>
          </div>
        </div>

        {/* The COMMIT Button (Masterpiece) */}
        <button 
          onClick={handleCommit}
          disabled={betStatus !== 'IDLE' || !betAmount}
          className="w-full relative h-16 bg-[#0F1016] border border-[#4CA2FF] overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {/* Idle State */}
          {betStatus === 'IDLE' && (
            <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:bg-[#4CA2FF] group-hover:text-black transition-colors duration-300">
              <Icons.Lock />
              <span className="font-mono font-bold tracking-widest">ENCRYPT & SEAL POSITION</span>
            </div>
          )}

          {/* Scanning Animation */}
          {betStatus === 'SCANNING' && (
            <div className="absolute inset-0 bg-[#4CA2FF] flex items-center justify-center">
              <div className="absolute left-0 top-0 h-full bg-white/20 w-full animate-[scan-horizontal_1s_ease-in-out_infinite]"></div>
              <span className="font-mono font-bold text-black z-10">ENCRYPTING DATA...</span>
            </div>
          )}

          {/* Uploading */}
          {betStatus === 'UPLOADING' && (
            <div className="absolute inset-0 bg-black flex items-center justify-center border-t-2 border-[#CCFF00]">
              <span className="font-mono text-[#CCFF00] animate-pulse">UPLOADING TO WALRUS...</span>
            </div>
          )}

          {/* Confirmed */}
          {betStatus === 'CONFIRMED' && (
            <div className="absolute inset-0 bg-[#CCFF00] flex items-center justify-center gap-2">
              <div className="text-black"><Icons.Check /></div>
              <span className="font-mono font-bold text-black">HASH CONFIRMED</span>
            </div>
          )}
          
          {/* Striped Background Pattern */}
          {betStatus === 'IDLE' && <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#4CA2FF_10px,#4CA2FF_20px)] pointer-events-none"></div>}
        </button>

        {/* Walrus Blob ID */}
        {betStatus === 'CONFIRMED' && (
          <div className="text-center animate-in fade-in slide-in-from-top-2">
            <div className="font-mono text-[10px] text-gray-500 mb-1">WALRUS BLOB ID GENERATED</div>
            <div className="font-mono text-xs text-[#4CA2FF] break-all bg-[#4CA2FF]/10 p-2 border border-[#4CA2FF]/20 rounded">
              0x71a2...b94c
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
