'use client';

import React, { useState, useEffect } from 'react';

type TabType = 'BRIEFING' | 'CHAIN DATA' | 'ORACLE VERIFY';

interface ChainDataItem {
  id: number;
  time: string;
  wallet: string;
  payload: string;
}

export const MarketTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('BRIEFING');
  const [chainData, setChainData] = useState<ChainDataItem[]>([]);

  useEffect(() => {
    // Generate chain data on client side only to avoid hydration mismatch
    const items = [...Array(5)].map((_, i) => ({
      id: i,
      time: new Date().toLocaleTimeString(),
      wallet: `0x${Math.floor(Math.random()*16777215).toString(16).substring(0,4)}`,
      payload: Math.random().toString(36).substring(7),
    }));
    setChainData(items);
  }, []);

  return (
    <div className="glass-panel min-h-[300px] flex flex-col">
      <div className="flex border-b border-white/10">
        {['BRIEFING', 'CHAIN DATA', 'ORACLE VERIFY'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as TabType)}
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
            <p>MARKET ID: 0x4a29...9f21</p>
            <p className="mt-4">
              <strong className="text-white">RESOLUTION CRITERIA:</strong><br/>
              This market will resolve to "YES" if the Pyth Network price feed for BTC/USD reports a price strictly greater than $100,000.00 at the settlement time.
            </p>
            <ul className="list-disc pl-5 mt-4 space-y-2">
              <li>Settlement Time: Jan 1, 2026, 00:00 UTC.</li>
              <li>Oracle Provider: Pyth Network (On-chain push).</li>
              <li>Dispute Period: 24 Hours post-settlement.</li>
            </ul>
          </div>
        )}
        {activeTab === 'CHAIN DATA' && (
          <div className="space-y-3 font-mono text-xs">
            {chainData.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-white/5 pb-2">
                <div className="flex items-center gap-3">
                  <span className="text-gray-600">[{item.time}]</span>
                  <span className="text-[#4CA2FF]">Agent {item.wallet}...</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">committed</span>
                  <span className="bg-white/10 px-2 py-0.5 rounded text-gray-300">
                    [Encrypted Payload: {item.payload}]
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'ORACLE VERIFY' && (
          <div className="bg-black p-4 rounded border border-gray-800 font-mono text-xs text-green-500/80 h-full overflow-hidden">
            {`> connecting to pyth_network_v2...`} <br/>
            {`> stream established (wss://pyth.network/btc-usd)`} <br/>
            {`> fetching historical_volatility... OK`} <br/>
            {`> latest_price: $96,420.69`} <br/>
            {`> confidence: ± $50.00`} <br/>
            {`> last_update: ${new Date().toISOString()}`} <br/>
            <span className="animate-pulse">_</span>
          </div>
        )}
      </div>
    </div>
  );
};
