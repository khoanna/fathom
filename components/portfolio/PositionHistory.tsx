'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useCurrentAccount, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID } from '@/constants/contract';
import useSeal from '@/hooks/useSeal';
import { useToast } from '@/hooks/useToast';

const Icons = {
  Check: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
  Lock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Unlock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1" strokeWidth="2"/></svg>,
  Briefcase: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  History: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="12 8 12 12 14 14"/><path d="M3.05 11a9 9 0 1 1 .5 9m-.5-9v-5.5h-5.5"/></svg>,
};

export default function PositionHistory() {
  const [claiming, setClaiming] = useState<string | null>(null);
  const [decryptedOptions, setDecryptedOptions] = useState<Record<string, string>>({});
  const [decrypting, setDecrypting] = useState<string | null>(null);
  const { settledPositions, isLoading, refetch } = usePortfolio();
  const currentAccount = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const { decrypt } = useSeal();
  const { addToast } = useToast();
  const [locallyClaimed, setLocallyClaimed] = useState<Set<string>>(new Set());

  const handleDecrypt = async (pos: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (decryptedOptions[pos.id] || decrypting === pos.id) return;
    
    setDecrypting(pos.id);
    
    try {
      if (!pos.encryptedOption) {
        throw new Error('No encrypted option found');
      }
      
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
      
      // User decrypting their own prediction - requires seal_approve
      const decryptedBytes = await decrypt(encryptedBytes, pos.marketId, pos.id);
      
      if (!decryptedBytes) {
        throw new Error('Decryption returned no data');
      }
      
      const decryptedOption = new TextDecoder().decode(decryptedBytes);
      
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

  const handleClaim = async (position: any) => {
    if (!currentAccount || !position.winningOption) return;
    
    setClaiming(position.id);
    
    try {
      if (!position.encryptedOption) {
        throw new Error('No encrypted option found');
      }
      
      // Decrypt the encrypted option to get the original prediction
      // Convert base64 string to Uint8Array properly
      const base64String = position.encryptedOption;
      const binaryString = atob(base64String);
      const encryptedBytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        encryptedBytes[i] = binaryString.charCodeAt(i);
      }
      
      if (!encryptedBytes || encryptedBytes.length === 0) {
        throw new Error('Invalid encrypted data');
      }
      
      // User decrypting their own prediction for claiming
      const decryptedBytes = await decrypt(encryptedBytes, position.marketId, position.id);
      
      if (!decryptedBytes) {
        throw new Error('Decryption returned no data');
      }
      
      const decryptedOption = new TextDecoder().decode(decryptedBytes);
      
      // Create transaction to claim rewards
      const tx = new Transaction();
      
      tx.moveCall({
        target: `${PACKAGE_ID}::market::claim_rewards`,
        arguments: [
          tx.object(position.marketId),
          tx.object(position.id), // The prediction object ID
          tx.pure.string(decryptedOption),
        ],
      });
      
      
      await new Promise((resolve, reject) => {
        signAndExecute(
          { transaction: tx },
          {
            onSuccess: (result) => {
              addToast('Rewards claimed successfully!', 'success');
              setLocallyClaimed(prev => new Set(prev).add(position.id));
              refetch(); // Refresh portfolio data
              resolve(result);
            },
            onError: (error) => {
              addToast(`Failed to claim: ${error.message}`, 'error');
              reject(error);
            },
          }
        );
      });
    } catch (error: any) {
      console.error('Claim error:', error);
      addToast(`Claim failed: ${error.message || 'Unknown error'}`, 'error');
    } finally {
      setClaiming(null);
    }
  };

  if (!currentAccount) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500">CONNECT WALLET TO VIEW HISTORY</p>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500 animate-pulse">LOADING HISTORY...</p>
      </div>
    );
  }
  
  if (settledPositions.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="font-mono text-gray-500">NO SETTLED POSITIONS</p>
        <p className="font-mono text-xs text-gray-600 mt-2">Your settled markets will appear here</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono text-sm font-bold text-gray-300 flex items-center gap-2">
          <Icons.History className="text-[#4CA2FF]" /> SETTLED OPERATIONS
        </h3>
        <div className="text-[10px] font-mono text-gray-500">ORACLE VERIFIED</div>
      </div>

      <div className="space-y-3">
        {settledPositions.map((pos) => {
          const isWon = pos.status === 'won';
          const isClaimed = pos.status === 'claimed' || locallyClaimed.has(pos.id);
          const pnl = pos.pnl || 0;
          const totalReturn = pos.amount + pnl;
          const pnlDisplay = Math.floor(pnl * 100) / 100;
          const amountDisplay = Math.floor(pos.amount * 100) / 100;

          if (isWon && !isClaimed) {
            // Winning position - can claim
            return (
              <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-[#CCFF00]/20 hover:bg-[#CCFF00]/5 transition-all">
                <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                  <div className="p-2 border border-[#CCFF00]/30 rounded text-[#CCFF00]">
                    <Icons.Check className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                    <div className="text-[10px] font-mono text-[#CCFF00] flex items-center gap-2">
                      <span>OUTCOME: {pos.winningOption} (WIN)</span>
                      {decryptedOptions[pos.id] ? (
                        <span className="text-white">- Your prediction: {decryptedOptions[pos.id]}</span>
                      ) : (
                        <button
                          onClick={(e) => handleDecrypt(pos, e)}
                          disabled={decrypting === pos.id}
                          className="text-gray-400 hover:text-white underline disabled:opacity-50"
                        >
                          {decrypting === pos.id ? 'Decrypting...' : 'Decrypt to see your prediction'}
                        </button>
                      )}
                    </div>
                  </div>
                </Link>

                <div className="w-1/4 text-center">
                  <span className="font-mono text-sm text-gray-400">P/L: </span>
                  <span className="font-mono text-lg text-[#CCFF00] font-bold">+{pnlDisplay} SUI</span>
                </div>

                <div className="w-1/4 text-right flex justify-end">
                  <button 
                    onClick={() => handleClaim(pos)}
                    disabled={!!claiming}
                    className="px-6 py-2 bg-[#CCFF00] text-black text-xs font-bold font-mono hover:bg-white transition-colors flex items-center gap-2 skew-x-[-10deg] disabled:opacity-50"
                  >
                    <span className="skew-x-[10deg] flex items-center gap-2">
                      {claiming === pos.id ? (
                        <span className="animate-pulse">UNLOCKING...</span>
                      ) : (
                        <>
                          <Icons.Unlock className="w-4 h-4" /> CLAIM {Math.floor(totalReturn * 100) / 100} SUI
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </div>
            );
          } else if (isClaimed) {
            // Already claimed
            return (
              <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-[#4CA2FF]/20">
                <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                  <div className="p-2 border border-[#4CA2FF]/30 rounded text-[#4CA2FF]">
                    <Icons.Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                    <div className="text-[10px] font-mono text-[#4CA2FF] flex items-center gap-2">
                      <span>OUTCOME: {pos.winningOption} (CLAIMED)</span>
                      {decryptedOptions[pos.id] ? (
                        <span className="text-white">- Your prediction: {decryptedOptions[pos.id]}</span>
                      ) : (
                        <button
                          onClick={(e) => handleDecrypt(pos, e)}
                          disabled={decrypting === pos.id}
                          className="text-gray-400 hover:text-white underline disabled:opacity-50"
                        >
                          {decrypting === pos.id ? 'Decrypting...' : 'Decrypt to see your prediction'}
                        </button>
                      )}
                    </div>
                  </div>
                </Link>

                <div className="w-1/4 text-center">
                  <span className="font-mono text-sm text-gray-400">P/L: </span>
                  <span className="font-mono text-lg text-[#4CA2FF] font-bold">+{pnlDisplay} SUI</span>
                </div>

                <div className="w-1/4 text-right flex justify-end">
                  <span className="px-4 py-2 border border-[#4CA2FF]/30 text-[#4CA2FF] text-xs font-mono">
                    CLAIMED ✓
                  </span>
                </div>
              </div>
            );
          } else if (pos.status === 'settled') {
            // Settled but outcome unknown (needs decryption)
            const decryptedOption = decryptedOptions[pos.id];
            
            // If decrypted, check if won or lost
            if (decryptedOption) {
              const isWin = decryptedOption === pos.winningOption;
              
              if (isWin) {
                // Decrypted and WON - Show Claim UI
                 return (
                  <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-[#CCFF00]/20 hover:bg-[#CCFF00]/5 transition-all animate-in fade-in zoom-in duration-300">
                    <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                      <div className="p-2 border border-[#CCFF00]/30 rounded text-[#CCFF00]">
                        <Icons.Check className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                        <div className="text-[10px] font-mono text-[#CCFF00] flex items-center gap-2">
                          <span>OUTCOME: {pos.winningOption} (WIN)</span>
                          <span className="text-white">- Your prediction: {decryptedOptions[pos.id]}</span>
                        </div>
                      </div>
                    </Link>

                    <div className="w-1/4 text-center">
                      <span className="font-mono text-sm text-gray-400">P/L: </span>
                      {/* Calculate PnL roughly since we don't have vault info here easily, or fetch it properly in hook */}
                      <span className="font-mono text-lg text-[#CCFF00] font-bold">READY TO CLAIM</span>
                    </div>

                    <div className="w-1/4 text-right flex justify-end">
                      <button 
                        onClick={() => handleClaim(pos)}
                        disabled={!!claiming}
                        className="px-6 py-2 bg-[#CCFF00] text-black text-xs font-bold font-mono hover:bg-white transition-colors flex items-center gap-2 skew-x-[-10deg] disabled:opacity-50"
                      >
                        <span className="skew-x-[10deg] flex items-center gap-2">
                          {claiming === pos.id ? (
                            <span className="animate-pulse">UNLOCKING...</span>
                          ) : (
                            <>
                              <Icons.Unlock className="w-4 h-4" /> CLAIM REWARD
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              } else {
                // Decrypted and LOST - Show Loss UI
                return (
                  <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-white/5 opacity-60 grayscale hover:grayscale-0 transition-all animate-in fade-in zoom-in duration-300">
                    <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                      <div className="p-2 border border-white/10 rounded text-gray-500">
                        <Icons.Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                        <div className="text-[10px] font-mono text-gray-400 flex items-center gap-2">
                          <span>OUTCOME: {pos.winningOption} (LOSS)</span>
                          <span className="text-white">- Your prediction: {decryptedOptions[pos.id]}</span>
                        </div>
                      </div>
                    </Link>

                    <div className="w-1/4 text-center">
                      <span className="font-mono text-sm text-gray-500">P/L: </span>
                      <span className="font-mono text-lg text-red-500 font-bold">-{amountDisplay} SUI</span>
                    </div>

                    <div className="w-1/4 text-right flex justify-end">
                      <span className="px-4 py-2 border border-red-500/30 text-red-500 text-xs font-mono">
                        LIQUIDATED
                      </span>
                    </div>
                  </div>
                );
              }
            } else {
              // Not decrypted yet - Show Reveal UI
              return (
                 <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-white/10 hover:border-white/30 transition-all">
                  <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                    <div className="p-2 border border-white/10 rounded text-white">
                      <Icons.History className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                      <div className="text-[10px] font-mono text-yellow-500 flex items-center gap-2">
                        <span>Status: SETTLED - DECRYPTION REQUIRED</span>
                      </div>
                    </div>
                  </Link>

                  <div className="w-1/4 text-center">
                    <span className="font-mono text-xs text-gray-500">RESULT PENDING</span>
                  </div>

                  <div className="w-1/4 text-right flex justify-end">
                    <button 
                      onClick={(e) => handleDecrypt(pos, e)}
                      disabled={decrypting === pos.id}
                      className="px-6 py-2 border border-white/20 text-white text-xs font-bold font-mono hover:bg-white hover:text-black transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                       {decrypting === pos.id ? (
                          <span className="animate-pulse">DECRYPTING...</span>
                        ) : (
                          <>
                             REVEAL RESULT
                          </>
                        )}
                    </button>
                  </div>
                </div>
              );
            }
          } else {
            // Lost position (This case should be covered by 'settled' + decryption check now, 
            // but keeping fallback for legacy or explicit lost status)
            return (
              <div key={pos.id} className="relative flex items-center justify-between p-6 bg-[#0F1016]/40 border border-white/5 opacity-60 grayscale hover:grayscale-0 transition-all">
                <Link href={`/markets/${pos.marketId}`} className="flex items-center gap-6 w-1/3 hover:opacity-80 transition-opacity">
                  <div className="p-2 border border-white/10 rounded text-gray-500">
                    <Icons.Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg line-clamp-1">{pos.marketTitle}</div>
                    <div className="text-[10px] font-mono text-gray-400 flex items-center gap-2">
                      <span>OUTCOME: {pos.winningOption} (LOSS)</span>
                      {decryptedOptions[pos.id] ? (
                        <span className="text-white">- Your prediction: {decryptedOptions[pos.id]}</span>
                      ) : (
                        <button
                          onClick={(e) => handleDecrypt(pos, e)}
                          disabled={decrypting === pos.id}
                          className="text-gray-400 hover:text-white underline disabled:opacity-50"
                        >
                          {decrypting === pos.id ? 'Decrypting...' : 'Decrypt to see your prediction'}
                        </button>
                      )}
                    </div>
                  </div>
                </Link>

                <div className="w-1/4 text-center">
                  <span className="font-mono text-sm text-gray-500">P/L: </span>
                  <span className="font-mono text-lg text-red-500 font-bold">-{amountDisplay} SUI</span>
                </div>

                <div className="w-1/4 text-right flex justify-end">
                  <span className="px-4 py-2 border border-red-500/30 text-red-500 text-xs font-mono">
                    LIQUIDATED
                  </span>
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
}