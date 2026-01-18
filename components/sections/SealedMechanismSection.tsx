import React, { RefObject } from 'react';
import { MechanismStep } from '@/components/ui/MechanismStep';
import { MECHANISM_STEPS } from '@/constants';

interface SealedMechanismSectionProps {
  mechanismRef: RefObject<HTMLElement | null>;
  isActive: boolean;
}

export const SealedMechanismSection: React.FC<SealedMechanismSectionProps> = ({
  mechanismRef,
  isActive,
}) => {
  return (
    <section 
      id="mechanism" 
      ref={mechanismRef} 
      className="py-24 border-t border-white/10 relative overflow-hidden bg-[#05050A]"
    >
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-[1px] bg-[#4CA2FF]"></div>
          <h2 className="text-2xl font-bold tracking-widest uppercase">The Sealed Mechanism</h2>
        </div>

        <div className="relative mt-8">
          <svg 
            className="absolute top-0 left-0 w-full h-[100px] pointer-events-none hidden md:block" 
            preserveAspectRatio="none"
            viewBox="0 0 1200 100"
          >
            <path 
              className={`circuit-line fill-none stroke-[#4CA2FF] stroke-2 opacity-50 drop-shadow-[0_0_8px_rgba(76,162,255,0.6)] ${isActive ? 'active' : ''}`} 
              d="M200,48 L1000,48" 
              strokeDasharray="800"
              strokeDashoffset={isActive ? "0" : "800"}
              style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
            />
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full text-center relative z-20">
            {MECHANISM_STEPS.map((step, i) => (
              <MechanismStep key={i} {...step} isActive={isActive} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
