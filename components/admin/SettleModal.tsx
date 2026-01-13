import React, { useState } from 'react';
import { AdminIcons } from './AdminIcons';
import { useAdmin } from '@/hooks/useAdmin';

interface SettleModalProps {
    isOpen: boolean;
    onClose: () => void;
    marketId: string | null;
    marketTitle: string;
    options: string[]; // Options available to choose from
}

const SettleModal: React.FC<SettleModalProps> = ({ isOpen, onClose, marketId, marketTitle, options = ['NO', 'YES'] }) => {
    const { settleMarketEarly } = useAdmin();
    const [settlementStep, setSettlementStep] = useState(0); // 0: idle, 1: processing, 2: done
    const [selectedWinner, setSelectedWinner] = useState<string | null>(null);
    const [progressMessage, setProgressMessage] = useState('');
    const [progress, setProgress] = useState({ current: 0, total: 0 });

    if (!isOpen) return null;

    const handleSettle = async () => {
        if (!selectedWinner || !marketId) return;
        
        try {
            setSettlementStep(1);
            setProgressMessage('INITIALIZING...');
            
            await settleMarketEarly(
                marketId,
                selectedWinner,
                (current, total, status) => {
                    setProgress({ current, total });
                    setProgressMessage(status);
                }
            );
            
            // Done
            setSettlementStep(2);
            setProgressMessage('SETTLEMENT COMPLETE');
            setTimeout(() => {
                onClose();
                setSettlementStep(0);
                setSelectedWinner(null);
                setProgressMessage('');
                setProgress({ current: 0, total: 0 });
            }, 2000);
            
        } catch (error) {
            console.error('Settlement failed:', error);
            setProgressMessage('SETTLEMENT FAILED');
            setTimeout(() => {
                setSettlementStep(0);
                setProgressMessage('');
                setProgress({ current: 0, total: 0 });
            }, 3000);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-xl bg-[#0F1016] border border-[#FF6B00] shadow-[0_0_100px_-20px_rgba(255,107,0,0.3)]">
                {/* Modal Header */}
                <div className="bg-[#FF6B00]/10 border-b border-[#FF6B00]/30 p-6 flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                            <AdminIcons.AlertTriangle className="text-[#FF6B00]" /> SETTLEMENT AUTHORIZATION
                        </h3>
                        {marketId && <p className="text-xs text-[#FF6B00] font-mono">TARGET: {marketId}</p>}
                        <p className="text-gray-400 text-xs mt-1">{marketTitle}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                        <AdminIcons.XCircle className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-8 space-y-8">
                    {/* Warning */}
                    <div className="p-4 border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-mono">
                        WARNING: SETTLEMENT IS IRREVERSIBLE. ENSURE ORACLE DATA IS VERIFIED.
                    </div>

                    {/* Decision Switch */}
                    <div className="space-y-4">
                        <span className="font-mono text-sm text-white font-bold block">SELECT WINNING OUTCOME:</span>
                        <div className="grid grid-cols-2 gap-4">
                            {options.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => setSelectedWinner(opt)}
                                    className={`px-4 py-3 border font-mono text-sm font-bold transition-all ${
                                        selectedWinner === opt 
                                        ? 'bg-[#FF6B00] text-black border-[#FF6B00] shadow-[0_0_20px_rgba(255,107,0,0.3)]' 
                                        : 'bg-transparent border-white/20 text-gray-400 hover:border-white hover:text-white'
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Execute Button */}
                    <button 
                        onClick={handleSettle}
                        disabled={!selectedWinner || settlementStep > 0}
                        className={`w-full py-5 font-bold font-mono text-lg tracking-widest transition-colors relative overflow-hidden group ${
                            !selectedWinner ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-[#FF6B00] text-black hover:bg-white'
                        }`}
                    >
                        {settlementStep > 0 ? (
                             <div className="absolute inset-0 hazard-stripe opacity-10 animate-pulse"></div>
                        ) : (
                             <div className="absolute inset-0 hazard-stripe opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        )}
                       
                        {settlementStep === 0 && 'BROADCAST TRUTH TO CHAIN'}
                        {settlementStep === 1 && (progressMessage || 'EXECUTING PROTOCOL...')}
                        {settlementStep === 2 && 'SETTLEMENT COMPLETE ✓'}
                    </button>
                    
                    {/* Progress Details */}
                    {settlementStep === 1 && (
                        <div className="text-center space-y-2">
                            <div className="flex items-center justify-center gap-2 text-xs text-[#FF6B00]">
                                <div className="w-2 h-2 bg-[#FF6B00] rounded-full animate-pulse"></div>
                                <span>
                                    {progress.total > 0 ? `DECRYPTING ${progress.current}/${progress.total}` : 'PROCESSING...'}
                                </span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-mono">{progressMessage}</p>
                        </div>
                    )}

                    {/* Terminal Log Animation */}
                    {settlementStep > 0 && (
                        <div className="font-mono text-xs space-y-2 border-t border-white/10 pt-4 animate-in fade-in slide-in-from-top-2">
                            <p className="text-[#4CA2FF]">{'>'} Initiating Transaction...</p>
                            {settlementStep > 0 && <p className="text-[#4CA2FF]">{'>'} Verifying AdminCap... OK</p>}
                            {settlementStep === 2 && <p className="text-[#22C55E] font-bold">{'>'} MARKET_SETTLED. WINNER: [{selectedWinner}]</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SettleModal;
