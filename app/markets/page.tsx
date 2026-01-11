"use client"

import React, { useState } from 'react';
import { MarketCard } from '@/components/markets/MarketCard';
import { SearchBar } from '@/components/markets/SearchBar';
import { CategoryFilter } from '@/components/markets/CategoryFilter';
import { ViewModeSelector } from '@/components/markets/ViewModeSelector';
import { AlphaFeed } from '@/components/markets/AlphaFeed';
import { LoadMoreButton } from '@/components/markets/LoadMoreButton';
import { CATEGORIES, MARKETS_DATA } from '@/constants/markets';
import { ViewMode } from '@/types/markets';

const MarketsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isLoadingMore, setIsLoadingMore] = useState(false);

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

              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {MARKETS_DATA.map((market, index) => (
                  <MarketCard key={index} {...market} />
                ))}
              </div>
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