"use client"

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { MarketCard } from '@/components/markets/MarketCard';
import { SearchBar } from '@/components/markets/SearchBar';
import { CategoryFilter } from '@/components/markets/CategoryFilter';
import { ViewModeSelector } from '@/components/markets/ViewModeSelector';
import { AlphaFeed } from '@/components/markets/AlphaFeed';
import { LoadMoreButton } from '@/components/markets/LoadMoreButton';
import { CATEGORIES } from '@/constants/markets';
import { ViewMode } from '@/types/markets';
import { useMarket } from '@/hooks/useMarket';

const MarketsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { markets, isLoading } = useMarket();

  // Calculate countdown for a market
  const calculateCountdown = (deadline: number): string => {
    const now = Date.now();
    const remaining = deadline - now;
    
    if (remaining <= 0) return 'EXPIRED';
    
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    if (days > 0) {
      return `${days}d ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Use effect to update countdown every second
  const [, setTick] = useState(0);
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter and search markets
  const filteredMarkets = useMemo(() => {
    return markets.filter(market => {
      const matchesSearch = market.title.toLowerCase().includes(searchQuery.toLowerCase());
      // Simple category matching - you can enhance this based on tags
      const matchesCategory = activeCategory === "ALL" || market.title.toLowerCase().includes(activeCategory.toLowerCase());
      return matchesSearch && matchesCategory;
    });
  }, [markets, searchQuery, activeCategory]);

  return (
    <main className="relative z-10 pt-24 pb-20 px-0 mx-auto min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 flex gap-6">
          
          {/* Main Content */}
          <div className="flex-grow w-full lg:w-3/4">
            
            {/* Control Bar */}
            <div className="sticky top-24 z-30 mb-8 glass-panel p-4 flex flex-wrap gap-4 items-center justify-between border-b border-[#4CA2FF]/30 backdrop-blur-xl">
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              
              <CategoryFilter 
                categories={CATEGORIES}
                activeCategory={activeCategory}
                onCategoryChange={setActiveCategory}
              />

              <ViewModeSelector 
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            </div>

            {/* Markets Grid */}
            <div className="relative">
              <div className="scan-overlay"></div>

              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center space-y-4">
                    <div className="w-12 h-12 border-4 border-[#4CA2FF] border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-gray-500 font-mono text-sm">[ SCANNING BLOCKCHAIN... ]</p>
                  </div>
                </div>
              ) : filteredMarkets.length === 0 ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center space-y-4 glass-panel p-8 border border-white/10">
                    <p className="text-gray-500 font-mono text-sm">[ NO MARKETS FOUND ]</p>
                    <p className="text-gray-600 text-xs">Try adjusting your search or filters</p>
                  </div>
                </div>
              ) : (
                <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                  {filteredMarkets.map((market, index) => (
                    <Link key={market.id} href={`/markets/${encodeURIComponent(market.id)}`}>
                      <div className="glass-panel p-6 hover:border-[#4CA2FF] transition-all duration-300 cursor-pointer group">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#4CA2FF] transition-colors line-clamp-2 min-h-[3.5rem]">
                              {market.title}
                            </h3>
                            <div className="flex gap-2 flex-wrap mb-3">
                              {market.options.map((option, idx) => (
                                <span key={idx} className="px-2 py-1 bg-white/5 text-gray-400 text-xs font-mono border border-white/10">
                                  {option}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className={`px-2 py-1 text-xs font-mono border ${
                            market.status === 'LIVE' ? 'border-green-500/30 text-green-500 bg-green-500/10' :
                            market.status === 'AWAITING_SETTLEMENT' ? 'border-[#FF6B00]/30 text-[#FF6B00] bg-[#FF6B00]/10' :
                            'border-gray-500/30 text-gray-500 bg-gray-500/10'
                          }`}>
                            {market.status}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <span className="text-gray-500 text-xs font-mono">LIQUIDITY</span>
                          <span className="text-[#4CA2FF] font-mono font-bold">{market.volume}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-gray-500 text-xs font-mono">DEADLINE</span>
                          <span className="text-[#CCFF00] font-mono font-bold text-sm">
                            {market.status === 'LIVE' ? calculateCountdown(market.deadline) : market.status}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            
            <LoadMoreButton 
              isLoading={isLoadingMore}
              onClick={() => {
                setIsLoadingMore(true);
                // Simulate loading
                setTimeout(() => setIsLoadingMore(false), 2000);
              }}
            />
          </div>

          <AlphaFeed />
        </div>
      </main>
    );
};

export default MarketsPage;