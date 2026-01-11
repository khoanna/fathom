'use client';

import React, { useState, useRef, useEffect } from 'react';

const Icons = {
  Activity: ({ className }: { className?: string }) => (
    <svg className={className || "w-5 h-5"} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" strokeWidth="2"/>
    </svg>
  ),
};

interface DataPoint {
  index: number;
  val: number;
  whale: boolean;
  time: string;
  hash: string;
}

export const LiquidityChart: React.FC = () => {
  const [hoverData, setHoverData] = useState<any>(null);
  const [data, setData] = useState<DataPoint[]>([]);
  const chartRef = useRef<HTMLDivElement>(null);

  // Generate data on client side only to avoid hydration mismatch
  useEffect(() => {
    const points: DataPoint[] = [];
    let currentVal = 1000;
    for(let i=0; i<50; i++) {
      const spike = Math.random() > 0.9 ? 500 : 50; // Occasional whale buy
      currentVal += spike + Math.random() * 100;
      points.push({
        index: i,
        val: currentVal,
        whale: spike > 300,
        time: `${14 + Math.floor(i/15)}:${(i%15 * 4).toString().padStart(2,'0')}`,
        hash: `0x${Math.random().toString(16).substr(2, 4)}...`
      });
    }
    setData(points);
  }, []);

  // Don't render chart until data is loaded
  if (data.length === 0) {
    return (
      <div className="relative w-full h-[300px] flex items-center justify-center">
        <div className="font-mono text-xs text-gray-500">Loading chart...</div>
      </div>
    );
  }

  // SVG scaling
  const maxY = Math.max(...data.map(d => d.val));
  const width = 100; // viewBox units
  const height = 50;
  
  // Path Generator
  const generatePath = () => {
    let d = `M 0 ${height} `; // Start bottom-left
    data.forEach((pt, i) => {
      const x = (i / (data.length - 1)) * width;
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
    const index = Math.floor(perc * (data.length - 1));
    setHoverData({ ...data[index], x: perc * 100 });
  };

  return (
    <div 
      ref={chartRef}
      className="relative w-full h-[300px] cursor-crosshair group overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverData(null)}
    >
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
      
      {/* Tooltip & Crosshair Overlay */}
      {hoverData && (
        <>
          <div className="absolute top-0 bottom-0 w-[1px] bg-white/20 border-r border-dashed border-gray-500 pointer-events-none" style={{ left: `${hoverData.x}%` }}></div>
          <div 
            className="absolute z-20 bg-[#0F1016] border border-[#4CA2FF]/30 p-3 rounded shadow-[0_0_20px_rgba(0,0,0,0.5)] pointer-events-none backdrop-blur-xl"
            style={{ 
              left: `${Math.min(hoverData.x, 80)}%`, // Prevent tooltip clipping right
              top: '10%'
            }}
          >
            <div className="flex items-center gap-2 mb-1 border-b border-white/10 pb-1">
              <span className="w-1.5 h-1.5 bg-[#4CA2FF] rounded-full"></span>
              <span className="font-mono text-[10px] text-[#4CA2FF] font-bold">SNAPSHOT: {hoverData.time}</span>
            </div>
            <div className="space-y-1 font-mono text-[10px]">
              <div className="flex justify-between gap-4"><span className="text-gray-400">LIQUIDITY:</span> <span className="text-white font-bold">{Math.floor(hoverData.val).toLocaleString()} SUI</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-400">TX HASH:</span> <span className="text-gray-500">{hoverData.hash}</span></div>
              <div className="flex justify-between gap-4"><span className="text-gray-400">DIRECTION:</span> <span className="text-[#CCFF00] bg-[#CCFF00]/10 px-1 rounded">[ENCRYPTED]</span></div>
              {hoverData.whale && <div className="text-[#CCFF00] mt-1 pt-1 border-t border-white/10 flex items-center gap-1"><Icons.Activity /><span className="font-bold">WHALE DETECTED</span></div>}
            </div>
          </div>
        </>
      )}

      {/* Live Pulse at End */}
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-[#05050A] pointer-events-none"></div>
      <div className="absolute right-[2px] top-[20%] w-2 h-2 bg-[#4CA2FF] rounded-full animate-ping opacity-50"></div>
    </div>
  );
};
