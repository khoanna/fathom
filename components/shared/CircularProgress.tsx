'use client';

interface CircularProgressProps {
  value: number;
  label: string;
  color?: string;
}

export default function CircularProgress({ value, label, color = "#4CA2FF" }: CircularProgressProps) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="transform -rotate-90 w-full h-full">
          <circle cx="32" cy="32" r={radius} stroke="#1F2937" strokeWidth="4" fill="transparent" />
          <circle 
            cx="32" cy="32" r={radius} 
            stroke={color} 
            strokeWidth="4" 
            fill="transparent" 
            strokeDasharray={circumference} 
            strokeDashoffset={offset} 
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-xs font-mono font-bold text-white">{value}%</span>
      </div>
      <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wide">{label}</span>
    </div>
  );
}
