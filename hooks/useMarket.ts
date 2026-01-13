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
  participants: string[];
  predictionsTableId: string;
}

export interface Bet {
  id: string;
  marketId: string;
  amount: number; // in MIST
  option: string;
  timestamp: number;
  sender: string;
  encryptedPayload: string;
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
      
      // Extract participants and predictions table ID
      const participants = fields.participants || [];
      const predictionsTableId = fields.predictions?.fields?.id?.id;

      return {
        id: fields.id.id,
        title: fields.question,
        options: fields.options,
        volume: volumeSUI,
        status: status,
        deadline: deadline,
        blobId: 'wal_demo',
        participants,
        predictionsTableId,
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
        
        // Extract participants and predictions table ID
        const participants = fields.participants || [];
        const predictionsTableId = fields.predictions?.fields?.id?.id;

        return {
          id: fields.id.id,
          title: fields.question,
          options: fields.options,
          volume: volumeSUI,
          status: status,
          deadline: deadline,
          blobId: 'wal_demo', 
          participants,
          predictionsTableId,
        };
      });
      
      const marketsFound = mappedMarkets.filter((m): m is Market => m !== null);
      
      console.log(`[useMarket] Fetched ${marketsFound.length} markets for package ${PACKAGE_ID}`);
      return marketsFound;
    },
    enabled: !!client,
  });

  const fetchMarketBets = async (marketId: string, participants?: string[], predictionsTableId?: string): Promise<Bet[]> => {
    try {
        console.log(`[fetchMarketBets] Fetching bets. MarketId: ${marketId}. Participants provided: ${participants?.length}, TableID: ${predictionsTableId}`);
        
        // If required data is missing, we must fetch the market object first
        if (!participants || !predictionsTableId) {
            const market = await fetchSingleMarket(marketId);
            if (!market) {
                console.error('[fetchMarketBets] Failed to load market data for fetching bets');
                return [];
            }
            participants = market.participants;
            predictionsTableId = market.predictionsTableId;
        }

        if (!participants || participants.length === 0 || !predictionsTableId) {
            console.log('[fetchMarketBets] No participants or table ID found.');
            return [];
        }

        // 1. Get Prediction IDs for each participant from the Table
        // We need to fetch the dynamic fields.
        // client.getDynamicFieldObject is for getting the object OF the field.
        // But here the Table maps Address -> vector<ID>.
        // Since it's a Sui Table, we can query the dynamic field value.
        // However, `getDynamicFieldObject` requires the `name`.
        
        const predictionIds: string[] = [];

        // Parallelize fetching participant prediction lists
        await Promise.all(participants.map(async (participantAddr) => {
            try {
                const tableField = await client.getDynamicFieldObject({
                    parentId: predictionsTableId!,
                    name: {
                        type: 'address',
                        value: participantAddr
                    }
                });
                
                // The value of the field should be the vector<ID>
                const content = tableField.data?.content as any;
                // Field structure: { fields: { id: { id: ... }, name: ..., value: [ID, ID, ...] } }
                // Confirm structure of Table<address, vector<ID>>
                
                if (content && content.fields && content.fields.value) {
                    const ids = content.fields.value;
                    if (Array.isArray(ids)) {
                        ids.forEach((idVal: any) => {
                            // In Move, ID is typically struct { bytes: address } or just address string in JSON
                            // Usually just a string in JSON response for vector<ID>
                            if (typeof idVal === 'string') {
                                predictionIds.push(idVal);
                            } else if (idVal?.id) { // Handle ID struct
                                predictionIds.push(idVal.id);
                            }
                        });
                    }
                }
            } catch (err) {
                console.error(`[fetchMarketBets] Error fetching bets for participant ${participantAddr}:`, err);
            }
        }));

        console.log(`[fetchMarketBets] Found ${predictionIds.length} prediction objects.`);
        
        if (predictionIds.length === 0) return [];

        // 2. Fetch the Prediction objects
        // Chunk requests if too many? multiGetObjects limit is usually 50.
        const allBets: Bet[] = [];
        const chunkSize = 50;
        
        for (let i = 0; i < predictionIds.length; i += chunkSize) {
            const chunk = predictionIds.slice(i, i + chunkSize);
            const objects = await client.multiGetObjects({
                ids: chunk,
                options: {
                    showContent: true,
                    showPreviousTransaction: true, // Need this for timestamp lookup
                }
            });

            // We need timestamps. They are on the transaction blocks.
            // Collect digests to fetch timestamps
            const digestsToFetch = new Set<string>();
            const betObjectsMap = new Map<string, any>(); // Map digest -> object(s) or ID -> object

            objects.forEach(obj => {
                if (obj.data?.previousTransaction) {
                    digestsToFetch.add(obj.data.previousTransaction);
                }
            });
            
            // 3. Batch fetch transactions to get timestamps
            const txBlocks = await client.multiGetTransactionBlocks({
                digests: Array.from(digestsToFetch),
                options: {
                    showInput: false,
                    showEffects: false,
                    showEvents: false, // We just need header/timestamp
                }
            });
            
            // Create a map of Digest -> Timestamp
            const timestampMap = new Map<string, number>();
            txBlocks.forEach(tx => {
                if (tx.digest && tx.timestampMs) {
                    timestampMap.set(tx.digest, Number(tx.timestampMs));
                }
            });

            // 4. Construct Bet objects
            objects.forEach(obj => {
                const content = obj.data?.content as any;
                if (!content || content.type !== `${PACKAGE_ID}::market::Prediction`) return;
                
                const fields = content.fields;
                const prevTx = obj.data?.previousTransaction;
                const timestamp = prevTx ? (timestampMap.get(prevTx) || 0) : 0;

                allBets.push({
                    id: fields.id.id,
                    marketId: fields.market_id,
                    amount: Number(fields.amount),
                    option: fields.encrypted_option, // It's encrypted
                    timestamp: timestamp,
                    sender: fields.owner,
                    encryptedPayload: fields.encrypted_option
                });
            });
        }
        
        // Sort by timestamp descending
        allBets.sort((a, b) => b.timestamp - a.timestamp);
        
        console.log(`[fetchMarketBets] Parsed ${allBets.length} valid bets from state.`);
        return allBets;

    } catch (error) {
      console.error('Error fetching market bets:', error);
      return [];
    }
  };

  const fetchGlobalBets = async (limit: number = 20): Promise<Bet[]> => {
    try {
      const txs = await client.queryTransactionBlocks({
        filter: {
          MoveFunction: {
            package: PACKAGE_ID,
            module: 'market',
            function: 'place_prediction'
          }
        },
        options: {
          showInput: true,
          showEffects: true,
          showEvents: true, // Events might be cleaner but we stick to tx parsing for now
        },
        limit: limit,
        order: 'descending'
      });

      const bets: Bet[] = [];

      txs.data.forEach((tx) => {
          // Parse transaction similar to fetchMarketBets but extract market ID dynamically
          const transaction = tx.transaction?.data.transaction;
          if (transaction?.kind === 'ProgrammableTransaction') {
              transaction.transactions.forEach((t: any) => {
                  const moveCall = t.MoveCall;
                  if (moveCall && moveCall.module === 'market' && moveCall.function === 'place_prediction') {
                      if (tx.effects?.status.status !== 'success') return;

                      // Extract inputs
                      const inputs = tx.transaction?.data.sender ? 
                                    (tx.transaction?.data.transaction as any).inputs : [];
                      
                      const resolveInput = (index: number) => {
                        const arg = moveCall.arguments[index];
                        if (arg.Input !== undefined) return inputs[arg.Input]?.value;
                        return null;
                      };

                      // Market is arg 0
                      // But arg 0 is an object reference, not a direct value in inputs usually if it's shared?
                      // Wait, inputs array contains the OBJECT ID if it's an object input. 
                      // Let's rely on `resolveInput` which indexes into `inputs`. 
                      // If it's a shared object, `inputs[i].objectId`?
                      // Standard input format: { type: 'sharedObject', objectId: ... } or { type: 'pure', value: ... }
                      
                      // We need to robustly extract Market ID.
                      const marketArgIndex = moveCall.arguments[0]?.Input;
                      let marketId = 'Unknown';
                      
                      if (marketArgIndex !== undefined && inputs[marketArgIndex]) {
                          marketId = inputs[marketArgIndex].objectId || inputs[marketArgIndex].value || 'Unknown';
                      }

                      const encryptedOption = resolveInput(1);
                      const amount = resolveInput(2);

                      if (amount) {
                          bets.push({
                              id: tx.digest,
                              marketId: marketId, // We assume we found it
                              amount: Number(amount),
                              option: 'ENCRYPTED',
                              timestamp: Number(tx.timestampMs),
                              sender: tx.transaction?.data.sender || 'Unknown',
                              encryptedPayload: String(encryptedOption || '')
                          });
                      }
                  }
              });
          }
      });
      return bets;
    } catch (error) {
        console.error('Error fetching global bets:', error);
        return [];
    }
  };

  return {
    markets: markets || [],
    isLoading,
    refetchMarkets: refetch,
    fetchSingleMarket,
    fetchMarketBets,
    fetchGlobalBets,
  };
};
