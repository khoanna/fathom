"use client"

import React, { useRef, use, useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BackgroundEffects } from '@/components/effects/BackgroundEffects';
import { Footer } from '@/components/sections/Footer';
import { LiquidityChart } from '@/components/markets/LiquidityChart';
import { BetConsole } from '@/components/markets/BetConsole';
import { MarketTabs } from '@/components/markets/MarketTabs';
import { useMarket, Market, Bet } from '@/hooks/useMarket';

const Icons = {
  Activity: ({ className }: { className?: string }) => (
    <svg className={className || "w-5 h-5"} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" strokeWidth="2"/>
    </svg>
  ),
};

export default function MarketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const marketId = decodeURIComponent(id);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { fetchSingleMarket, fetchMarketBets } = useMarket();
  const [market, setMarket] = useState<Market | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMarket = async () => {
      setIsLoading(true);
      const [marketData, betsData] = await Promise.all([
        fetchSingleMarket(marketId),
        fetchMarketBets(marketId)
      ]);
      setMarket(marketData);
      setBets(betsData);
      setIsLoading(false);
    };
    loadMarket();
  }, [marketId]);

  return (
    <div className="min-h-screen bg-[#05050A] text-white font-sans overflow-x-hidden selection:bg-[#4CA2FF] selection:text-[#05050A] scroll-smooth">
      <BackgroundEffects />
      <Header />

      <main className="relative z-10 min-h-screen pt-24 pb-20 px-4 md:px-6 max-w-[1400px] mx-auto animate-in fade-in duration-500">
        
        {/* Navigation Breadcrumbs */}
        <div className="flex items-center gap-2 font-mono text-xs text-gray-500 mb-8">
          <Link href="/markets" className="hover:text-[#4CA2FF] transition-colors">MARKETS</Link>
          <span>/</span>
          <span className="text-[#CCFF00]">{marketId}</span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-4 border-[#4CA2FF] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-500 font-mono text-sm">[ LOADING MARKET DATA... ]</p>
            </div>
          </div>
        ) : !market ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4 glass-panel p-8 border border-red-500/30">
              <p className="text-red-500 font-mono text-sm">[ MARKET NOT FOUND ]</p>
              <Link href="/markets" className="text-[#4CA2FF] text-xs hover:underline">← Back to Markets</Link>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: THE INTEL (2/3) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* 1. Header: Mission Objective */}
            <div className="glass-panel p-8 border-l-4 border-l-[#4CA2FF]">
              <div className="flex flex-wrap gap-3 mb-4">
                {market.options.map((option, idx) => (
                  <span key={idx} className="px-2 py-1 bg-[#4CA2FF]/10 text-[#4CA2FF] text-[10px] font-mono border border-[#4CA2FF]/30">
                    {option}
                  </span>
                ))}
                <span className={`ml-auto flex items-center gap-2 text-[10px] font-mono border px-3 py-1 rounded-full ${
                  market.status === 'LIVE' ? 'text-green-500 border-green-500/30 bg-green-500/10' :
                  market.status === 'AWAITING_SETTLEMENT' ? 'text-[#FF6B00] border-[#FF6B00]/30 bg-[#FF6B00]/10' :
                  'text-gray-500 border-gray-500/30 bg-gray-500/10'
                }`}>
                  <span className="w-1.5 h-1.5 bg-current rounded-full animate-blink"></span>
                  {market.status}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 leading-tight">{market.title}</h1>
              <p className="text-gray-400 font-mono text-sm mt-4 max-w-2xl">
                Prediction market with encrypted positions stored on-chain. 
                Total liquidity: <span className="text-[#4CA2FF] font-bold">{market.volume}</span>
              </p>
            </div>

            {/* 2. Chart Area: Liquidity Inflow */}
            <div className="glass-panel p-6 relative overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                <div className="flex flex-col">
                  <h3 className="font-mono text-sm font-bold text-gray-300 flex items-center gap-2">
                    <Icons.Activity className="text-[#4CA2FF]" /> LIQUIDITY INFLOW
                  </h3>
                  <span className="text-[10px] text-gray-500 font-mono mt-1">TOTAL POOL GROWTH (SUI)</span>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-mono bg-black/30 px-3 py-1 rounded-full border border-white/5">
                  <div className="flex items-center gap-1"><span className="w-2 h-2 bg-[#4CA2FF] rounded-full"></span><span className="text-gray-400">NORMAL ACTIVITY</span></div>
                  <div className="flex items-center gap-1"><span className="w-2 h-2 bg-[#CCFF00] rotate-45"></span><span className="text-[#CCFF00]">WHALE COMMIT</span></div>
                </div>
              </div>
              
              <LiquidityChart bets={bets} />
            </div>

            {/* 3. Intel Tabs */}
            <MarketTabs market={market} bets={bets} />
          </div>

          {/* RIGHT COLUMN: THE ENCRYPTION CONSOLE (1/3) */}
          <div className="lg:col-span-1 relative z-50">
            <BetConsole 
                marketId={market.id} 
                options={market.options} 
                deadline={market.deadline}
                onBetPlaced={() => {
                    // Slight delay to ensure indexer catches up, or use optimistic updates?
                    // Better to wait a bit or just trigger refetch.
                    // For now, simple refetch.
                    setIsLoading(true);
                    fetchMarketBets(marketId).then(data => {
                        setBets(data);
                        setIsLoading(false);
                    });
                }}
            />
          </div>
        </div>
        )}
      </main>

      <Footer canvasRef={canvasRef} />
    </div>
  );
}
