'use client';

import React, { useState, useRef, useEffect } from 'react';

const Icons = {
  Activity: ({ className }: { className?: string }) => (
    <svg className={className || "w-5 h-5"} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" strokeWidth="2"/>
    </svg>
  ),
};

import { Bet } from '@/hooks/useMarket';

interface DataPoint {
  index: number;
  val: number;
  whale: boolean;
  time: string;
  hash: string;
}

interface LiquidityChartProps {
  bets?: Bet[];
}

export const LiquidityChart: React.FC<LiquidityChartProps> = ({ bets = [] }) => {
  const [hoverData, setHoverData] = useState<any>(null);
  const [data, setData] = useState<DataPoint[]>([]);
  const [timeRange, setTimeRange] = useState<'1H' | '1D' | '1W' | 'ALL'>('ALL');
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Filter bets based on time range
    const now = Date.now();
    let filteredBets = bets;

    if (timeRange === '1H') {
        const oneHourAgo = now - 60 * 60 * 1000;
        filteredBets = bets.filter(b => b.timestamp >= oneHourAgo);
    } else if (timeRange === '1D') {
        const oneDayAgo = now - 24 * 60 * 60 * 1000;
        filteredBets = bets.filter(b => b.timestamp >= oneDayAgo);
    } else if (timeRange === '1W') {
        const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
        filteredBets = bets.filter(b => b.timestamp >= oneWeekAgo);
    }

    if (!filteredBets.length) {
      setData([{
        index: 0,
        val: 0,
        whale: false,
        time: 'Start',
        hash: '0x0000'
      }]);
      return;
    }

    // Sort bets by timestamp ascending
    const sortedBets = [...filteredBets].sort((a, b) => a.timestamp - b.timestamp);

    const points: DataPoint[] = [];
    let currentVal = 0; // Cumulative liquidity

    // Map bets to points
    sortedBets.forEach((bet) => {
        // Convert MIST to SUI
        const amountSui = bet.amount / 1_000_000_000;
        currentVal += amountSui;
        
        const date = new Date(bet.timestamp);
        const timeStr = `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;

        points.push({
            index: 0, // Unused for positioning now
            val: currentVal,
            whale: amountSui > 100, // Whale if > 100 SUI
            time: timeStr,
            hash: bet.id,
            timestamp: bet.timestamp // Add timestamp for scaling
        });
    });

    // Add a point for "Now" to ensure the graph reaches the current time
    const nowStr = `${new Date(now).getHours()}:${new Date(now).getMinutes().toString().padStart(2, '0')}:${new Date(now).getSeconds().toString().padStart(2, '0')}`;
    points.push({
        index: 0,
        val: currentVal,
        whale: false,
        time: nowStr,
        hash: '0x00...00',
        timestamp: now
    });
    
    // For visual continuity if empty
    if (points.length === 1) {
         // Should not happen as we push "Now", but if sortedBets was empty:
         // If filteredBets empty, we handled it above, causing initial render 0. 
         // But if logic changes:
         // Let's ensure at least 2 points for a line if possible, or just Start -> End
         // If we have just "Now", we need a "Start" point at (Now - Range) with val 0? 
         // Yes, for a proper liquidity chart over time, we need a start point.
    }
    
    // Correction: We need a point at the START of the window if we want to show growth from 0 (or previous val).
    // If no bets before window, start is 0.
    // If bets before window, we should calculate initial val. 
    // current simplified: start with 0 val at first bet in window.
    
    // Add implicit start point for the range if needed? 
    // Let's stick to: Points exist at bet times. 
    
    setData(points.map((p, i) => ({...p, index: i}))); // Re-index just in case
  }, [bets, timeRange]);

  // Don't render chart until data is loaded
  if (data.length === 0) {
    return (
      <div className="relative w-full h-[300px] flex items-center justify-center">
        <div className="font-mono text-xs text-gray-500">Loading chart...</div>
      </div>
    );
  }

  // Time Window Logic for Scaling
  const now = Date.now();
  let startTime = now;
  if (timeRange === '1H') startTime = now - 60 * 60 * 1000;
  else if (timeRange === '1D') startTime = now - 24 * 60 * 60 * 1000;
  else if (timeRange === '1W') startTime = now - 7 * 24 * 60 * 60 * 1000;
  else {
      // For ALL, start time is the first bet's time
      const firstTimestamp = data[0]?.timestamp || now;
      startTime = firstTimestamp;
  }
  
  const timeWindow = now - startTime;
  // Safety check to avoid divide by zero if timeWindow is 0 (unlikely with filters)
  const safeTimeWindow = timeWindow <= 0 ? 1000 : timeWindow;

  // SVG scaling
  const maxY = Math.max(...data.map(d => d.val)) || 1; // Prevent /0
  const width = 100; // viewBox units
  const height = 50;
  
  // Path Generator
  const generatePath = () => {
    let d = `M 0 ${height} `; // Start bottom-left (visual only, strictly should be at start time val)
    
    // If we want the line to start from x=0 correctly:
    // We should sort data by timestamp (it is).
    // And calculate X based on (timestamp - startTime) / window.
    
    data.forEach((pt, i) => {
      // Time-based X calculation
      // If pt.timestamp < startTime (shouldn't happen with filter, but for ALL), clamp to 0?
      // For ALL, startTime is data[0].time.
      
      const timeOffset = (pt as any).timestamp - startTime;
      const x = Math.max(0, Math.min(100, (timeOffset / safeTimeWindow) * width));
      
      const y = height - ((pt.val / maxY) * (height * 0.8)); // Use 80% height
      d += `L ${x} ${y} `;
    });
    return d;
  };

  const areaPath = `${generatePath()} L ${width} ${height} Z`;
  const linePath = generatePath();

  const handleMouseMove = (e: React.MouseEvent) => {
    if(!chartRef.current) return;
    const rect = chartRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const perc = Math.max(0, Math.min(1, x / rect.width));
    
    // Find closest data point based on time, OR interpolate?
    // User wants "Snapshot". Usually implies finding the nearest data point.
    // Since X is time-based, we can look for the point with X closest to mouse X.
    
    // Convert mouse perc to timestamp
    const hoverTime = startTime + (perc * safeTimeWindow);
    
    // Find point closest to hoverTime
    // Or finds the point *active* at that time (step function)? 
    // Liquidity is state. It remains constant until next bet. 
    // So we should find the last bet BEFORE hoverTime.
    
    let activePoint = data[0];
    for (let pt of data) {
        if ((pt as any).timestamp <= hoverTime) {
            activePoint = pt;
        } else {
            break; 
        }
    }
    
    if (activePoint) {
        setHoverData({ ...activePoint, x: perc * 100 });
    }
  };

  return (
    <div 
      ref={chartRef}
      className="relative w-full h-[300px] cursor-crosshair group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverData(null)}
    >
      {/* Time Range Selector */}
      <div className="absolute top-4 right-4 flex gap-1 z-30 pointer-events-auto">
        {(['1H', '1D', '1W', 'ALL'] as const).map((range) => (
            <button
                key={range}
                onClick={(e) => { e.stopPropagation(); setTimeRange(range); }}
                className={`text-[10px] font-bold px-2 py-1 rounded border transition-colors ${
                    timeRange === range 
                    ? 'bg-[#4CA2FF] text-black border-[#4CA2FF]' 
                    : 'bg-black/50 text-gray-500 border-white/10 hover:border-white/30 hover:text-white'
                }`}
            >
                {range}
            </button>
        ))}
      </div>

      {/* Visual Container with Overflow Hidden */}
      <div className="absolute inset-0 overflow-hidden rounded-lg">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full preserve-3d" preserveAspectRatio="none">
            <defs>
            <linearGradient id="gradientArea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#4CA2FF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#4CA2FF" stopOpacity="0" />
            </linearGradient>
            <filter id="glow">
                <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
                <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
            </defs>
            
            {/* Grid Lines (Subtle) */}
            {[0, 10, 20, 30, 40].map(y => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="0.1" />
            ))}

            {/* Area Fill */}
            <path d={areaPath} fill="url(#gradientArea)" />
            
            {/* Main Line */}
            <path d={linePath} fill="none" stroke="#4CA2FF" strokeWidth="0.5" filter="url(#glow)" className="drop-shadow-[0_0_8px_rgba(76,162,255,0.5)]" />

            {/* Whale Markers */}
            {data.map((pt, i) => {
            if(!pt.whale) return null;
            const x = (i / (data.length - 1)) * width;
            const y = height - ((pt.val / maxY) * (height * 0.8));
            return (
                <rect key={i} x={x-0.5} y={y-0.5} width="1" height="1" fill="#CCFF00" transform={`rotate(45 ${x} ${y})`} className="animate-pulse" />
            );
            })}
        </svg>
        
        {/* Live Pulse at End */}
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-[#05050A] pointer-events-none"></div>
        <div className="absolute right-[2px] top-[20%] w-2 h-2 bg-[#4CA2FF] rounded-full animate-ping opacity-50"></div>
      </div>
      
      {/* Tooltip & Crosshair Overlay (Outside Overflow Hidden) */}
      {hoverData && (
        <>
          {/* Vertical Line (needs to be inside overflow hidden? No, visual preference. But crosshair usually confined to chart. Let's put crosshair inside, tooltip outside? 
              Actually, simpler to keep crosshair absolute relative to parent container, it's just a line. 
          */}
          <div className="absolute top-0 bottom-0 w-[1px] bg-white/20 border-r border-dashed border-gray-500 pointer-events-none" style={{ left: `${hoverData.x}%` }}></div>
          <div 
            className="absolute z-50 bg-[#0F1016] border border-[#4CA2FF]/30 p-3 rounded shadow-[0_0_20px_rgba(0,0,0,0.5)] pointer-events-none backdrop-blur-xl min-w-[200px]"
            style={{ 
              left: `${Math.min(hoverData.x, 70)}%`, // Prevent tooltip clipping right (adjusted to 70 to give more room)
              top: '10%'
            }}
          >
            <div className="flex items-center gap-2 mb-1 border-b border-white/10 pb-1">
              <span className="w-1.5 h-1.5 bg-[#4CA2FF] rounded-full"></span>
              <span className="font-mono text-[10px] text-[#4CA2FF] font-bold">SNAPSHOT: {hoverData.time}</span>
            </div>
            <div className="space-y-1 font-mono text-[10px]">
              <div className="flex justify-between gap-4"><span className="text-gray-400">LIQUIDITY:</span> <span className="text-white font-bold">{hoverData.val.toFixed(2)} SUI</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-400">TX HASH:</span> <span className="text-gray-500">{hoverData.hash.slice(0, 6)}...{hoverData.hash.slice(-4)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-400">DIRECTION:</span> <span className="text-[#CCFF00] bg-[#CCFF00]/10 px-1 rounded">[ENCRYPTED]</span></div>
              {hoverData.whale && <div className="text-[#CCFF00] mt-1 pt-1 border-t border-white/10 flex items-center gap-1"><Icons.Activity /><span className="font-bold">WHALE DETECTED</span></div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
