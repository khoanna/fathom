"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useMarket } from '@/hooks/useMarket';
import { useOracle } from '@/hooks/useOracle';
import { useCurrentAccount } from '@mysten/dapp-kit';
import Link from 'next/link';

// --- ICONS ---
const Icons = {
  Scale: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zm-8 0-3-8-3 8c.87.65 1.92 1 3 1s2.13-.35 3-1zm4-4v-8m-5 5 5-5 5 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  AlertTriangle: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>,
  Clock: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Check: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>,
  X: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Coins: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/></svg>,
  Gavel: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/></svg>,
  Flag: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>,
  User: ({ className }: { className?: string }) => <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
};

interface OracleMarket {
  id: string;
  title: string;
  status: 'LIVE' | 'AWAITING_SETTLEMENT' | 'SETTLED';
  deadline: number;
  volume: string;
  options: string[];
  oracleRequestId: string | null;
  oracleStatus?: {
    proposedWinningOption: string | null;
    proposalTime: number;
    challengeEndTime: number;
    isDisputed: boolean;
    isReadyToSettle: boolean;
    isSettled: boolean;
    proposer: string | null;
  } | null;
}

const OraclePage = () => {
  const { markets, isLoading, fetchOracleStatus, refetchMarkets } = useMarket();
  const { proposeResult, disputeProposal, getChallengeTimeRemaining, MIN_BOND, CHALLENGE_WINDOW } = useOracle();
  const currentAccount = useCurrentAccount();
  
  const [oracleMarkets, setOracleMarkets] = useState<OracleMarket[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<OracleMarket | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [filter, setFilter] = useState<'ALL' | 'NEEDS_PROPOSAL' | 'PENDING' | 'READY'>('ALL');
  const [actionMode, setActionMode] = useState<'propose' | 'dispute'>('propose');
  
  const holdTimerRef = useRef<number | null>(null);

  // Fetch oracle status for all markets
  useEffect(() => {
    const loadOracleStatuses = async () => {
      const marketsWithOracle: OracleMarket[] = [];
      
      for (const market of markets) {
        if (market.oracleRequestId) {
          const oracleStatus = await fetchOracleStatus(market.oracleRequestId);
          console.log('Oracle status for market:', market.id, oracleStatus);
          marketsWithOracle.push({
            ...market,
            oracleStatus,
          });
        } else {
          console.log('Market has no oracleRequestId:', market.id);
          marketsWithOracle.push({
            ...market,
            oracleStatus: null,
          });
        }
      }
      
      setOracleMarkets(marketsWithOracle);
    };
    
    if (markets.length > 0) {
      loadOracleStatuses();
    }
  }, [markets]);

  // Filter markets based on oracle status
  const filteredMarkets = oracleMarkets.filter(market => {
    // Only show markets awaiting settlement
    if (market.status !== 'AWAITING_SETTLEMENT') return false;
    
    if (filter === 'NEEDS_PROPOSAL') {
      // Markets that have oracle but no proposal yet (proposalTime === 0)
      // OR markets without oracle at all (legacy markets)
      if (!market.oracleStatus) return true; // No oracle status = needs proposal
      return market.oracleStatus.proposalTime === 0; // Has oracle but no proposal
    }
    if (filter === 'PENDING') {
      // Markets with active proposal, still in challenge period
      if (!market.oracleStatus) return false;
      return market.oracleStatus.proposalTime > 0 && 
             !market.oracleStatus.isReadyToSettle && 
             !market.oracleStatus.isDisputed;
    }
    if (filter === 'READY') {
      if (!market.oracleStatus) return false;
      return market.oracleStatus.isReadyToSettle === true;
    }
    return true;
  });

  // Hold-to-Confirm Logic
  const startHold = () => {
    console.log('startHold called', { actionMode, selectedOption, selectedMarket, isSubmitting });
    if (actionMode === 'propose' && (!selectedOption || !selectedMarket)) {
      console.log('startHold blocked: propose mode but no selectedOption or selectedMarket');
      return;
    }
    if (actionMode === 'dispute' && !selectedMarket) {
      console.log('startHold blocked: dispute mode but no selectedMarket');
      return;
    }
    if (isSubmitting) {
      console.log('startHold blocked: already submitting');
      return;
    }
    
    console.log('Starting hold timer...');
    holdTimerRef.current = window.setInterval(() => {
      setHoldProgress(prev => {
        const next = prev + 2;
        return next >= 100 ? 100 : next;
      });
    }, 30);
  };

  const endHold = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    // Only reset if not yet at 100% (useEffect handles the submission)
    if (holdProgress < 100) {
      setHoldProgress(0);
    }
  };

  useEffect(() => {
    if (holdProgress >= 100 && !isSubmitting) {
      if (holdTimerRef.current) {
        clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      submitAction();
    }
  }, [holdProgress]);

  const submitAction = async () => {
    console.log('submitAction called', { 
      selectedMarket, 
      oracleRequestId: selectedMarket?.oracleRequestId,
      actionMode,
      selectedOption 
    });
    
    if (!selectedMarket?.oracleRequestId) {
      console.error('No oracleRequestId! Market:', selectedMarket);
      return;
    }
    
    setIsSubmitting(true);
    try {
      if (actionMode === 'propose' && selectedOption) {
        console.log('Calling proposeResult...');
        await proposeResult({
          oracleRequestId: selectedMarket.oracleRequestId,
          winningOption: selectedOption,
        });
      } else if (actionMode === 'dispute') {
        console.log('Calling disputeProposal...');
        await disputeProposal({
          oracleRequestId: selectedMarket.oracleRequestId,
        });
      }
      
      // Reset and refresh
      setSelectedMarket(null);
      setSelectedOption(null);
      setHoldProgress(0);
      setActionMode('propose');
      refetchMarkets();
    } catch (error) {
      console.error('Failed to submit:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update countdown every second
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const getOracleStatusBadge = (market: OracleMarket) => {
    if (!market.oracleStatus) return null;
    
    if (market.oracleStatus.isSettled) {
      return <span className="px-2 py-1 text-xs font-mono bg-gray-500/10 text-gray-500 border border-gray-500/30">SETTLED</span>;
    }
    if (market.oracleStatus.isDisputed) {
      return <span className="px-2 py-1 text-xs font-mono bg-red-500/10 text-red-500 border border-red-500/30 animate-pulse">DISPUTED</span>;
    }
    if (market.oracleStatus.isReadyToSettle) {
      return <span className="px-2 py-1 text-xs font-mono bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/30">READY TO SETTLE</span>;
    }
    if (market.oracleStatus.proposedWinningOption) {
      return <span className="px-2 py-1 text-xs font-mono bg-[#4CA2FF]/10 text-[#4CA2FF] border border-[#4CA2FF]/30">CHALLENGE PERIOD</span>;
    }
    return <span className="px-2 py-1 text-xs font-mono bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/30">NEEDS PROPOSAL</span>;
  };

  const canDispute = (market: OracleMarket) => {
    return market.oracleStatus?.proposedWinningOption && 
           !market.oracleStatus.isDisputed && 
           !market.oracleStatus.isReadyToSettle &&
           !market.oracleStatus.isSettled;
  };

  return (
    <main className="relative z-10 pt-24 pb-40 px-0 mx-auto min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 border border-[#CCFF00] bg-[#CCFF00]/10 text-[#CCFF00] flex items-center justify-center">
              <Icons.Scale className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-sans text-white">
                ORACLE <span className="text-[#CCFF00]">NETWORK</span>
              </h1>
              <p className="text-gray-500 text-sm font-mono">Propose and validate market outcomes</p>
            </div>
          </div>
          
          {/* Stats */}
          <div className="glass-panel p-4 flex flex-wrap gap-6 font-mono text-xs">
            <div className="flex items-center gap-2">
              <Icons.Coins className="w-4 h-4 text-[#4CA2FF]" />
              <span className="text-gray-400">BOND REQUIRED:</span>
              <span className="text-[#4CA2FF] font-bold">{(MIN_BOND / 1_000_000_000).toFixed(0)} SUI</span>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Clock className="w-4 h-4 text-[#CCFF00]" />
              <span className="text-gray-400">CHALLENGE WINDOW:</span>
              <span className="text-[#CCFF00] font-bold">{CHALLENGE_WINDOW / 3600000}h</span>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Gavel className="w-4 h-4 text-[#FF6B00]" />
              <span className="text-gray-400">AWAITING PROPOSALS:</span>
              <span className="text-[#FF6B00] font-bold">
                {oracleMarkets.filter(m => m.status === 'AWAITING_SETTLEMENT' && m.oracleStatus && !m.oracleStatus.proposedWinningOption).length}
              </span>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="glass-panel p-6 mb-8 border-l-4 border-[#4CA2FF]">
          <h3 className="font-mono font-bold text-[#4CA2FF] mb-3">HOW THE ORACLE WORKS</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="flex items-start gap-2">
              <span className="text-[#CCFF00] font-bold">1.</span>
              <span className="text-gray-400">Anyone can <span className="text-white">PROPOSE</span> an outcome by staking 1 SUI</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#CCFF00] font-bold">2.</span>
              <span className="text-gray-400">2-hour <span className="text-white">CHALLENGE</span> window for disputes</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#CCFF00] font-bold">3.</span>
              <span className="text-gray-400">If disputed, admin resolves. <span className="text-white">WINNER</span> gets both bonds</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#CCFF00] font-bold">4.</span>
              <span className="text-gray-400">If no dispute, proposer <span className="text-white">EARNS</span> back their bond</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="glass-panel p-2 mb-6 flex gap-2 flex-wrap">
          {(['ALL', 'NEEDS_PROPOSAL', 'PENDING', 'READY'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 text-xs font-mono font-bold transition-all ${
                filter === status
                  ? 'bg-[#CCFF00] text-black shadow-[0_0_10px_rgba(204,255,0,0.4)]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Markets List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-4 border-[#CCFF00] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-500 font-mono text-sm">[ SCANNING ORACLE NETWORK... ]</p>
            </div>
          </div>
        ) : filteredMarkets.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <Icons.Scale className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 font-mono text-sm">[ NO MARKETS AWAITING ORACLE ACTION ]</p>
            <p className="text-gray-600 text-xs mt-2">Check back when markets expire to propose outcomes</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMarkets.map(market => (
              <div 
                key={market.id}
                className={`glass-panel p-6 transition-all cursor-pointer group ${
                  selectedMarket?.id === market.id ? 'border-[#CCFF00] bg-[#CCFF00]/5' : 'hover:border-[#4CA2FF]'
                }`}
                onClick={() => {
                  if (market.oracleStatus?.proposedWinningOption && !market.oracleStatus.isReadyToSettle && !market.oracleStatus.isDisputed) {
                    setActionMode('dispute');
                  } else {
                    setActionMode('propose');
                  }
                  setSelectedMarket(market);
                  setSelectedOption(null);
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                        {market.title}
                      </h3>
                      {getOracleStatusBadge(market)}
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-xs font-mono text-gray-400">
                      <span>VOLUME: <span className="text-[#4CA2FF]">{market.volume}</span></span>
                      <span>OPTIONS: {market.options.join(' / ')}</span>
                      {market.oracleStatus?.proposedWinningOption && (
                        <>
                          <span>PROPOSED: <span className="text-[#CCFF00] font-bold">{market.oracleStatus.proposedWinningOption}</span></span>
                          {market.oracleStatus.proposer && (
                            <span className="flex items-center gap-1">
                              <Icons.User className="w-3 h-3" />
                              {market.oracleStatus.proposer.slice(0, 8)}...
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {market.oracleStatus?.proposedWinningOption && !market.oracleStatus.isReadyToSettle && !market.oracleStatus.isDisputed && (
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-mono">CHALLENGE ENDS IN</p>
                        <p className="text-[#4CA2FF] font-mono font-bold">
                          {getChallengeTimeRemaining(market.oracleStatus.challengeEndTime)}
                        </p>
                      </div>
                    )}
                    
                    {canDispute(market) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionMode('dispute');
                          setSelectedMarket(market);
                        }}
                        className="px-4 py-2 border border-red-500/50 text-red-500 text-xs font-mono font-bold hover:bg-red-500 hover:text-black transition-all flex items-center gap-2"
                      >
                        <Icons.Flag className="w-3 h-3" />
                        DISPUTE
                      </button>
                    )}
                    
                    <Link 
                      href={`/markets/${market.id}`}
                      className="px-4 py-2 border border-white/20 text-gray-400 text-xs font-mono hover:border-white hover:text-white transition-all"
                      onClick={e => e.stopPropagation()}
                    >
                      VIEW MARKET
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Panel (Sticky Bottom) */}
        {selectedMarket && (
          <div className="fixed bottom-0 left-0 w-full bg-[#0A0A0F] border-t border-[#CCFF00]/30 p-6 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
            <div className="max-w-[800px] mx-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className={`text-[10px] font-mono ${actionMode === 'dispute' ? 'text-red-500' : 'text-[#CCFF00]'}`}>
                    {actionMode === 'dispute' ? 'DISPUTING PROPOSAL FOR' : 'PROPOSING OUTCOME FOR'}
                  </p>
                  <p className="text-white font-bold truncate max-w-md">{selectedMarket.title}</p>
                  {actionMode === 'dispute' && selectedMarket.oracleStatus?.proposedWinningOption && (
                    <p className="text-xs text-gray-400 font-mono mt-1">
                      Current proposal: <span className="text-[#CCFF00]">{selectedMarket.oracleStatus.proposedWinningOption}</span>
                    </p>
                  )}
                </div>
                <button 
                  onClick={() => {
                    setSelectedMarket(null);
                    setActionMode('propose');
                  }}
                  className="text-gray-500 hover:text-white"
                >
                  <Icons.X />
                </button>
              </div>
              
              <div className="flex flex-col md:flex-row items-center gap-4">
                {/* Option Selection (only for propose) */}
                {actionMode === 'propose' && !selectedMarket.oracleStatus?.proposedWinningOption && (
                  <div className="flex-1 w-full grid grid-cols-2 gap-2 p-1 bg-black border border-white/10">
                    {selectedMarket.options.map(option => (
                      <button
                        key={option}
                        onClick={() => setSelectedOption(option)}
                        className={`py-4 font-mono font-bold text-sm transition-all border ${
                          selectedOption === option
                            ? 'bg-[#CCFF00] text-black border-[#CCFF00] shadow-[0_0_15px_rgba(204,255,0,0.4)]'
                            : 'bg-[#0F1016] text-gray-500 border-transparent hover:text-white'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}

                {/* Dispute info */}
                {actionMode === 'dispute' && (
                  <div className="flex-1 w-full p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                    <p className="font-bold mb-2">⚠️ DISPUTE WARNING</p>
                    <p>You believe the proposed outcome "{selectedMarket.oracleStatus?.proposedWinningOption}" is incorrect.</p>
                    <p className="mt-2">If the admin rules in your favor, you win both bonds (2 SUI).</p>
                    <p>If you're wrong, you lose your 1 SUI bond.</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onMouseDown={startHold}
                  onMouseUp={endHold}
                  onMouseLeave={endHold}
                  onTouchStart={startHold}
                  onTouchEnd={endHold}
                  disabled={(actionMode === 'propose' && !selectedOption) || isSubmitting || !currentAccount}
                  className={`w-full md:w-64 h-16 font-mono font-bold text-sm tracking-widest relative overflow-hidden transition-all border ${
                    (actionMode === 'propose' && !selectedOption) || !currentAccount
                      ? 'bg-gray-900 text-gray-600 border-gray-800 cursor-not-allowed'
                      : isSubmitting
                      ? actionMode === 'dispute' ? 'bg-red-500 text-black border-red-500' : 'bg-[#CCFF00] text-black border-[#CCFF00]'
                      : actionMode === 'dispute'
                      ? 'bg-[#0F1016] text-red-500 border-red-500 hover:bg-red-500/10 cursor-pointer'
                      : 'bg-[#0F1016] text-[#CCFF00] border-[#CCFF00] hover:bg-[#CCFF00]/10 cursor-pointer'
                  }`}
                >
                  {/* Progress Fill */}
                  <div 
                    className={`absolute bottom-0 left-0 w-full transition-all ease-linear ${actionMode === 'dispute' ? 'bg-red-500/30' : 'bg-[#CCFF00]/30'}`}
                    style={{ height: `${holdProgress}%` }}
                  />
                  <div 
                    className={`absolute bottom-0 left-0 h-1 transition-all ease-linear ${actionMode === 'dispute' ? 'bg-red-500' : 'bg-[#CCFF00]'}`}
                    style={{ width: `${holdProgress}%` }}
                  />
                  
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {!currentAccount ? (
                      'CONNECT WALLET'
                    ) : isSubmitting ? (
                      'SUBMITTING...'
                    ) : actionMode === 'dispute' ? (
                      <>HOLD TO DISPUTE (1 SUI)</>
                    ) : !selectedOption ? (
                      'SELECT OUTCOME'
                    ) : (
                      <>HOLD TO PROPOSE (1 SUI)</>
                    )}
                  </span>
                </button>
              </div>
              
              {/* Warning */}
              {actionMode === 'propose' && (
                <div className="mt-4 p-3 border border-[#FF6B00]/30 bg-[#FF6B00]/10 text-[#FF6B00] text-xs font-mono flex items-center gap-2">
                  <Icons.AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>You will stake 1 SUI as bond. If disputed and found incorrect, you lose your bond.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default OraclePage;