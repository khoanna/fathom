import { useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID, ADMIN_CAP_ID } from '@/constants/contract';
import { useContext } from 'react';
import { ToastContext } from '@/components/Toast/ToastProvider';
import useSeal from './useSeal';

interface CreateMarketParams {
  question: string;
  options: string[];
  tags: string[];
  description: string;
  deadline: number; // timestamp in milliseconds
}

interface SettleMarketParams {
  marketId: string;
  winningOption: string;
  winVault: number;
  loseVault: number;
}

interface Prediction {
  id: string;
  owner: string;
  amount: string;
  encrypted_option: string;
}

export const useAdmin = () => {
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const client = useSuiClient();
  const toastContext = useContext(ToastContext);
  const { decrypt } = useSeal();
  
  if (!toastContext) {
    throw new Error('useAdmin must be used within ToastProvider');
  }
  
  const { addToast } = toastContext;

  const createMarket = async (params: CreateMarketParams) => {
    try {
      const { question, options, tags, description, deadline } = params;

      const tx = new Transaction();

      // Call create_market function
      tx.moveCall({
        target: `${PACKAGE_ID}::market::create_market`,
        arguments: [
          tx.pure.string(question),
          tx.pure.vector('string', options),
          tx.pure.vector('string', tags),
          tx.pure.string(description),
          tx.pure.u64(deadline),
          tx.object(ADMIN_CAP_ID),
        ],
      });

      return new Promise((resolve, reject) => {
        signAndExecute(
          {
            transaction: tx,
          },
          {
            onSuccess: (result) => {
              console.log('Market created successfully:', result);
              addToast('Market created successfully!', 'success');
              resolve(result);
            },
            onError: (error) => {
              console.error('Failed to create market:', error);
              addToast(`Failed to create market: ${error.message}`, 'error');
              reject(error);
            },
          }
        );
      });
    } catch (error) {
      console.error('Error creating market:', error);
      addToast('Error creating market', 'error');
      throw error;
    }
  };

  const settleMarket = async (params: SettleMarketParams) => {
    try {
      const { marketId, winningOption, winVault, loseVault } = params;

      const tx = new Transaction();

      // Call settle_market function (no clock needed - early settlement allowed)
      tx.moveCall({
        target: `${PACKAGE_ID}::market::settle_market`,
        arguments: [
          tx.object(marketId),
          tx.pure.string(winningOption),
          tx.pure.u64(winVault),
          tx.pure.u64(loseVault),
          tx.object(ADMIN_CAP_ID),
        ],
      });

      return new Promise((resolve, reject) => {
        signAndExecute(
          {
            transaction: tx,
          },
          {
            onSuccess: (result) => {
              console.log('Market settled successfully:', result);
              addToast('Market settled successfully!', 'success');
              resolve(result);
            },
            onError: (error) => {
              console.error('Failed to settle market:', error);
              addToast(`Failed to settle market: ${error.message}`, 'error');
              reject(error);
            },
          }
        );
      });
    } catch (error) {
      console.error('Error settling market:', error);
      addToast('Error settling market', 'error');
      throw error;
    }
  };

  const fetchMarkets = async () => {
    try {
      // Query all PredictionMarket objects
      const markets = await client.getOwnedObjects({
        owner: PACKAGE_ID,
        filter: {
          StructType: `${PACKAGE_ID}::market::PredictionMarket`,
        },
        options: {
          showContent: true,
          showType: true,
        },
      });

      return markets.data;
    } catch (error) {
      console.error('Error fetching markets:', error);
      return [];
    }
  };

  const fetchMarketPredictions = async (marketId: string): Promise<Prediction[]> => {
    try {
      // Predictions are now shared objects, we need to query them directly
      // and filter by market_id
      const allPredictions: Prediction[] = [];

      // Query all shared Prediction objects
      // Note: This is not efficient for production - you'd want an indexer
      // We need to query all owned objects and filter by type
      // Since predictions are shared, we can't use getOwnedObjects
      // Instead, we'll use multiGetObjects if we have the IDs, or query events
      
      // For now, we'll get predictions from the market's table IDs
      const marketObj = await client.getObject({
        id: marketId,
        options: {
          showContent: true,
        },
      });

      if (marketObj.data?.content?.dataType !== 'moveObject') {
        throw new Error('Invalid market object');
      }

      const marketFields = marketObj.data.content.fields as any;
      const predictionsTableId = marketFields.predictions?.fields?.id?.id;
      
      if (!predictionsTableId) {
        return [];
      }

      // Query all dynamic fields of the predictions table to get prediction IDs
      let hasNextPage = true;
      let cursor: string | null | undefined = null;
      const predictionIds: string[] = [];

      while (hasNextPage) {
        const dynamicFields = await client.getDynamicFields({
          parentId: predictionsTableId,
          cursor,
        });

        for (const field of dynamicFields.data) {
          // Each field value is a vector of prediction IDs
          const fieldData = await client.getDynamicFieldObject({
            parentId: predictionsTableId,
            name: field.name,
          });

          if (fieldData.data?.content?.dataType === 'moveObject') {
            const fieldContent = fieldData.data.content.fields as any;
            const ids = fieldContent.value || [];
            predictionIds.push(...ids);
          }
        }

        hasNextPage = dynamicFields.hasNextPage;
        cursor = dynamicFields.nextCursor;
      }

      // Now fetch all prediction objects
      if (predictionIds.length === 0) {
        return [];
      }

      const predictionObjects = await client.multiGetObjects({
        ids: predictionIds,
        options: {
          showContent: true,
        },
      });

      for (const obj of predictionObjects) {
        if (obj.data?.content?.dataType === 'moveObject') {
          const fields = obj.data.content.fields as any;
          
          allPredictions.push({
            id: fields.id?.id || obj.data.objectId,
            owner: fields.owner || '',
            amount: fields.amount || '0',
            encrypted_option: fields.encrypted_option || '',
          });
        }
      }

      return allPredictions;
    } catch (error) {
      console.error('Error fetching market predictions:', error);
      return [];
    }
  };

  /**
   * Decrypt a single prediction using admin rights
   */
  const decryptPrediction = async (
    encryptedOption: string,
    marketId: string,
    predictionId: string
  ): Promise<string> => {
    try {
      // Convert base64 to Uint8Array
      const binaryString = atob(encryptedOption);
      const encryptedBytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        encryptedBytes[i] = binaryString.charCodeAt(i);
      }
      
      // Use Seal decrypt with admin rights (seal_approve validates admin)
      const decryptedBytes = await decrypt(encryptedBytes, marketId, predictionId);
      return new TextDecoder().decode(decryptedBytes);
    } catch (error) {
      console.error('Error decrypting prediction:', error);
      throw error;
    }
  };

  /**
   * Calculate win and lose vaults based on decrypted predictions
   */
  const calculateVaults = (
    predictions: Prediction[],
    decryptedOptions: Map<string, string>,
    winningOption: string
  ): { winVault: number; loseVault: number } => {
    let winVault = 0;
    let loseVault = 0;
    
    predictions.forEach((pred) => {
      const decrypted = decryptedOptions.get(pred.id);
      const amount = Number(pred.amount);
      
      if (decrypted === winningOption) {
        winVault += amount;
      } else {
        loseVault += amount;
      }
    });
    
    return { winVault, loseVault };
  };

  /**
   * Settle market early by decrypting all predictions and calculating vaults
   */
  const settleMarketEarly = async (
    marketId: string,
    winningOption: string,
    onProgress?: (current: number, total: number, status: string) => void
  ) => {
    try {
      // 1. Fetch all predictions
      onProgress?.(0, 0, 'Fetching predictions...');
      const predictions = await fetchMarketPredictions(marketId);
      
      if (predictions.length === 0) {
        addToast('No predictions found for this market', 'error');
        throw new Error('No predictions found');
      }

      // 2. Decrypt all predictions
      const decryptedOptions = new Map<string, string>();
      for (let i = 0; i < predictions.length; i++) {
        const pred = predictions[i];
        onProgress?.(i + 1, predictions.length, `Decrypting prediction ${i + 1}/${predictions.length}...`);
        
        try {
          const decrypted = await decryptPrediction(
            pred.encrypted_option,
            marketId,
            pred.id
          );
          decryptedOptions.set(pred.id, decrypted);
        } catch (error) {
          console.error(`Failed to decrypt prediction ${pred.id}:`, error);
          addToast(`Failed to decrypt prediction ${i + 1}`, 'error');
          throw error;
        }
      }
      
      // 3. Calculate vaults
      onProgress?.(predictions.length, predictions.length, 'Calculating vaults...');
      const { winVault, loseVault } = calculateVaults(
        predictions,
        decryptedOptions,
        winningOption
      );
      
      console.log('Vault calculation:', { winVault, loseVault });
      
      // 4. Settle market
      onProgress?.(predictions.length, predictions.length, 'Settling market...');
      await settleMarket({
        marketId,
        winningOption,
        winVault,
        loseVault,
      });
      
      return { winVault, loseVault, totalPredictions: predictions.length };
    } catch (error) {
      console.error('Error settling market early:', error);
      throw error;
    }
  };

  return {
    createMarket,
    settleMarket,
    fetchMarkets,
    fetchMarketPredictions,
    decryptPrediction,
    calculateVaults,
    settleMarketEarly,
  };
};
