'use client';

import React, { useState, useEffect } from 'react';
import useSeal from '@/hooks/useSeal';
import { useSignAndExecuteTransaction, useSuiClient, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { PACKAGE_ID } from '@/constants/contract';

const Icons = {
  Lock: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"/></svg>,
  Check: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" strokeWidth="2"/></svg>,
};

interface BetConsoleProps {
  marketId?: string;
  options?: string[];
  deadline?: number;
  onBetPlaced?: () => void;
}

export const BetConsole: React.FC<BetConsoleProps> = ({ marketId, options = ['YES', 'NO'], deadline, onBetPlaced }) => {
  const [betSide, setBetSide] = useState<string>(options[0]);
  const [betAmount, setBetAmount] = useState('');
  const [betStatus, setBetStatus] = useState<'IDLE' | 'ENCRYPTING' | 'SUBMITTING' | 'CONFIRMED' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [blobId, setBlobId] = useState('');
  const [balance, setBalance] = useState<number>(0);
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  
  const { encrypt } = useSeal();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const client = useSuiClient();
  const currentAccount = useCurrentAccount();

  const isExpired = deadline ? Date.now() > deadline : false;

  // Fetch user's SUI balance
  const fetchBalance = async () => {
    if (!currentAccount?.address) {
      setIsLoadingBalance(false);
      return;
    }

    try {
      const balanceData = await client.getBalance({
        owner: currentAccount.address,
        coinType: '0x2::sui::SUI',
      });
      
      // Convert from MIST to SUI
      const balanceInSui = Number(balanceData.totalBalance) / 1_000_000_000;
      setBalance(balanceInSui);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance(0);
    } finally {
      setIsLoadingBalance(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, [currentAccount, client]);

  // Handle amount input with validation
  const handleAmountChange = (value: string) => {
    if (isExpired) return;

    // Remove any non-numeric characters except decimal point
    let sanitized = value.replace(/[^0-9.]/g, '');
    
    // Ensure only one decimal point
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      sanitized = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit to 9 decimal places (SUI precision)
    if (parts[1] && parts[1].length > 9) {
      sanitized = parts[0] + '.' + parts[1].substring(0, 9);
    }
    
    const numValue = parseFloat(sanitized);
    
    // If value exceeds balance, cap it to balance
    if (!isNaN(numValue) && numValue > balance) {
      setBetAmount(balance.toString());
    } else if (sanitized === '' || numValue >= 0) {
      // Only set if empty string or non-negative
      setBetAmount(sanitized);
    }
  };

  const handleCommit = async () => {
    if (isExpired) return;
    
    if (!betAmount || !marketId || !currentAccount) {
      setErrorMessage('Missing required data');
      setBetStatus('ERROR');
      return;
    }

    try {
      // Step 1: Encrypt the prediction option
      setBetStatus('ENCRYPTING');
      setErrorMessage('');
      
      const optionBytes = new TextEncoder().encode(betSide);
      const encryptedBytes = await encrypt(optionBytes);
      
      // Convert encrypted bytes to base64 string for storage
      const encryptedString = Buffer.from(encryptedBytes).toString('base64');
      
      // Step 2: Submit to blockchain
      setBetStatus('SUBMITTING');
      
      const tx = new Transaction();
      
      // Convert SUI amount to MIST (1 SUI = 1,000,000,000 MIST)
      const amountInMist = Math.floor(parseFloat(betAmount) * 1_000_000_000);
      
      // Call place_prediction - it will handle splitting the coin internally
      tx.moveCall({
        target: `${PACKAGE_ID}::market::place_prediction`,
        arguments: [
          tx.object(marketId),
          tx.pure.string(encryptedString),
          tx.pure.u64(amountInMist),
          tx.gas, // Pass the gas coin directly, function will split it
          tx.object('0x6'), // Clock object
        ],
      });

      // Execute transaction
      await new Promise((resolve, reject) => {
        signAndExecute(
          {
            transaction: tx,
          },
          {
            onSuccess: (result) => {
              console.log('Prediction placed successfully:', result);
              setBetStatus('CONFIRMED');
              setBlobId(result.digest.slice(0, 10) + '...' + result.digest.slice(-6));
              
              // Refetch balance to show updated amount
              fetchBalance();
              
              // Reset after 5 seconds
              setTimeout(() => {
                setBetStatus('IDLE');
                setBetAmount('');
                setBlobId('');
              }, 5000);
              
              resolve(result);
              if (onBetPlaced) onBetPlaced();
            },
            onError: (error) => {
              console.error('Failed to place prediction:', error);
              setErrorMessage(error.message || 'Transaction failed');
              setBetStatus('ERROR');
              
              setTimeout(() => {
                setBetStatus('IDLE');
                setErrorMessage('');
              }, 3000);
              
              reject(error);
            },
          }
        );
      });
      
    } catch (error: any) {
      console.error('Error placing prediction:', error);
      setErrorMessage(error.message || 'Encryption failed');
      setBetStatus('ERROR');
      
      setTimeout(() => {
        setBetStatus('IDLE');
        setErrorMessage('');
      }, 3000);
    }
  };

  return (
    <div className="sticky top-28 glass-panel border border-[#4CA2FF]/20 shadow-[0_0_50px_rgba(76,162,255,0.1)] p-0 overflow-hidden flex flex-col">
      {/* Status Bar */}
      <div className={`border-b border-white/10 p-3 flex justify-between items-center ${isExpired ? 'bg-red-900/20' : 'bg-[#0F1016]'}`}>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isExpired ? 'bg-red-500' : 'bg-[#CCFF00] animate-pulse'}`}></div>
          <span className={`font-mono text-xs font-bold tracking-widest ${isExpired ? 'text-red-500' : 'text-[#CCFF00]'}`}>
            {isExpired ? 'CLOSED' : 'ACTIVE'}
          </span>
        </div>
        <div className="font-mono text-[10px] text-gray-500">SECURE_CHANNEL_ESTABLISHED</div>
      </div>

      <div className="p-6 space-y-8">
        {/* Outcome Selector (Dynamic Options) */}
        <div className="space-y-3">
          <label className="font-mono text-xs text-gray-400 uppercase tracking-wider">Select Outcome</label>
          <div className={`grid gap-2 bg-black/40 p-1 rounded-lg border border-white/10 ${isExpired ? 'opacity-50 pointer-events-none' : ''}`} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
            {options.map((option) => (
              <button 
                key={option}
                onClick={() => setBetSide(option)}
                className={`py-3 font-mono font-bold text-sm transition-all rounded ${
                  betSide === option 
                    ? 'bg-[#CCFF00] text-black shadow-[0_0_15px_rgba(204,255,0,0.4)]' 
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-3">
          <label className="font-mono text-xs text-gray-400 uppercase tracking-wider">Commit Amount (SUI)</label>
          <div className={`relative ${isExpired ? 'opacity-50' : ''}`}>
            <input 
              type="text" 
              value={betAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0.00"
              min="0"
              max={balance}
              className="w-full bg-black/40 border border-white/20 p-4 font-mono text-2xl text-white outline-none focus:border-[#4CA2FF] transition-colors disabled:cursor-not-allowed"
              disabled={betStatus === 'ENCRYPTING' || betStatus === 'SUBMITTING' || isExpired}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-gray-500">
              BALANCE: {isLoadingBalance ? '...' : Math.floor(balance * 100) / 100}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="border border-white/5 bg-white/5 p-4 rounded font-mono text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">PROTOCOL FEE</span>
            <span className="text-white">0.1%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">EST. GAS</span>
            <span className="text-white">0.002 SUI</span>
          </div>
        </div>

        {/* The COMMIT Button (Masterpiece) */}
        <button 
          onClick={handleCommit}
          disabled={betStatus !== 'IDLE' || !betAmount || isExpired}
          className={`w-full relative h-16 bg-[#0F1016] border overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed ${isExpired ? 'border-gray-700' : 'border-[#4CA2FF]'}`}
        >
          {/* Idle State */}
          {betStatus === 'IDLE' && !isExpired && (
            <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:bg-[#4CA2FF] group-hover:text-black transition-colors duration-300">
              <Icons.Lock />
              <span className="font-mono font-bold tracking-widest">ENCRYPT & SEAL POSITION</span>
            </div>
          )}

          {/* Expired State */}
          {isExpired && (
             <div className="absolute inset-0 flex items-center justify-center gap-3 bg-gray-900">
               <span className="font-mono font-bold tracking-widest text-gray-500">MARKET CLOSED</span>
             </div>
          )}

          {/* Encrypting Animation */}
          {betStatus === 'ENCRYPTING' && (
            <div className="absolute inset-0 bg-[#4CA2FF] flex items-center justify-center">
              <div className="absolute left-0 top-0 h-full bg-white/20 w-full animate-[scan-horizontal_1s_ease-in-out_infinite]"></div>
              <span className="font-mono font-bold text-black z-10">ENCRYPTING WITH SEAL...</span>
            </div>
          )}

          {/* Submitting */}
          {betStatus === 'SUBMITTING' && (
            <div className="absolute inset-0 bg-black flex items-center justify-center border-t-2 border-[#CCFF00]">
              <span className="font-mono text-[#CCFF00] animate-pulse">BROADCASTING TO CHAIN...</span>
            </div>
          )}

          {/* Confirmed */}
          {betStatus === 'CONFIRMED' && (
            <div className="absolute inset-0 bg-[#CCFF00] flex items-center justify-center gap-2">
              <div className="text-black"><Icons.Check /></div>
              <span className="font-mono font-bold text-black">POSITION SEALED</span>
            </div>
          )}
          
          {/* Error */}
          {betStatus === 'ERROR' && (
            <div className="absolute inset-0 bg-red-500 flex items-center justify-center">
              <span className="font-mono font-bold text-white">FAILED: {errorMessage}</span>
            </div>
          )}
          
          {/* Striped Background Pattern */}
          {betStatus === 'IDLE' && <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#4CA2FF_10px,#4CA2FF_20px)] pointer-events-none"></div>}
        </button>

        {/* Transaction Hash */}
        {betStatus === 'CONFIRMED' && blobId && (
          <div className="text-center animate-in fade-in slide-in-from-top-2">
            <div className="font-mono text-[10px] text-gray-500 mb-1">TRANSACTION HASH</div>
            <div className="font-mono text-xs text-[#4CA2FF] break-all bg-[#4CA2FF]/10 p-2 border border-[#4CA2FF]/20 rounded">
              {blobId}
            </div>
            <p className="text-[10px] text-gray-500 mt-2 font-mono">Your prediction is encrypted and sealed on-chain</p>
          </div>
        )}
      </div>
    </div>
  );
};
