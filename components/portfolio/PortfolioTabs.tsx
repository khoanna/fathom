'use client';

interface PortfolioTabsProps {
  activeTab: 'active' | 'history';
  onTabChange: (tab: 'active' | 'history') => void;
}

export default function PortfolioTabs({ activeTab, onTabChange }: PortfolioTabsProps) {
  return (
    <div className="flex mb-8 border-b border-white/10">
      <button 
        onClick={() => onTabChange('active')}
        className={`px-8 py-4 font-mono font-bold text-sm tracking-widest transition-all relative ${activeTab === 'active' ? 'text-[#CCFF00] bg-[#CCFF00]/5' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
      >
        [ ACTIVE OPERATIONS ]
        {activeTab === 'active' && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#CCFF00] shadow-[0_0_10px_#CCFF00]"></div>}
      </button>
      <button 
        onClick={() => onTabChange('history')}
        className={`px-8 py-4 font-mono font-bold text-sm tracking-widest transition-all relative ${activeTab === 'history' ? 'text-[#4CA2FF] bg-[#4CA2FF]/5' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
      >
        [ MISSION HISTORY ]
        {activeTab === 'history' && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#4CA2FF] shadow-[0_0_10px_#4CA2FF]"></div>}
      </button>
    </div>
  );
}
