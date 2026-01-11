import React, { RefObject } from 'react';

interface DataArchitectureSectionProps {
  walrusCardRef: RefObject<HTMLDivElement | null>;
}

export const DataArchitectureSection: React.FC<DataArchitectureSectionProps> = ({
  walrusCardRef,
}) => {
  return (
    <section className="py-24 bg-[#08080c] relative perspective-container">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(76,162,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(76,162,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left: Public Layer */}
        <div className="tilt-card glass-panel h-[400px] p-8 border border-[#4CA2FF]/20 relative flex flex-col justify-between group">
          <div className="absolute top-0 right-0 p-2 bg-[#4CA2FF]/20 border-l border-b border-[#4CA2FF]/50">
            <span className="font-mono text-xs text-[#4CA2FF] font-bold">PUBLIC LAYER</span>
          </div>
          
          <div className="space-y-4 font-mono text-sm text-gray-400 mt-8">
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span>TRANSACTION ID</span>
              <span className="text-[#4CA2FF]">0x8a...2b9</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span>BLOCK HEIGHT</span>
              <span className="text-[#4CA2FF]">8,291,002</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span>GAS FEE</span>
              <span className="text-[#4CA2FF]">0.002 SUI</span>
            </div>
            <div className="mt-8 p-4 bg-black/40 border border-white/10 rounded font-mono text-xs leading-relaxed text-gray-500 break-all">
              0x7a3f2b1c9d8e... [ENCRYPTED PAYLOAD] <br />
              ... <br />
              [CONTENT HIDDEN]
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-1">ON-CHAIN STATE</h3>
            <p className="text-gray-500 text-xs">Immutable. Verifiable. Opaque.</p>
          </div>
        </div>

        {/* Right: Hidden Layer */}
        <div 
          ref={walrusCardRef}
          className="spotlight-card h-[400px] p-8 border border-gray-800 relative flex flex-col justify-between overflow-hidden cursor-crosshair group tilt-card" 
          style={{ '--mouse-x': '50%', '--mouse-y': '50%' } as React.CSSProperties}
        >
          <div className="absolute top-0 right-0 p-2 bg-gray-800 border-l border-b border-gray-600">
            <span className="font-mono text-xs text-gray-400 font-bold group-hover:text-white transition-colors">
              HIDDEN LAYER
            </span>
          </div>

          <div className="absolute inset-0 p-8 opacity-20 pointer-events-none flex flex-col justify-center">
            <div className="font-mono text-[10px] text-gray-600 leading-tight break-all">
              0101011010100101010010101010101001010110101010100101...
              ENCRYPTION_KEY_ROTATED... BLOB_ID: WALRUS_9921...
              0101011010100101010010101010101001010110101010100101...
            </div>
          </div>

          <div className="relative z-10 pointer-events-none mix-blend-overlay">
            <div className="space-y-6 mt-12 text-center">
              <svg className="w-16 h-16 text-white mx-auto opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
              </svg>
              <h3 className="text-3xl font-bold text-white tracking-tighter">WALRUS PROTOCOL</h3>
              <p className="font-mono text-sm text-gray-300">
                DECENTRALIZED BLOB STORAGE.<br />
                KEYS SHARDED.<br />
                DATA RETRIEVABLE POST-SETTLEMENT.
              </p>
              <div className="inline-block px-3 py-1 border border-white/40 text-xs font-mono text-white mt-4">
                HOVER TO DECRYPT
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
