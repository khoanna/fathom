import React from 'react';
import { MechanismStepProps } from '@/types';

export const MechanismStep: React.FC<MechanismStepProps> = ({
  id,
  title,
  desc,
  iconPath,
  color,
  border,
  delay,
  isActive,
}) => {
  return (
    <div className={`group flex flex-col items-center gap-6 transition-all duration-700 ${delay} ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
      <div className={`w-24 h-24 rounded-full border border-white/10 bg-[#0F1016] flex items-center justify-center group-hover:${border} group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all relative overflow-hidden`}>
        {id === '02' && <div className="absolute inset-0 bg-[#CCFF00]/10 animate-pulse-slow"></div>}
        <svg className={`w-10 h-10 text-gray-400 group-hover:${color.replace('text-', '')} transition-colors relative z-10`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={iconPath} />
        </svg>
      </div>
      <div>
        <h3 className={`font-mono ${color} font-bold mb-2`}>{id}. {title}</h3>
        <p className="text-gray-400 text-sm max-w-xs mx-auto">{desc}</p>
      </div>
    </div>
  );
};
