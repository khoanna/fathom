import React from 'react';

interface HeroSectionProps {
  scrambledText: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ scrambledText }) => {
  return (
    <section className="mb-32 relative">
      <div className="absolute -top-10 -left-4 font-mono text-[10px] text-[#4CA2FF]/40 rotate-90 origin-left">
        ID: 0x4a...9f2
      </div>

      <div className="flex flex-col items-start max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2 h-2 bg-[#CCFF00] rounded-full animate-pulse"></span>
          <span className="font-mono text-[#CCFF00] text-xs uppercase tracking-widest">
            System Online // Network: Sui Mainnet
          </span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-bold leading-tight mb-8 tracking-tighter">
          {scrambledText}
        </h1>
        
        <p className="text-xl text-gray-400 max-w-2xl font-light border-l-2 border-[#4CA2FF]/30 pl-6 mb-10">
          The first Sui-native sealed prediction market. Positions encrypted on{' '}
          <span className="text-white font-medium">Walrus</span> until settlement. <br />
          <span className="text-white">Zero copy-trading. Pure alpha.</span>
        </p>

        <div className="flex gap-4">
          <button className="px-8 py-4 bg-[#4CA2FF] text-black font-bold font-mono uppercase tracking-wider hover:bg-white hover:scale-105 transition-all skew-x-[-10deg]">
            <span className="block skew-x-[10deg]">Enter Markets</span>
          </button>
          <button className="px-8 py-4 border border-white/20 text-white font-mono uppercase tracking-wider hover:bg-white/5 transition-all skew-x-[-10deg]">
            <span className="block skew-x-[10deg]">Read Whitepaper</span>
          </button>
        </div>
      </div>
    </section>
  );
};
