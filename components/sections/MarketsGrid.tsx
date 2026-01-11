import React from 'react';
import { MarketCard } from '@/components/ui/MarketCard';
import { MARKET_DATA } from '@/constants';

interface MarketsGridProps {
  timers: { [key: string]: number };
  formatTime: (seconds: number) => string;
}

export const MarketsGrid: React.FC<MarketsGridProps> = ({ timers, formatTime }) => {
  return (
    <section className="mb-32">
      <div className="flex items-end justify-between mb-12 border-b border-white/10 pb-4">
        <h2 className="text-3xl font-bold">ACTIVE PROTOCOLS</h2>
        <div className="font-mono text-xs text-[#4CA2FF] text-right">
          <div className="mb-1">VOL: $4,291,022</div>
          <div>TVL: $12,504,110</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MARKET_DATA.map((card, i) => (
          <MarketCard
            key={i}
            id={card.id}
            title={card.title}
            pool={card.pool}
            agents={card.agents}
            time={timers[card.timerKey]}
            label={card.label}
            formatTime={formatTime}
          />
        ))}
      </div>
    </section>
  );
};
