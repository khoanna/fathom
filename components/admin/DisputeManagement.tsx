import React, { useEffect, useState } from 'react';
import { useMarket, Market } from '@/hooks/useMarket';
import { useOracle, OracleRequest } from '@/hooks/useOracle';
import { AdminIcons } from './AdminIcons';

const DisputeManagement = () => {
    const { markets, fetchOracleStatus } = useMarket();
    const { resolveDispute } = useOracle();
    const [disputedMarkets, setDisputedMarkets] = useState<(Market & { oracleStatus: OracleRequest })[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [resolvingId, setResolvingId] = useState<string | null>(null);

    useEffect(() => {
        const loadDisputes = async () => {
            setIsLoading(true);
            const disputes: (Market & { oracleStatus: OracleRequest })[] = [];

            for (const market of markets) {
                if (market.oracleRequestId) {
                    const status = await fetchOracleStatus(market.oracleRequestId);
                    if (status && status.isDisputed && !status.isSettled) {
                        disputes.push({ ...market, oracleStatus: status });
                    }
                }
            }
            setDisputedMarkets(disputes);
            setIsLoading(false);
        };

        loadDisputes();
    }, [markets]);

    const handleResolve = async (market: Market & { oracleStatus: OracleRequest }, favorProposer: boolean) => {
        if (!confirm(`Are you sure you want to rule in favor of the ${favorProposer ? 'PROPOSER' : 'DISPUTER'}? This is irreversible.`)) return;

        setResolvingId(market.id);
        try {
            await resolveDispute({
                oracleRequestId: market.oracleRequestId!,
                rulingInFavorOfProposer: favorProposer
            });
            // Refresh list (simple way: remove from local state)
            setDisputedMarkets(prev => prev.filter(m => m.id !== market.id));
        } catch (error) {
            console.error(error);
        } finally {
            setResolvingId(null);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-end border-b border-white/10 pb-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <AdminIcons.Gavel className="text-red-500" />
                        DISPUTE RESOLUTION
                    </h2>
                    <p className="text-gray-400 font-mono text-xs mt-1">ADJUDICATE CONTESTED ORACLE PROPOSALS</p>
                </div>
                <div className="font-mono text-xs text-red-500 bg-red-500/10 px-3 py-1 border border-red-500/30">
                    ACTIVE DISPUTES: {disputedMarkets.length}
                </div>
            </div>

            {isLoading ? (
                <div className="text-center py-20 text-gray-500 font-mono animate-pulse">
                    SCANNING ORACLE NETWORK FOR DISPUTES...
                </div>
            ) : disputedMarkets.length === 0 ? (
                <div className="text-center py-20 border border-white/5 bg-white/5 rounded-lg">
                    <p className="text-gray-400 font-mono">NO ACTIVE DISPUTES FOUND.</p>
                    <p className="text-xs text-gray-600 mt-2">ALL SYSTEMS OPERATIONAL</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {disputedMarkets.map((market) => (
                        <div key={market.id} className="bg-[#0F1016] border border-red-500/30 p-6 relative overflow-hidden group hover:border-red-500 transition-colors">
                            <div className="absolute top-0 right-0 p-2 bg-red-500 text-black font-bold font-mono text-xs">
                                CONTESTED
                            </div>
                            
                            <h3 className="text-xl font-bold mb-1">{market.title}</h3>
                            <p className="text-xs text-gray-400 font-mono mb-6">ID: {market.id}</p>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
                                {/* Proposer Side */}
                                <div className="p-4 bg-green-900/10 border border-green-500/20">
                                    <p className="text-green-500 font-bold text-xs mb-2">PROPOSER CLAIM</p>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-gray-400 text-xs">Winning Option:</span>
                                        <span className="font-bold text-white bg-green-500/20 px-2 py-1 border border-green-500/50">
                                            {market.oracleStatus.proposedWinningOption}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-mono break-all">
                                        By: {market.oracleStatus.proposer}
                                    </p>
                                </div>

                                {/* Disputer Side */}
                                <div className="p-4 bg-red-900/10 border border-red-500/20">
                                    <p className="text-red-500 font-bold text-xs mb-2">DISPUTER CHALLENGE</p>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-gray-400 text-xs">Action:</span>
                                        <span className="font-bold text-white">Disputed Proposal</span>
                                    </div>
                                    <p className="text-[10px] text-gray-500 font-mono break-all">
                                        By: {market.oracleStatus.disputer}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleResolve(market, true)}
                                    disabled={!!resolvingId}
                                    className="flex-1 bg-green-600 hover:bg-green-500 text-black font-bold py-3 font-mono text-sm transition-colors disabled:opacity-50"
                                >
                                    {resolvingId === market.id ? 'PROCESSING...' : 'RULE: UPHOLD PROPOSAL'}
                                </button>
                                <button
                                    onClick={() => handleResolve(market, false)}
                                    disabled={!!resolvingId}
                                    className="flex-1 bg-red-600 hover:bg-red-500 text-black font-bold py-3 font-mono text-sm transition-colors disabled:opacity-50"
                                >
                                    {resolvingId === market.id ? 'PROCESSING...' : 'RULE: OVERTURN (SLASH BOND)'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DisputeManagement;
