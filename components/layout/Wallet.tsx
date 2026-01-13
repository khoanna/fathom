"use client";

import { useState, useRef, useEffect } from "react";
import { Link, ArrowLeftRight, Copy, Database, Download, ExternalLink, LogOut, User, Wallet, Briefcase, History, Power } from "lucide-react";
import {
  useCurrentAccount,
  useDisconnectWallet,
  useConnectWallet,
  useWallets,
  useSuiClientQuery,
  useAccounts,
  useSwitchAccount,
} from "@mysten/dapp-kit";
import { truncateAddress, copyToClipboard } from "@/libs/utils";
import { formatSUI } from "@/libs/sui";
import { useToast } from "@/hooks/useToast";

export function WalletButton() {
  const account = useCurrentAccount();
  const accounts = useAccounts();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: connect } = useConnectWallet();
  const { mutate: switchAccount } = useSwitchAccount();
  const wallets = useWallets();
  const { addToast } = useToast();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tps, setTps] = useState(5420);
  const menuRef = useRef<HTMLDivElement>(null);

  // Get SUI balance
  const { data: balance, refetch: refetchBalance } = useSuiClientQuery(
    "getBalance",
    {
      owner: account?.address || "",
    },
    {
      enabled: !!account,
      refetchInterval: 5000, // Refetch every 5 seconds
    }
  );

  // TPS animation
  useEffect(() => {
    const interval = setInterval(() => setTps(prev => prev + Math.floor(Math.random() * 20) - 10), 1000);
    return () => clearInterval(interval);
  }, []);

  // Close account menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleConnect = (walletName: string) => {
    connect(
      { wallet: wallets.find((w) => w.name === walletName)! },
      {
        onSuccess: () => {
          setShowWalletModal(false);
          addToast("Wallet connected successfully!", "success");
        },
        onError: (error) => {
          addToast(`Failed to connect: ${error.message}`, "error");
        },
      }
    );
  };

  const handleDisconnect = () => {
    disconnect();
    setIsOpen(false);
    addToast("Wallet disconnected", "info");
  };

  const handleCopyAddress = async () => {
    if (account) {
      const success = await copyToClipboard(account.address);
      if (success) {
        setCopied(true);
        addToast("Address copied to clipboard", "success");
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleSwitchAccount = (targetAccount: typeof accounts[0]) => {
    switchAccount({ account: targetAccount }, {
      onSuccess: () => {
        addToast("Switched account successfully", "success");
        setShowAccountSwitcher(false);
        setIsOpen(false);
      },
      onError: (error) => {
        addToast(`Failed to switch account: ${error.message}`, "error");
      }
    });
  };

  const suiBalance = balance ? formatSUI(BigInt(balance.totalBalance)) : "0.0000";
  const shortAddress = account ? truncateAddress(account.address, 3) : "";

  // Connect Button (Not Connected State)
  if (!account) {
    return (
      <>
        <button
          onClick={() => setShowWalletModal(true)}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          className="relative group outline-none"
        >
          {/* Border Gradient Wrapper with Cut Corners */}
          <div 
            className="absolute -inset-[1px] bg-gradient-to-r from-[#4CA2FF] to-transparent opacity-50 group-hover:opacity-100 transition-opacity"
            style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}
          ></div>
          
          {/* Main Button Body */}
          <div 
            className="relative bg-[#0F1016] px-6 py-2 flex items-center gap-3 overflow-hidden"
            style={{ clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' }}
          >
            {/* Scanline Background Effect */}
            <div className="absolute inset-0 bg-[#4CA2FF]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            
            <Link className="w-4 h-4 text-[#4CA2FF] animate-pulse relative z-10" />
            <span className="font-mono text-xs font-bold text-[#4CA2FF] tracking-wider relative z-10">
              {hovering ? '[ CONNECT_UPLINK ]' : '[ INITIALIZE_UPLINK ]'}
            </span>
          </div>
        </button>

        {/* Wallet Selection Modal */}
        {showWalletModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowWalletModal(false)}
            ></div>

            {/* Modal */}
            <div className="relative w-full max-w-md bg-[#05050A]/95 backdrop-blur-xl border border-white/10 shadow-[0_0_30px_-10px_rgba(76,162,255,0.3)] ring-1 ring-white/5 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Grid Texture */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

              {/* Header */}
              <div className="relative border-b border-white/10 p-4 bg-white/5">
                <h3 className="font-mono text-sm text-[#4CA2FF] font-bold tracking-widest">SELECT WALLET PROVIDER</h3>
              </div>

              {/* Wallet List */}
              <div className="p-4 space-y-2 relative z-10">
                {wallets.map((wallet) => (
                  <button
                    key={wallet.name}
                    onClick={() => handleConnect(wallet.name)}
                    className="w-full flex items-center gap-4 p-4 bg-black/40 border border-white/10 hover:border-[#4CA2FF]/50 hover:bg-white/5 transition-all group"
                  >
                    {wallet.icon && (
                      <img
                        src={wallet.icon}
                        alt={wallet.name}
                        className="w-10 h-10 rounded-lg"
                      />
                    )}
                    <span className="font-mono text-sm text-white group-hover:text-[#4CA2FF] transition-colors flex-1 text-left">
                      {wallet.name}
                    </span>
                    <Link className="w-4 h-4 text-gray-500 group-hover:text-[#4CA2FF]" />
                  </button>
                ))}

                {wallets.length === 0 && (
                  <div className="text-center py-8">
                    <Wallet className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="font-mono text-sm text-gray-400">
                      No wallets detected. Please install a Sui wallet extension.
                    </p>
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="relative p-4 border-t border-white/10">
                <button
                  onClick={() => setShowWalletModal(false)}
                  className="w-full px-4 py-2 font-mono text-xs text-gray-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
                >
                  [ CANCEL ]
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Connected State
  return (
    <div className="relative z-50" ref={menuRef}>
      {/* Account Switcher Modal */}
      {showAccountSwitcher && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowAccountSwitcher(false)}
          ></div>

          {/* Modal */}
          <div className="relative w-full max-w-md bg-[#05050A]/95 backdrop-blur-xl border border-white/10 shadow-[0_0_30px_-10px_rgba(76,162,255,0.3)] ring-1 ring-white/5 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Grid Texture */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

            {/* Header */}
            <div className="relative border-b border-white/10 p-4 bg-white/5">
              <h3 className="font-mono text-sm text-[#4CA2FF] font-bold tracking-widest">SELECT ACCOUNT</h3>
              <p className="font-mono text-[10px] text-gray-400 mt-1">{accounts.length} ACCOUNTS AVAILABLE</p>
            </div>

            {/* Account List */}
            <div className="p-4 space-y-2 relative z-10 max-h-[400px] overflow-y-auto">
              {accounts.map((acc, index) => {
                const isCurrentAccount = acc.address === account?.address;
                return (
                  <button
                    key={acc.address}
                    onClick={() => !isCurrentAccount && handleSwitchAccount(acc)}
                    disabled={isCurrentAccount}
                    className={`w-full flex items-center gap-4 p-4 border transition-all group ${
                      isCurrentAccount
                        ? "bg-[#4CA2FF]/10 border-[#4CA2FF]/50 cursor-default"
                        : "bg-black/40 border-white/10 hover:border-[#4CA2FF]/50 hover:bg-white/5"
                    }`}
                  >
                    <div className="w-12 h-12 border border-white/10 p-1 bg-black/50 shrink-0">
                      <img 
                        src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${acc.address}`} 
                        alt="avatar" 
                        className="w-full h-full" 
                      />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-bold text-white group-hover:text-[#4CA2FF] transition-colors">
                          Account {index + 1}
                        </span>
                        {isCurrentAccount && (
                          <span className="text-[9px] font-mono bg-[#CCFF00]/20 text-[#CCFF00] px-2 py-0.5 border border-[#CCFF00]/30">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[10px] text-gray-400">
                        {truncateAddress(acc.address, 8)}
                      </p>
                    </div>
                    {!isCurrentAccount && (
                      <ArrowLeftRight className="w-4 h-4 text-gray-500 group-hover:text-[#4CA2FF] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Close Button */}
            <div className="relative p-4 border-t border-white/10">
              <button
                onClick={() => setShowAccountSwitcher(false)}
                className="w-full px-4 py-2 font-mono text-xs text-gray-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
              >
                [ CANCEL ]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Agent Badge (Trigger) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-0 bg-[#0F1016] border border-white/10 rounded-full pl-4 pr-1 py-1 hover:border-[#4CA2FF]/50 transition-colors group"
      >
        <span className="font-mono text-xs font-bold text-[#4CA2FF] mr-3">{suiBalance} SUI</span>
        <div className="flex items-center gap-2 bg-black/50 rounded-full pl-3 pr-1 py-1 border border-white/5">
          <span className="font-mono text-[10px] text-gray-400">{shortAddress}</span>
          <div className="relative w-6 h-6 rounded-full overflow-hidden border border-[#4CA2FF]/30">
            <img 
              src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${account.address}`} 
              alt="avatar" 
              className="w-full h-full object-cover" 
            />
            <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-[#CCFF00] rounded-full shadow-[0_0_5px_#CCFF00]"></div>
          </div>
        </div>
      </button>

      {/* Dropdown Menu (Command Module) */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-4 w-80 origin-top-right animate-in fade-in zoom-in-95 duration-200 perspective-1000">
          <div className="bg-[#05050A]/95 backdrop-blur-xl border border-white/10 shadow-[0_0_30px_-10px_rgba(76,162,255,0.3)] ring-1 ring-white/5 overflow-hidden">
            {/* Grid Texture */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

            {/* Header */}
            <div className="relative border-b border-white/10 p-2 bg-white/5 flex justify-between items-center">
              <span className="font-mono text-[10px] text-[#4CA2FF] font-bold tracking-widest pl-2">IDENTITY VERIFIED</span>
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-white/20"></div>
                <div className="w-1 h-1 bg-white/20"></div>
                <div className="w-1 h-1 bg-white/20"></div>
              </div>
            </div>

            {/* Section 1: Wallet Card */}
            <div className="p-4 flex items-center gap-4 relative z-10">
              <div className="w-16 h-16 border border-white/10 p-1 bg-black/50">
                <img 
                  src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${account.address}`} 
                  alt="avatar" 
                  className="w-full h-full" 
                />
              </div>
              <div className="flex-1">
                <div className="font-mono text-white font-bold text-sm mb-1">Agent {truncateAddress(account.address, 5)}</div>
                <button 
                  onClick={handleCopyAddress}
                  className="text-[10px] font-mono text-gray-500 hover:text-[#CCFF00] flex items-center gap-1 group/copy transition-colors"
                >
                  <span>{'>'} {copied ? 'copied!' : 'copy_address'}</span>
                  {!copied && <span className="animate-blink">_</span>}
                </button>
              </div>
            </div>

            {/* Section 2: Network Status */}
            <div className="px-4 pb-4 relative z-10">
              <div className="bg-black/40 border border-white/5 p-2 flex justify-between items-center text-[10px] font-mono text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#4CA2FF] rounded-full animate-pulse"></span>
                  SUI TESTNET
                </div>
                <div>TPS: {tps.toLocaleString()}</div>
              </div>
            </div>

            {/* Section 3: Action Links */}
            <div className="border-t border-white/10 p-2 space-y-1 relative z-10">
              <a 
                href="/portfolio"
                onClick={() => setIsOpen(false)}
                className="w-full text-left px-3 py-2 font-mono text-xs text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors group/item"
              >
                <Briefcase className="w-4 h-4 text-gray-500 group-hover/item:text-[#4CA2FF]" />
                <span>[ PORTFOLIO ]</span>
              </a>
              <a 
                href={`https://suiscan.xyz/testnet/account/${account.address}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="w-full text-left px-3 py-2 font-mono text-xs text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors group/item"
              >
                <ExternalLink className="w-4 h-4 text-gray-500 group-hover/item:text-[#4CA2FF]" />
                <span>[ EXPLORER ]</span>
              </a>
              {accounts.length > 1 && (
                <button 
                  onClick={() => {
                    setIsOpen(false);
                    setShowAccountSwitcher(true);
                  }}
                  className="w-full text-left px-3 py-2 font-mono text-xs text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-3 transition-colors group/item"
                >
                  <ArrowLeftRight className="w-4 h-4 text-gray-500 group-hover/item:text-[#4CA2FF]" />
                  <span>[ SWITCH ACCOUNT ({accounts.length}) ]</span>
                </button>
              )}
              <div className="h-[1px] bg-white/5 my-1"></div>
              <button 
                onClick={handleDisconnect}
                className="w-full text-left px-3 py-2 font-mono text-xs text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 flex items-center gap-3 transition-all group/item"
              >
                <Power className="w-4 h-4" />
                <span>TERMINATE_SESSION</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WalletButton;