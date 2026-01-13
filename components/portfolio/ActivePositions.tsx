'use client';

import { useState } from 'react';
import Link from 'next/link';
import DecryptionText from '@/components/shared/DecryptionText';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useCurrentAccount } from '@mysten/dapp-kit';
import useSeal from '@/hooks/useSeal';
import { useToast } from '@/hooks/useToast';

const Icons = {
  Lock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Check: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
  Fingerprint: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 6" strokeWidth="2"/><path d="M5 15.8c.7 2.3 2.8 4 5.2 4.2 2.7.2 5.1-1.6 5.8-4.2" strokeWidth="2"/><path d="M8 12a4 4 0 0 1 8 0" strokeWidth="2"/><path d="M12 16v.01" strokeWidth="2"/></svg>,
};

export default function ActivePositions() {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [decryptedOptions, setDecryptedOptions] = useState<Record<string, string>>({});
  const [decrypting, setDecrypting] = useState<string | null>(null);
  const { activePositions, isLoading } = usePortfolio();
  const currentAccount = useCurrentAccount();
  const { decrypt } = useSeal();
  const { addToast } = useToast();
  
  const handleDecrypt = async (pos: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (decryptedOptions[pos.id] || decrypting === pos.id) return;
    
    setDecrypting(pos.id);
    
    try {
      if (!pos.encryptedOption) {
        throw new Error('No encrypted option found');
      }
      
      console.log('Encrypted option (base64):', pos.encryptedOption);
      console.log('Encrypted option length:', pos.encryptedOption.length);
      
      // Convert base64 string to Uint8Array properly
      const base64String = pos.encryptedOption;
      const binaryString = atob(base64String);
      const encryptedBytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        encryptedBytes[i] = binaryString.charCodeAt(i);
      }
      
      if (!encryptedBytes || encryptedBytes.length === 0) {
        throw new Error('Invalid encrypted data');
      }
      
      console.log('Decrypting with bytes:', encryptedBytes);
      console.log('Bytes length:', encryptedBytes.length);
      console.log('First 20 bytes:', Array.from(encryptedBytes.slice(0, 20)));
      
      // User decrypting their own prediction - requires seal_approve with market and prediction IDs
      const decryptedBytes = await decrypt(encryptedBytes, pos.marketId, pos.id);
      
      if (!decryptedBytes) {
        throw new Error('Decryption returned no data');
      }
      
      const decryptedOption = new TextDecoder().decode(decryptedBytes);
      console.log('Successfully decrypted:', decryptedOption);
      
      setDecryptedOptions(prev => ({
        ...prev,
        [pos.id]: decryptedOption,
      }));
    } catch (error: any) {
      console.error('Decrypt error:', error);
      addToast(`Failed to decrypt: ${error.message || 'Unknown error'}`, 'error');
    } finally {
      setDecrypting(null);
    }
  };
  
  if (!currentAccount) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500">CONNECT WALLET TO VIEW POSITIONS</p>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500 animate-pulse">SCANNING BLOCKCHAIN...</p>
      </div>
    );
  }
  
  if (activePositions.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500">NO ACTIVE POSITIONS</p>
        <p className="font-mono text-xs text-gray-600 mt-2">Place predictions on markets to see them here</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono text-sm font-bold text-gray-300 flex items-center gap-2">
          <Icons.Lock className="text-[#CCFF00]" /> ENCRYPTED POSITIONS
        </h3>
        <div className="text-[10px] font-mono text-gray-500">SYNCED WITH WALRUS</div>
      </div>

      <div className="space-y-2">
        {activePositions.map((pos, idx) => {
          const statusText = pos.status === 'awaiting_settlement' ? 'PENDING SETTLEMENT' : 'ACTIVE';
          const amountDisplay = Math.floor(pos.amount * 100) / 100;
          
          return (
            <Link
              key={pos.id}
              href={`/markets/${pos.marketId}`}
              onMouseEnter={() => setHoveredRow(pos.id)}
              onMouseLeave={() => setHoveredRow(null)}
              className="group relative flex items-center justify-between p-6 bg-[#0F1016]/80 border border-white/5 hover:border-[#CCFF00]/30 backdrop-blur-xl transition-all cursor-pointer overflow-hidden"
            >
              {/* Scanning Light Effect */}
              <div className="absolute top-0 bottom-0 w-[4px] bg-[#CCFF00] opacity-0 group-hover:opacity-100 group-hover:animate-[scan-horizontal_1.5s_linear_infinite] z-0 pointer-events-none blur-[4px]"></div>
              
              <div className="relative z-10 flex items-center gap-6 w-1/3">
                <div className="w-10 h-10 flex items-center justify-center border border-white/10 bg-black/50 text-gray-500 font-mono text-xs">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div>
                  <div className="text-white font-bold text-lg mb-1 line-clamp-1">{pos.marketTitle}</div>
                  <div className="text-[10px] font-mono text-gray-500 flex items-center gap-2">
                    <span>STATUS: {statusText}</span>
                    <Icons.Check className="w-3 h-3 text-[#CCFF00]" />
                  </div>
                </div>
              </div>

              {/* Decryption Lens Cell */}
              <div className="relative z-10 w-1/4 text-center">
                {decryptedOptions[pos.id] ? (
                  <div className="font-mono text-sm text-[#CCFF00]">
                    <div className="font-bold">{decryptedOptions[pos.id]}</div>
                    <div className="text-[10px] text-gray-500 mt-1">DECRYPTED</div>
                  </div>
                ) : (
                  <button
                    onClick={(e) => handleDecrypt(pos, e)}
                    disabled={decrypting === pos.id}
                    className="font-mono text-sm tracking-widest text-gray-500 hover:text-[#CCFF00] transition-colors disabled:opacity-50"
                  >
                    {decrypting === pos.id ? (
                      <>
                        <div className="animate-pulse">DECRYPTING...</div>
                        <div className="text-[10px] text-gray-600 mt-1">Please wait</div>
                      </>
                    ) : (
                      <>
                        <DecryptionText text=">> ENCRYPTED <<" reveal={hoveredRow === pos.id} />
                        <div className="text-[10px] text-gray-600 mt-1">
                          Click to decrypt
                        </div>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="relative z-10 w-1/4 text-right">
                <div className="font-mono text-[#CCFF00] text-xl font-bold">{amountDisplay} SUI</div>
                <div className="text-[10px] text-gray-500">LOCKED</div>
              </div>

              <div className="relative z-10 w-10 flex justify-end text-gray-600 group-hover:text-[#CCFF00] transition-colors">
                <Icons.Fingerprint className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
