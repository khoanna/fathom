'use client';

import { useState } from 'react';
import DecryptionText from '@/components/shared/DecryptionText';

const Icons = {
  Lock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Check: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
  Fingerprint: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 6" strokeWidth="2"/><path d="M5 15.8c.7 2.3 2.8 4 5.2 4.2 2.7.2 5.1-1.6 5.8-4.2" strokeWidth="2"/><path d="M8 12a4 4 0 0 1 8 0" strokeWidth="2"/><path d="M12 16v.01" strokeWidth="2"/></svg>,
};

const positions = [
  { id: 1, event: "BTC > $100k", outcome: "YES", amount: "500 SUI", blob: "0x8a...21" },
  { id: 2, event: "FED RATE CUT", outcome: "NO", amount: "1,200 SUI", blob: "0x1b...99" },
  { id: 3, event: "SUI UPGRADE", outcome: "YES", amount: "250 SUI", blob: "0x7c...44" },
];

export default function ActivePositions() {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  return (
    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono text-sm font-bold text-gray-300 flex items-center gap-2">
          <Icons.Lock className="text-[#CCFF00]" /> ENCRYPTED POSITIONS
        </h3>
        <div className="text-[10px] font-mono text-gray-500">SYNCED WITH WALRUS</div>
      </div>

      <div className="space-y-2">
        {positions.map((pos, idx) => (
          <div 
            key={pos.id}
            onMouseEnter={() => setHoveredRow(pos.id)}
            onMouseLeave={() => setHoveredRow(null)}
            className="group relative flex items-center justify-between p-6 bg-[#0F1016]/80 border border-white/5 hover:border-[#CCFF00]/30 backdrop-blur-xl transition-all cursor-crosshair overflow-hidden"
          >
            {/* Scanning Light Effect */}
            <div className="absolute top-0 bottom-0 w-[4px] bg-[#CCFF00] opacity-0 group-hover:opacity-100 group-hover:animate-[scan-horizontal_1.5s_linear_infinite] z-0 pointer-events-none blur-[4px]"></div>
            
            <div className="relative z-10 flex items-center gap-6 w-1/3">
              <div className="w-10 h-10 flex items-center justify-center border border-white/10 bg-black/50 text-gray-500 font-mono text-xs">
                0{idx + 1}
              </div>
              <div>
                <div className="text-white font-bold text-lg mb-1">{pos.event}</div>
                <div className="text-[10px] font-mono text-gray-500 flex items-center gap-2">
                  <span>BLOB ID: {pos.blob}</span>
                  <Icons.Check className="w-3 h-3 text-[#CCFF00]" />
                </div>
              </div>
            </div>

            {/* Decryption Lens Cell */}
            <div className="relative z-10 w-1/4 text-center">
              <div className="font-mono text-sm tracking-widest">
                <DecryptionText text={`>> ${pos.outcome} <<`} reveal={hoveredRow === pos.id} />
              </div>
            </div>

            <div className="relative z-10 w-1/4 text-right">
              <div className="font-mono text-[#CCFF00] text-xl font-bold">{pos.amount}</div>
              <div className="text-[10px] text-gray-500">LOCKED</div>
            </div>

            <div className="relative z-10 w-10 flex justify-end text-gray-600 group-hover:text-[#CCFF00] transition-colors">
              <Icons.Fingerprint className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
