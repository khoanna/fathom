import { useSignAndExecuteTransaction, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID, CLOCK_OBJECT_ID, ORACLE_MIN_BOND, ORACLE_CHALLENGE_WINDOW } from '@/constants/contract';
import { useContext } from 'react';
import { ToastContext } from '@/components/Toast/ToastProvider';

export interface OracleRequest {
  id: string;
  marketId: string;
  isSettled: boolean;
  proposedWinningOption: string | null;
  proposer: string | null;
  proposalTime: number;
  isDisputed: boolean;
  disputer: string | null;
  challengeEndTime: number;
  isReadyToSettle: boolean;
}

interface ProposeResultParams {
  oracleRequestId: string;
  winningOption: string;
  bondAmount?: number;
}

interface DisputeProposalParams {
  oracleRequestId: string;
  bondAmount?: number;
}

interface ResolveDisputeParams {
  oracleRequestId: string;
  rulingInFavorOfProposer: boolean;
}

export const useOracle = () => {
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const client = useSuiClient();
  const toastContext = useContext(ToastContext);
  
  if (!toastContext) {
    throw new Error('useOracle must be used within ToastProvider');
  }
  
  const { addToast } = toastContext;

  /**
   * Fetch oracle request details
   */
  const fetchOracleRequest = async (oracleRequestId: string): Promise<OracleRequest | null> => {
    try {
      const obj = await client.getObject({
        id: oracleRequestId,
        options: {
          showContent: true,
        },
      });

      const content = obj.data?.content as any;
      if (!content || content.type !== `${PACKAGE_ID}::oracle::OracleRequest`) return null;

      const fields = content.fields;
      const proposalTime = Number(fields.proposal_time || 0);
      const challengeEndTime = proposalTime > 0 ? proposalTime + ORACLE_CHALLENGE_WINDOW : 0;
      const now = Date.now();

      // Helper to extract Option<T> value - Sui can serialize as either {vec: [value]} or just the value
      const extractOption = (field: any): string | null => {
        if (!field) return null;
        // Handle {fields: {vec: [value]}} format
        if (field.fields?.vec?.[0] !== undefined) return field.fields.vec[0];
        // Handle {vec: [value]} format
        if (field.vec?.[0] !== undefined) return field.vec[0];
        // Handle direct value
        if (typeof field === 'string') return field;
        return null;
      };

      // Check if there's an active proposal (proposal_time > 0 means someone proposed)
      const hasProposal = proposalTime > 0;

      return {
        id: fields.id.id,
        marketId: fields.market_id,
        isSettled: fields.is_settled,
        proposedWinningOption: extractOption(fields.proposed_winning_option),
        proposer: extractOption(fields.proposer),
        proposalTime,
        isDisputed: fields.is_disputed,
        disputer: extractOption(fields.disputer),
        challengeEndTime,
        // Ready to settle: has proposal, not disputed, challenge period over
        isReadyToSettle: hasProposal && !fields.is_settled && !fields.is_disputed && now >= challengeEndTime,
      };
    } catch (error) {
      console.error('Error fetching oracle request:', error);
      return null;
    }
  };

  /**
   * Propose a result for an oracle request (anyone can call with bond)
   */
  const proposeResult = async (params: ProposeResultParams): Promise<boolean> => {
    try {
      const { oracleRequestId, winningOption, bondAmount = ORACLE_MIN_BOND } = params;

      const tx = new Transaction();

      // Split coin for bond
      const [bondCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(bondAmount)]);

      tx.moveCall({
        target: `${PACKAGE_ID}::oracle::propose_result`,
        arguments: [
          tx.object(oracleRequestId),
          tx.pure.string(winningOption),
          bondCoin,
          tx.object(CLOCK_OBJECT_ID),
        ],
      });

      return new Promise((resolve, reject) => {
        signAndExecute(
          { transaction: tx },
          {
            onSuccess: (result) => {
              console.log('Oracle proposal submitted:', result);
              addToast('Proposal submitted successfully! Your 1 SUI bond is staked.', 'success');
              resolve(true);
            },
            onError: (error) => {
              console.error('Failed to submit proposal:', error);
              addToast(`Failed to propose: ${error.message}`, 'error');
              reject(error);
            },
          }
        );
      });
    } catch (error) {
      console.error('Error proposing result:', error);
      addToast('Error proposing result', 'error');
      throw error;
    }
  };

  /**
   * Dispute an existing proposal (anyone can call with bond)
   */
  const disputeProposal = async (params: DisputeProposalParams): Promise<boolean> => {
    try {
      const { oracleRequestId, bondAmount = ORACLE_MIN_BOND } = params;

      const tx = new Transaction();

      // Split coin for dispute bond
      const [disputeCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(bondAmount)]);

      tx.moveCall({
        target: `${PACKAGE_ID}::oracle::dispute_proposal`,
        arguments: [
          tx.object(oracleRequestId),
          disputeCoin,
          tx.object(CLOCK_OBJECT_ID),
        ],
      });

      return new Promise((resolve, reject) => {
        signAndExecute(
          { transaction: tx },
          {
            onSuccess: (result) => {
              console.log('Dispute submitted:', result);
              addToast('Dispute submitted! Your 1 SUI bond is staked. Awaiting admin resolution.', 'success');
              resolve(true);
            },
            onError: (error) => {
              console.error('Failed to dispute:', error);
              addToast(`Failed to dispute: ${error.message}`, 'error');
              reject(error);
            },
          }
        );
      });
    } catch (error) {
      console.error('Error disputing proposal:', error);
      addToast('Error disputing proposal', 'error');
      throw error;
    }
  };

  /**
   * Get time remaining until challenge period ends
   */
  const getChallengeTimeRemaining = (challengeEndTime: number): string => {
    const now = Date.now();
    const remaining = challengeEndTime - now;
    
    if (remaining <= 0) return 'Ready';
    
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  /**
   * Check if challenge period has ended
   */
  const isChallengeComplete = (challengeEndTime: number): boolean => {
    return Date.now() >= challengeEndTime;
  };

  /**
   * Resolve a dispute (Admin only)
   */
  const resolveDispute = async (params: ResolveDisputeParams): Promise<boolean> => {
    try {
      const { oracleRequestId, rulingInFavorOfProposer } = params;
      
      const tx = new Transaction();
      
      const { ORACLE_ADMIN_CAP_ID } = await import('@/constants/contract');

      tx.moveCall({
         target: `${PACKAGE_ID}::oracle::resolve_dispute`,
         arguments: [
            tx.object(ORACLE_ADMIN_CAP_ID),
            tx.object(oracleRequestId),
            tx.pure.bool(rulingInFavorOfProposer)
         ]
      });

      return new Promise((resolve, reject) => {
        signAndExecute(
          { transaction: tx },
          {
            onSuccess: (result) => {
              console.log('Dispute resolved:', result);
              addToast(`Dispute resolved in favor of ${rulingInFavorOfProposer ? 'PROPOSER' : 'DISPUTER'}`, 'success');
              resolve(true);
            },
            onError: (error) => {
               console.error('Failed to resolve dispute:', error);
               addToast(`Failed to resolve: ${error.message}`, 'error');
               reject(error);
            }
          }
        );
      });

    } catch (error) {
        console.error('Error resolving dispute:', error);
        addToast('Error resolving dispute', 'error');
        throw error;
    }
  };

  return {
    // Queries
    fetchOracleRequest,
    getChallengeTimeRemaining,
    isChallengeComplete,
    // Mutations
    proposeResult,
    disputeProposal,
    resolveDispute,
    // Constants
    MIN_BOND: ORACLE_MIN_BOND,
    CHALLENGE_WINDOW: ORACLE_CHALLENGE_WINDOW,
  };
};
