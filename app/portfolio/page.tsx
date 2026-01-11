'use client';

import { useState } from 'react';
import PortfolioHeader from '@/components/portfolio/PortfolioHeader';
import PortfolioTabs from '@/components/portfolio/PortfolioTabs';
import ActivePositions from '@/components/portfolio/ActivePositions';
import PositionHistory from '@/components/portfolio/PositionHistory';

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  return (
    <main className="relative z-10 pt-24 pb-20 px-4 md:px-6 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <PortfolioHeader />
      
      <PortfolioTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="min-h-[400px]">
        {activeTab === 'active' && <ActivePositions />}
        {activeTab === 'history' && <PositionHistory />}
      </div>
    </main>
  );
}
