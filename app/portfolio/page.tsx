'use client';

import PortfolioHeader from '@/components/portfolio/PortfolioHeader';
import ActivePositions from '@/components/portfolio/ActivePositions';
import PositionHistory from '@/components/portfolio/PositionHistory';

export default function PortfolioPage() {
  return (
    <main className="relative z-10 pt-24 pb-20 px-4 md:px-6 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      <PortfolioHeader />
      
      <div className="space-y-12 mt-12">
        <ActivePositions />
        <PositionHistory />
      </div>
    </main>
  );
}
