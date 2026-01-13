import { useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { PACKAGE_ID } from '@/constants/contract';
import { useQuery } from '@tanstack/react-query';
import { useMarket } from './useMarket';

export interface Position {
  id: string;
  marketId: string;
  marketTitle: string;
  encryptedOption: string;
  amount: number; // in SUI
  timestamp?: number;
  status: 'active' | 'won' | 'lost' | 'claimed' | 'awaiting_settlement' | 'settled';
  pnl?: number; // Profit/Loss in SUI (for settled markets)
  winningOption?: string;
  claimed: boolean;
  refunded: boolean;
}

export interface PortfolioStats {
  totalPositions: number;
  activePositions: number;
  totalValueLocked: number; // in SUI
  totalPnL: number; // in SUI
  winRate: number; // percentage
  unclaimedRewards: number; // in SUI
}

export const usePortfolio = () => {
  const client = useSuiClient();
  const currentAccount = useCurrentAccount();
  const { markets } = useMarket();

  const { data: positions, isLoading, refetch } = useQuery({
    queryKey: ['portfolio', currentAccount?.address],
    queryFn: async () => {
      if (!currentAccount?.address) return [];
      
      console.log('[usePortfolio] Fetching portfolio for:', currentAccount.address);

      const allPositions: Position[] = [];
      const predictionIds = new Set<string>();

      // Query user's transactions to find place_prediction calls
      let hasNextPage = true;
      let cursor: string | null | undefined = null;

      while (hasNextPage) {
        const txs = await client.queryTransactionBlocks({
          filter: {
            FromAddress: currentAccount.address,
          },
          cursor,
          options: {
            showEffects: true,
            showInput: true,
          }
        });

        // Find place_prediction calls and extract created shared Prediction objects
        txs.data.forEach((tx) => {
          const transaction = tx.transaction?.data.transaction;
          if (transaction?.kind === 'ProgrammableTransaction') {
            const moveCalls = transaction.transactions.filter(
              (t: any) => t.MoveCall?.package === PACKAGE_ID && 
                          t.MoveCall?.module === 'market' && 
                          t.MoveCall?.function === 'place_prediction'
            );
            
            if (moveCalls.length > 0) {
              // Find shared objects created in this transaction
              tx.effects?.created?.forEach((created) => {
                // Shared objects have owner type 'Shared'
                if (created.owner && typeof created.owner === 'object' && 'Shared' in created.owner) {
                  predictionIds.add(created.reference.objectId);
                }
              });
            }
          }
        });

        hasNextPage = txs.hasNextPage;
        cursor = txs.nextCursor;
      }

      console.log(`[usePortfolio] Found ${predictionIds.size} prediction objects from transactions`);
      if (predictionIds.size === 0) return [];

      // Fetch all prediction objects
      const objects = await client.multiGetObjects({
        ids: Array.from(predictionIds),
        options: {
          showContent: true,
        },
      });

      // Process each prediction
      for (const obj of objects) {
        if (obj.data?.content?.dataType === 'moveObject') {
          const predFields = obj.data.content.fields as any;
          
          // Debug logs for filtering
          // console.log(`[usePortfolio] Checking prediction ${obj.data.objectId}`, predFields);
          
          // Verify this prediction belongs to the current user
          if (predFields.owner !== currentAccount.address) {
             console.warn(`[usePortfolio] Owner mismatch for ${obj.data.objectId}. Expected ${currentAccount.address}, got ${predFields.owner}`);
             continue;
          }

          const marketId = predFields.market_id;
          
          // Get market details
          const market = markets.find(m => m.id === marketId);
          if (!market) {
             console.warn(`[usePortfolio] Market not found for prediction ${marketId}`);
             continue;
          }

          // Fetch full market object for settlement status
          const marketObj = await client.getObject({
            id: marketId,
            options: {
              showContent: true,
            },
          });

          const marketContent = marketObj.data?.content as any;
          if (!marketContent) continue;

          const marketFields = marketContent.fields;
          const amountInSui = Number(predFields.amount) / 1_000_000_000;
          
          // Determine status
          let status: Position['status'] = 'active';
          let pnl: number | undefined;

          if (marketFields.is_settled) {
            const claimed = predFields.claimed || false;
            const refunded = predFields.refunded || false;

            if (refunded) {
              status = 'claimed'; // Refunded counts as claimed
              pnl = 0; // Break even
            } else if (claimed) {
              status = 'claimed';
              pnl = amountInSui * 0.5; // Placeholder
            } else {
              // Market is settled but user hasn't claimed yet
              // We don't know if they won or lost until they decrypt
              status = 'settled';
            }
          } else if (Date.now() > Number(marketFields.deadline)) {
            status = 'awaiting_settlement';
          }

          allPositions.push({
            id: predFields.id?.id || obj.data.objectId,
            marketId: marketId,
            marketTitle: marketFields.question,
            encryptedOption: predFields.encrypted_option,
            amount: amountInSui,
            status,
            pnl,
            winningOption: marketFields.is_settled ? marketFields.winning_option : undefined,
            claimed: predFields.claimed || false,
            refunded: predFields.refunded || false,
          });
        }
      }

      return allPositions;
    },
    enabled: !!currentAccount && markets.length > 0,
  });

  // Calculate portfolio statistics
  const stats: PortfolioStats = {
    totalPositions: positions?.length || 0,
    activePositions: positions?.filter(p => p.status === 'active' || p.status === 'awaiting_settlement').length || 0,
    totalValueLocked: positions?.filter(p => p.status === 'active' || p.status === 'awaiting_settlement')
      .reduce((sum, p) => sum + p.amount, 0) || 0,
    totalPnL: positions?.filter(p => p.pnl !== undefined)
      .reduce((sum, p) => sum + (p.pnl || 0), 0) || 0,
    winRate: positions?.filter(p => p.status === 'won' || p.status === 'claimed').length 
      ? (positions.filter(p => p.status === 'won' || p.status === 'claimed').length / 
         positions.filter(p => p.status === 'won' || p.status === 'claimed' || p.status === 'lost').length) * 100 
      : 0,
    unclaimedRewards: positions?.filter(p => p.status === 'won' && !p.claimed)
      .reduce((sum, p) => sum + (p.amount + (p.pnl || 0)), 0) || 0,
  };

  const activePositions = positions?.filter(p => 
    p.status === 'active' || p.status === 'awaiting_settlement'
  ) || [];

  const settledPositions = positions?.filter(p => 
    p.status === 'won' || p.status === 'lost' || p.status === 'claimed' || p.status === 'settled'
  ) || [];

  return {
    positions: positions || [],
    activePositions,
    settledPositions,
    stats,
    isLoading,
    refetch,
  };
};
