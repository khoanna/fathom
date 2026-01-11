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

        <div className="relative min-h-[400px] flex items-center justify-center">
          <svg 
            className="absolute top-1/2 left-0 w-full h-[200px] -translate-y-1/2 pointer-events-none" 
            preserveAspectRatio="none"
          >
            <path 
              className={`circuit-line fill-none stroke-[#4CA2FF] stroke-2 opacity-50 drop-shadow-[0_0_8px_rgba(76,162,255,0.6)] ${isActive ? 'active' : ''}`} 
              d="M0,100 C200,100 200,100 400,100 S600,100 800,100 S1000,100 1200,100" 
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
