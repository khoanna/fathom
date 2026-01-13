import React, { useState } from 'react';
import { AdminIcons } from './AdminIcons';
import SettleModal from './SettleModal';
import { useMarket, Market } from '@/hooks/useMarket';

const MarketManagement = () => {
    const { markets, isLoading, refetchMarkets } = useMarket();
    const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const openSettleModal = (market: Market) => {
        setSelectedMarket(market);
        setIsModalOpen(true);
    };

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-sans font-light text-white mb-2">JUDGMENT <span className="text-[#FF6B00] font-bold">PROTOCOL</span></h1>
                    <p className="text-gray-500 text-sm font-mono">Settle outcomes, manage disputes, and verify oracle data.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => refetchMarkets()} className="px-4 py-2 border border-[#FF6B00] text-[#FF6B00] text-xs font-mono font-bold hover:bg-[#FF6B00] hover:text-black transition-colors">REFRESH_NODES</button>
                    <button className="px-4 py-2 border border-white/20 text-gray-400 text-xs font-mono font-bold hover:text-white transition-colors">EXPORT_LOGS</button>
                </div>
            </header>
            
            <div className="border border-white/10 bg-[#0F1016] overflow-hidden shadow-2xl">
                {isLoading ? (
                    <div className="p-12 text-center font-mono text-[#FF6B00] animate-pulse">
                        [ SCANNING BLOCKS... ]
                    </div>
                ) : (
                <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-[#05050A] text-gray-500 uppercase tracking-wider border-b border-white/10">
                        <tr>
                            <th className="p-4 w-24">ID</th>
                            <th className="p-4">Market Title</th>
                            <th className="p-4 w-32">Volume</th>
                            <th className="p-4 w-40">Status</th>
                            <th className="p-4 w-48 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {markets.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-500">
                                    NO MARKETS FOUND IN GENESIS BLOCK
                                </td>
                            </tr>
                        ) : (
                        markets.map(row => (
                            <tr key={row.id} className="group hover:bg-white/5 transition-colors relative">
                                <td className="p-4 text-gray-500 font-bold">{row.id.substring(0, 8)}...</td>
                                <td className="p-4 font-bold text-white text-sm">{row.title}</td>
                                <td className="p-4 text-[#4CA2FF]">{row.volume}</td>
                                <td className="p-4">
                                    {row.status === 'LIVE' && <span className="inline-flex items-center gap-2 text-[#22C55E] px-2 py-1 bg-[#22C55E]/10 border border-[#22C55E]/20 text-[10px]"><span className="w-1.5 h-1.5 bg-[#22C55E] rounded-full animate-pulse"></span> LIVE</span>}
                                    {row.status === 'AWAITING_SETTLEMENT' && <span className="inline-flex items-center gap-2 text-[#FF6B00] px-2 py-1 bg-[#FF6B00]/10 border border-[#FF6B00]/20 text-[10px]"><AdminIcons.AlertTriangle className="w-3 h-3 animate-bounce" /> AWAITING</span>}
                                    {row.status === 'SETTLED' && <span className="inline-flex items-center gap-2 text-gray-500 px-2 py-1 bg-white/5 border border-white/10 text-[10px]">SETTLED</span>}
                                </td>
                                <td className="p-4 text-right">
                                    {row.status === 'AWAITING_SETTLEMENT' ? (
                                        <button 
                                            onClick={() => openSettleModal(row)}
                                            className="px-4 py-2 bg-[#FF6B00] text-black font-bold text-xs hover:bg-white transition-colors"
                                        >
                                            SETTLE MARKET
                                        </button>
                                    ) : row.status === 'LIVE' ? (
                                        <button 
                                            onClick={() => openSettleModal(row)}
                                            className="px-4 py-2 bg-[#CCFF00] text-black font-bold text-xs hover:bg-white transition-colors"
                                        >
                                            SETTLE EARLY
                                        </button>
                                    ) : (
                                        <button className="text-gray-500 text-xs font-bold border border-transparent px-3 py-1 opacity-50 cursor-not-allowed">SETTLED</button>
                                    )}
                                </td>
                                {/* Scan Effect on Hover */}
                                <td className="absolute inset-0 pointer-events-none border-y-2 border-transparent group-hover:border-[#FF6B00]/30 transition-all"></td>
                            </tr>
                        )))}
                    </tbody>
                </table>
                )}
            </div>

            <SettleModal 
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    refetchMarkets(); // Refresh data after settlement
                }}
                marketId={selectedMarket?.id || null}
                marketTitle={selectedMarket?.title || ''}
                options={selectedMarket?.options || []}
            />
        </div>
    );
};

export default MarketManagement;
