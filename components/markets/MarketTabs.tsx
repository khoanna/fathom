'use client';

import React, { useState, useEffect } from 'react';

import { Market, Bet } from '@/hooks/useMarket';

type TabType = 'BRIEFING' | 'CHAIN DATA';

interface MarketTabsProps {
  market?: Market | null;
  bets?: Bet[];
}

export const MarketTabs: React.FC<MarketTabsProps> = ({ market, bets = [] }) => {
  const [activeTab, setActiveTab] = useState<TabType>('BRIEFING');

  return (
    <div className="glass-panel min-h-[300px] flex flex-col">
      <div className="flex border-b border-white/10">
        {(['BRIEFING', 'CHAIN DATA'] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-4 font-mono text-xs font-bold transition-all border-r border-white/10 relative ${activeTab === tab ? 'text-[#4CA2FF] bg-[#4CA2FF]/5' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            {activeTab === tab && <div className="absolute top-0 left-0 w-full h-[2px] bg-[#4CA2FF]"></div>}
            {tab}
          </button>
        ))}
      </div>
      
      <div className="p-6">
        {activeTab === 'BRIEFING' && (
          <div className="prose prose-invert max-w-none font-mono text-sm text-gray-400">
            <p>MARKET ID: <span className="text-white bg-white/10 px-1 rounded break-all">{market?.id}</span></p>
            <p className="mt-4">
              <strong className="text-white">MARKET INFO:</strong><br/>
              {market?.title}
            </p>
            <ul className="list-disc pl-5 mt-4 space-y-2">
              <li>Deadline: <span className="text-white">{market?.deadline ? new Date(market.deadline).toLocaleString() : 'Loading...'}</span></li>
              <li>Status: <span className={market?.status === 'LIVE' ? 'text-green-500' : 'text-gray-400'}>{market?.status}</span></li>
              <li>Contract: On-Chain Prediction Market (Mysten)</li>
            </ul>
          </div>
        )}
        {activeTab === 'CHAIN DATA' && (
          <div className="space-y-3 font-mono text-xs">
            {bets.length === 0 ? (
                 <div className="text-center text-gray-500 py-8">No predictions placed yet.</div>
            ) : (
                bets.map((bet) => (
                <div key={bet.id} className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-3">
                    <span className="text-gray-600">[{new Date(bet.timestamp).toLocaleTimeString()}]</span>
                    <span className="text-[#4CA2FF]">{(bet.sender).substring(0, 6)}...{(bet.sender).substring(bet.sender.length - 4)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                    <span className="text-gray-500">committed</span>
                    <span className="bg-white/10 px-2 py-0.5 rounded text-gray-300">
                        {(Number(bet.amount) / 1_000_000_000).toFixed(2)} SUI
                    </span>
                    <span className="text-[10px] text-gray-600 truncate max-w-[100px]" title={bet.encryptedPayload}>
                        [{bet.encryptedPayload.substring(0, 10)}...]
                    </span>
                    </div>
                </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
