'use client';

import React, { useState, useEffect } from 'react';

interface FeedItem {
  id: number;
  time: string;
  wallet: string;
  amount: number;
}

import { useMarket, Bet, Market } from '@/hooks/useMarket';
import Link from 'next/link';

interface AlphaFeedProps {
    markets?: Market[];
}

export const AlphaFeed: React.FC<AlphaFeedProps> = ({ markets = [] }) => {
  const [feedItems, setFeedItems] = useState<Bet[]>([]);
  const { fetchGlobalBets } = useMarket();

  useEffect(() => {
    const loadFeed = async () => {
        const bets = await fetchGlobalBets(20);
        setFeedItems(bets);
    };
    
    loadFeed();
    // Poll every 10 seconds?
    const interval = setInterval(loadFeed, 10000);
    return () => clearInterval(interval);
  }, []);

  const getMarketTitle = (marketId: string) => {
      const m = markets.find(m => m.id === marketId);
      return m ? m.title : `${marketId.slice(0, 6)}...`;
  };

  return (
    <aside className="hidden lg:block w-1/4 sticky top-24 h-screen overflow-hidden">
      <div className="glass-panel p-4 h-full border-l border-[#4CA2FF]/20 flex flex-col">
        <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
          <h3 className="font-mono text-xs font-bold text-[#4CA2FF]">ALPHA FEED (LIVE)</h3>
          <div className="w-2 h-2 rounded-full bg-[#CCFF00] animate-pulse"></div>
        </div>
        
        <div className="flex-grow space-y-4 overflow-y-auto pr-2 scrollbar-thin font-mono text-[10px]">
          {feedItems.map((item) => (
            <div 
              key={item.id} 
              className="border-l-2 border-white/10 pl-3 py-1 hover:border-[#CCFF00] hover:bg-[#CCFF00]/5 transition-all cursor-crosshair group"
            >
              <div className="text-gray-600 mb-1 flex justify-between">
                <span>[{new Date(item.timestamp).toLocaleTimeString()}]</span>
                <Link href={`https://suiscan.xyz/mainnet/tx/${item.id}`} target="_blank" className="hover:text-[#4CA2FF]">
                    ↗
                </Link>
              </div>
              <div className="text-gray-400 group-hover:text-[#CCFF00] transition-colors">
                Wallet <span className="text-[#4CA2FF]">
                  {item.sender.slice(0, 6)}...{item.sender.slice(-4)}
                </span>
              </div>
              <div className="text-white mt-1">
                Committed <span className="text-[#CCFF00] font-bold">
                  {(item.amount / 1_000_000_000).toFixed(2)} SUI
                </span>
              </div>
              {/* Link to Market */}
              <Link href={`/markets/${encodeURIComponent(item.marketId)}`}>
                <div className="text-gray-600 mt-1 font-bold group-hover:text-white truncate cursor-pointer hover:underline decoration-[#4CA2FF]">
                    Target: {getMarketTitle(item.marketId)}
                </div>
              </Link>
            </div>
          ))}
          {feedItems.length === 0 && (
              <div className="text-gray-500 text-center py-10">Waiting for alpha...</div>
          )}
        </div>
      </div>
    </aside>
  );
};
