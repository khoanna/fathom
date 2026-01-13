import { useSuiClient } from '@mysten/dapp-kit';
import { PACKAGE_ID, ADMIN_ADDRESS } from '@/constants/contract';
import { useQuery } from '@tanstack/react-query';
import { SuiObjectData, SuiTransactionBlockResponse } from '@mysten/sui/client';

export interface Market {
  id: string;
  title: string;
  options: string[];
  volume: string;
  status: 'LIVE' | 'AWAITING_SETTLEMENT' | 'SETTLED';
  deadline: number; // timestamp in milliseconds
  blobId: string; // Placeholder or parsed from description
}

export const useMarket = () => {
  const client = useSuiClient();

  const fetchSingleMarket = async (marketId: string): Promise<Market | null> => {
    try {
      const obj = await client.getObject({
        id: marketId,
        options: {
          showContent: true,
        },
      });

      const content = obj.data?.content as any;
      if (!content || content.type !== `${PACKAGE_ID}::market::PredictionMarket`) return null;

      const fields = content.fields;
      
      const now = Date.now();
      const deadline = Number(fields.deadline);
      const isSettled = fields.is_settled;
      
      let status: Market['status'] = 'LIVE';
      if (isSettled) {
        status = 'SETTLED';
      } else if (now > deadline) {
        status = 'AWAITING_SETTLEMENT';
      }

      const balanceValue = fields.vault?.fields?.value || fields.vault || 0;
      const volumeSUI = (Number(balanceValue) / 1_000_000_000).toFixed(2) + ' SUI';

      return {
        id: fields.id.id,
        title: fields.question,
        options: fields.options,
        volume: volumeSUI,
        status: status,
        deadline: deadline,
        blobId: 'wal_demo',
      };
    } catch (error) {
      console.error('Error fetching single market:', error);
      return null;
    }
  };

  const { data: markets, isLoading, refetch } = useQuery({
    queryKey: ['markets', PACKAGE_ID],
    queryFn: async () => {
      // 1. Fetch transaction blocks from Admin that called create_market
      // Note: In a production indexer, we would query events. 
      // Here we scan admin txs for simplicity in this demo environment.
      const txs = await client.queryTransactionBlocks({
        filter: {
          FromAddress: ADMIN_ADDRESS,
        },
        options: {
            showEffects: true,
            showInput: true,
        }
      });

      const marketIds = new Set<string>();

      txs.data.forEach((tx) => {
          // Check if this tx called create_market
          const transaction = tx.transaction?.data.transaction;
          if (transaction?.kind === 'ProgrammableTransaction') {
             const moveCalls = transaction.transactions.filter(
                 (t: any) => t.MoveCall?.package === PACKAGE_ID && t.MoveCall?.module === 'market' && t.MoveCall?.function === 'create_market'
             );
             
             if (moveCalls.length > 0) {
                 // Find the created shared object ID
                 tx.effects?.created?.forEach((created) => {
                    // In create_market we share the object, so it appears in created
                    marketIds.add(created.reference.objectId);
                 });
             }
          }
      });

      if (marketIds.size === 0) return [];

      // 2. Fetch object details
      const objects = await client.multiGetObjects({
        ids: Array.from(marketIds),
        options: {
          showContent: true,
        },
      });

      // 3. Map to Market interface
      const mappedMarkets = objects.map((obj) => {
        const content = obj.data?.content as any;
        if (!content || content.type !== `${PACKAGE_ID}::market::PredictionMarket`) return null;

        const fields = content.fields;
        
        // Determine Status
        const now = Date.now();
        const deadline = Number(fields.deadline);
        const isSettled = fields.is_settled;
        
        // Debug log for checking processing
        // console.log('Processing market:', fields.id.id, fields.question);

        let status: Market['status'] = 'LIVE';
        if (isSettled) {
            status = 'SETTLED';
        } else if (now > deadline) {
            status = 'AWAITING_SETTLEMENT';
        }

        // Calculate Volume (vault balance)
        const balanceValue = fields.vault?.fields?.value || fields.vault || 0;
        const volumeSUI = (Number(balanceValue) / 1_000_000_000).toFixed(2) + ' SUI';

        return {
          id: fields.id.id,
          title: fields.question,
          options: fields.options,
          volume: volumeSUI,
          status: status,
          deadline: deadline,
          blobId: 'wal_demo', 
        };
      });
      
      const marketsFound = mappedMarkets.filter((m): m is Market => m !== null);
      
      console.log(`[useMarket] Fetched ${marketsFound.length} markets for package ${PACKAGE_ID}`);
      return marketsFound;
    },
    enabled: !!client,
  });

  return {
    markets: markets || [],
    isLoading,
    refetchMarkets: refetch,
    fetchSingleMarket,
  };
};
