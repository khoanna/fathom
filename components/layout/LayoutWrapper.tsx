'use client';

import { useRef, createContext, useContext } from 'react';
import { Header } from '@/components/layout/Header';
import { BackgroundEffects } from '@/components/effects/BackgroundEffects';
import { Footer } from '@/components/sections/Footer';
import { useMatrixRain } from '@/hooks/useMatrixRain';
import { useInteractiveBackground } from '@/hooks/useInteractiveBackground';

interface LayoutContextType {
  walrusCardRef: React.RefObject<HTMLDivElement | null>;
}

const LayoutContext = createContext<LayoutContextType | null>(null);

export function useLayoutContext() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayoutContext must be used within LayoutWrapper');
  }
  return context;
}

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const walrusCardRef = useRef<HTMLDivElement>(null);

  useInteractiveBackground(walrusCardRef);
  useMatrixRain(canvasRef);

  return (
    <LayoutContext.Provider value={{ walrusCardRef }}>
      <div className="min-h-screen bg-[#05050A] text-white font-sans overflow-x-hidden selection:bg-[#4CA2FF] selection:text-[#05050A] scroll-smooth">
        <BackgroundEffects />
        <Header />

        {children}

        <Footer canvasRef={canvasRef} />
      </div>
    </LayoutContext.Provider>
  );
}
