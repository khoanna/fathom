import React from 'react';
import Link from 'next/link';
import { useMarket } from '@/hooks/useMarket';

interface MarketsGridProps {
  timers: { [key: string]: number };
  formatTime: (seconds: number) => string;
}

export const MarketsGrid: React.FC<MarketsGridProps> = ({ timers, formatTime }) => {
  const { markets, isLoading } = useMarket();
  
  // Take first 3 markets for the home page
  const featuredMarkets = markets.slice(0, 3);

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
  const [, setTick] = React.useState(0);
  React.useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="mb-32">
      <div className="flex items-end justify-between mb-12 border-b border-white/10 pb-4">
        <h2 className="text-3xl font-bold">ACTIVE PROTOCOLS</h2>
        <div className="font-mono text-xs text-[#4CA2FF] text-right">
          <div className="mb-1">MARKETS: {markets.length}</div>
          <div>TVL: {markets.reduce((acc, m) => acc + parseFloat(m.volume), 0).toFixed(2)} SUI</div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 mb-12">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-[#4CA2FF] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-500 font-mono text-sm">[ LOADING MARKETS... ]</p>
          </div>
        </div>
      ) : featuredMarkets.length === 0 ? (
        <div className="text-center py-20 mb-12">
          <p className="text-gray-500 font-mono text-sm">[ NO ACTIVE MARKETS ]</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredMarkets.map((market, index) => {
            const timerKey = `timer${index + 1}` as 'timer1' | 'timer2' | 'timer3';
            const timer = timers[timerKey];

            return (
              <Link 
                key={market.id}
                href={`/markets/${encodeURIComponent(market.id)}`}
                className="group glass-panel p-6 hover:border-[#4CA2FF] transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#4CA2FF]/0 to-[#CCFF00]/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#4CA2FF] transition-colors line-clamp-2 min-h-[3.5rem]">
                        {market.title}
                      </h3>
                      <div className="flex gap-2 flex-wrap">
                        {market.options.map((option, i) => (
                          <span key={i} className="px-2 py-1 bg-white/5 text-gray-400 text-xs font-mono border border-white/10">
                            {option}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className={`px-2 py-1 text-xs font-mono border flex items-center gap-1 ${
                      market.status === 'LIVE' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                      market.status === 'AWAITING_SETTLEMENT' ? 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/30' :
                      'bg-gray-500/10 text-gray-500 border-gray-500/30'
                    }`}>
                      {market.status === 'LIVE' && <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>}
                      {market.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                    <div>
                      <p className="text-gray-500 text-xs font-mono mb-1">LIQUIDITY</p>
                      <p className="text-[#4CA2FF] font-mono font-bold">{market.volume}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs font-mono mb-1">DEADLINE</p>
                      <p className="text-[#CCFF00] font-mono font-bold text-sm">
                        {market.status === 'LIVE' ? calculateCountdown(market.deadline) : market.status}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};
