import React, { useState, useEffect } from 'react';
import { AdminIcons } from './AdminIcons';
import { useAdmin } from '@/hooks/useAdmin';
import { useMarket } from '@/hooks/useMarket';

interface OracleStatus {
    id: string;
    proposedWinningOption: string | null;
    proposalTime: number;
    challengeEndTime: number;
    isDisputed: boolean;
    isReadyToSettle: boolean;
    isSettled: boolean;
}

interface SettleModalProps {
    isOpen: boolean;
    onClose: () => void;
    marketId: string | null;
    marketTitle: string;
    options: string[];
    oracleRequestId?: string | null;
}

const SettleModal: React.FC<SettleModalProps> = ({ 
    isOpen, 
    onClose, 
    marketId, 
    marketTitle, 
    options = ['NO', 'YES'],
    oracleRequestId 
}) => {
    const { settleViaOracleWithDecryption, proposeOracleResult } = useAdmin();
    const { fetchOracleStatus } = useMarket();
    
    // const [settlementMode, setSettlementMode] = useState<'oracle' | 'admin'>('oracle'); // Removed admin mode
    const [settlementStep, setSettlementStep] = useState(0); // 0: idle, 1: processing, 2: done
    const [selectedWinner, setSelectedWinner] = useState<string | null>(null);
    const [progressMessage, setProgressMessage] = useState('');
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [oracleStatus, setOracleStatus] = useState<OracleStatus | null>(null);
    const [isLoadingOracle, setIsLoadingOracle] = useState(false);

    // Fetch oracle status when modal opens
    useEffect(() => {
        if (isOpen && oracleRequestId) {
            setIsLoadingOracle(true);
            fetchOracleStatus(oracleRequestId)
                .then((status) => {
                    setOracleStatus(status);
                    // Auto-select oracle's proposed option if available
                    if (status?.proposedWinningOption) {
                        setSelectedWinner(status.proposedWinningOption);
                    }
                })
                .finally(() => setIsLoadingOracle(false));
        }
    }, [isOpen, oracleRequestId]);

    if (!isOpen) return null;

    const handleSettle = async () => {
        if (!selectedWinner || !marketId) return;
        
        try {
            setSettlementStep(1);
            setProgressMessage('INITIALIZING...');
            
            if (oracleRequestId && oracleStatus?.isReadyToSettle) {
                // Oracle settlement flow
                await settleViaOracleWithDecryption(
                    marketId,
                    oracleRequestId,
                    oracleStatus.proposedWinningOption!,
                    (current, total, status) => {
                        setProgress({ current, total });
                        setProgressMessage(status);
                    }
                );
            }
            
            // Done
            setSettlementStep(2);
            setProgressMessage('SETTLEMENT COMPLETE');
            setTimeout(() => {
                onClose();
                resetState();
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

    const handleProposeResult = async () => {
        if (!selectedWinner || !oracleRequestId) return;
        
        try {
            setSettlementStep(1);
            setProgressMessage('SUBMITTING PROPOSAL...');
            
            await proposeOracleResult({
                oracleRequestId,
                winningOption: selectedWinner,
            });
            
            setSettlementStep(2);
            setProgressMessage('PROPOSAL SUBMITTED');
            setTimeout(() => {
                onClose();
                resetState();
            }, 2000);
        } catch (error) {
            console.error('Proposal failed:', error);
            setProgressMessage('PROPOSAL FAILED');
            setTimeout(() => {
                setSettlementStep(0);
                setProgressMessage('');
            }, 3000);
        }
    };

    const resetState = () => {
        setSettlementStep(0);
        setSelectedWinner(null);
        setProgressMessage('');
        setProgress({ current: 0, total: 0 });
        setOracleStatus(null);
    };

    const getTimeRemaining = (endTime: number) => {
        const now = Date.now();
        const remaining = endTime - now;
        if (remaining <= 0) return 'Ready';
        const hours = Math.floor(remaining / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        return `${hours}h ${minutes}m`;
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
                
                <div className="p-8 space-y-6">
                    {/* Oracle Status */}
                    {oracleRequestId && (
                        <div className="p-4 border border-[#4CA2FF]/30 bg-[#4CA2FF]/10">
                            <p className="text-xs text-[#4CA2FF] font-bold mb-3">ORACLE STATUS</p>
                            {isLoadingOracle ? (
                                <p className="text-xs text-gray-400 animate-pulse">Loading oracle data...</p>
                            ) : oracleStatus ? (
                                <div className="space-y-2 text-xs font-mono">
                                    {oracleStatus.proposedWinningOption ? (
                                        <>
                                            <div className="flex justify-between">
                                                <span className="text-gray-400">Proposed Winner:</span>
                                                <span className="text-white font-bold">{oracleStatus.proposedWinningOption}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-400">Challenge Period:</span>
                                                <span className={oracleStatus.isReadyToSettle ? 'text-[#22C55E]' : 'text-[#FF6B00]'}>
                                                    {oracleStatus.isReadyToSettle ? '✓ COMPLETE' : getTimeRemaining(oracleStatus.challengeEndTime)}
                                                </span>
                                            </div>
                                            {oracleStatus.isDisputed && (
                                                <div className="text-red-500 font-bold mt-2">⚠ DISPUTED - Awaiting resolution</div>
                                            )}
                                        </>
                                    ) : (
                                        <p className="text-gray-400">No proposal yet. Submit a proposal below.</p>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-red-400">Failed to load oracle data</p>
                            )}
                        </div>
                    )}

                    {/* Warning */}
                    <div className="p-4 border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-mono">
                        {oracleStatus?.isReadyToSettle
                            ? 'Using oracle-validated outcome. Settlement is irreversible.'
                            : 'ORACLE IS NOT READY FOR SETTLEMENT YET.'}
                    </div>

                    {/* Execute Button */}
                    {oracleStatus?.proposedWinningOption ? (
                        <button 
                            onClick={handleSettle}
                            disabled={!oracleStatus?.isReadyToSettle || settlementStep > 0}
                            className={`w-full py-5 font-bold font-mono text-lg tracking-widest transition-colors relative overflow-hidden group ${
                                (!oracleStatus?.isReadyToSettle || settlementStep > 0) 
                                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                                    : 'bg-[#4CA2FF] text-black hover:bg-white'
                            }`}
                        >
                            {settlementStep > 0 ? (
                                 <div className="absolute inset-0 hazard-stripe opacity-10 animate-pulse"></div>
                            ) : (
                                 <div className="absolute inset-0 hazard-stripe opacity-0 group-hover:opacity-10 transition-opacity"></div>
                            )}
                           
                            {settlementStep === 0 && 'SETTLE VIA ORACLE'}
                            {settlementStep === 1 && (progressMessage || 'EXECUTING PROTOCOL...')}
                            {settlementStep === 2 && 'SETTLEMENT COMPLETE ✓'}
                        </button>
                    ) : (
                        <div className="space-y-4">
                            <span className="font-mono text-sm text-white font-bold block">
                                PROPOSE WINNING OUTCOME:
                            </span>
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
                            <button 
                                onClick={handleProposeResult}
                                disabled={!selectedWinner || settlementStep > 0}
                                className={`w-full py-5 font-bold font-mono text-lg tracking-widest transition-colors relative overflow-hidden group ${
                                    (!selectedWinner || settlementStep > 0) 
                                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                                        : 'bg-[#CCFF00] text-black hover:bg-white'
                                }`}
                            >
                                {settlementStep === 0 && 'PROPOSE RESULT (1 SUI BOND)'}
                                {settlementStep === 1 && (progressMessage || 'SUBMITTING...')}
                                {settlementStep === 2 && 'PROPOSAL SUBMITTED ✓'}
                            </button>
                        </div>
                    )}
                    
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
                            {settlementStep > 0 && (
                                <p className="text-[#4CA2FF]">{'>'} Using Oracle Result: [{oracleStatus?.proposedWinningOption}]</p>
                            )}
                            {settlementStep === 2 && <p className="text-[#22C55E] font-bold">{'>'} MARKET_SETTLED. WINNER: [{selectedWinner || oracleStatus?.proposedWinningOption}]</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SettleModal;
