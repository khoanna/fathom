"use client"

import React, { useRef } from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { MarketsGrid } from '@/components/sections/MarketsGrid';
import { SealedMechanismSection } from '@/components/sections/SealedMechanismSection';
import { DataArchitectureSection } from '@/components/sections/DataArchitectureSection';
import { OperativeManualSection } from '@/components/sections/OperativeManualSection';
import { useScrambleText } from '@/hooks/useScrambleText';
import { useCountdown } from '@/hooks/useCountdown';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { useTypingEffect } from '@/hooks/useTypingEffect';
import { useLayoutContext } from '@/components/layout/LayoutWrapper';

const Home = () => {
  // Refs
  const mechanismRef = useRef<HTMLElement>(null);
  const { walrusCardRef } = useLayoutContext();

  // Custom Hooks
  const scrambledText = useScrambleText("PREDICT IN THE DARK");
  const { timers, formatTime } = useCountdown({
    timer1: 84000,
    timer2: 12400,
    timer3: 240000,
  });
  const isActiveMechanism = useIntersectionObserver(mechanismRef);
  const { openFaq, typedAnswer, handleFaqClick } = useTypingEffect();

  return (
    <main className="relative z-10 pt-32 pb-0 px-0 mx-auto">
      <div className="max-w-7xl mx-auto px-6">
        <HeroSection scrambledText={scrambledText} />
        <MarketsGrid timers={timers} formatTime={formatTime} />
      </div>

        <SealedMechanismSection 
          mechanismRef={mechanismRef} 
          isActive={isActiveMechanism} 
        />
        
        <DataArchitectureSection walrusCardRef={walrusCardRef} />

        <OperativeManualSection
          openFaq={openFaq}
          typedAnswer={typedAnswer}
          handleFaqClick={handleFaqClick}
        />
      </main>
  );
};

export default Home;
