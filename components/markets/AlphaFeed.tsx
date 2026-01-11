'use client';

import React, { useState, useEffect } from 'react';

interface FeedItem {
  id: number;
  time: string;
  wallet: string;
  amount: number;
}

export const AlphaFeed: React.FC = () => {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);

  useEffect(() => {
    // Generate feed items only on client side to avoid hydration mismatch
    const items = [...Array(10)].map((_, i) => ({
      id: i,
      time: new Date().toLocaleTimeString(),
      wallet: `0x${Math.floor(Math.random()*16777215).toString(16).substring(0,4)}`,
      amount: Math.floor(Math.random() * 5000) + 100,
    }));
    setFeedItems(items);
  }, []);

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
              <div className="text-gray-600 mb-1">
                [{item.time}]
              </div>
              <div className="text-gray-400 group-hover:text-[#CCFF00] transition-colors">
                Wallet <span className="text-[#4CA2FF]">
                  {item.wallet}...
                </span>
              </div>
              <div className="text-white mt-1">
                Committed <span className="text-[#CCFF00] font-bold">
                  {item.amount} SUI
                </span>
              </div>
              <div className="text-gray-600 mt-1 font-bold group-hover:text-white">
                Target: #BTC_Price
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
