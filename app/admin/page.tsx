"use client";

import React, { useState } from 'react';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { ConnectButton } from '@mysten/dapp-kit';
import AdminSidebar from '@/components/admin/AdminSidebar';
import CreateMarketForm from '@/components/admin/CreateMarketForm';
import MarketManagement from '@/components/admin/MarketManagement';
import DisputeManagement from '@/components/admin/DisputeManagement';
import { ADMIN_ADDRESS } from '@/constants/contract';

const AdminDashboard = () => {
  const [view, setView] = useState<'genesis' | 'judgment' | 'disputes' | 'logs'>('genesis');
  const currentAccount = useCurrentAccount();
  

  const isAdmin = currentAccount?.address === ADMIN_ADDRESS;

  // Authentication Gate - Show connect wallet or access denied
  if (!currentAccount) {
    return (
      <div className="min-h-screen bg-[#05050A] text-white flex items-center justify-center font-mono">
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@300;500;700&display=swap');
        .font-sans { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        .hazard-stripe {
            background: repeating-linear-gradient(
                45deg,
                #000,
                #000 10px,
                #FF6B00 10px,
                #FF6B00 20px
            );
        }
        `}</style>
        
        <div className="max-w-md w-full mx-4">
          <div className="border-2 border-[#FF6B00] bg-[#0F1016] p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 hazard-stripe opacity-50"></div>
            
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-[#FF6B00] flex items-center justify-center font-bold text-black text-2xl mx-auto">
                O
              </div>
              
              <div>
                <h1 className="text-2xl font-bold text-[#FF6B00] mb-2 tracking-widest">OVERSEER ACCESS</h1>
                <p className="text-xs text-gray-500">AUTHENTICATION REQUIRED</p>
              </div>
              
              <div className="border border-white/10 bg-black/30 p-4 text-xs text-gray-400">
                <p className="mb-2">[ SECURITY_PROTOCOL ]</p>
                <p>Connect your wallet to verify administrative privileges.</p>
              </div>
              
              <div className="flex justify-center">
                <ConnectButton className="!bg-[#FF6B00] !text-black hover:!bg-white !font-mono !font-bold !px-8 !py-3 !text-sm transition-colors" />
              </div>
              
              <p className="text-[10px] text-gray-600 mt-4">
                ROOT_ACCESS_LEVEL: ADMIN_ONLY
              </p>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-1 hazard-stripe opacity-50"></div>
          </div>
        </div>
      </div>
    );
  }

  // Access Denied - Connected but not admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#05050A] text-white flex items-center justify-center font-mono">
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@300;500;700&display=swap');
        .font-sans { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        `}</style>
        
        <div className="max-w-md w-full mx-4">
          <div className="border-2 border-red-500 bg-[#0F1016] p-8">
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-red-500 flex items-center justify-center font-bold text-black text-2xl mx-auto">
                ✕
              </div>
              
              <div>
                <h1 className="text-2xl font-bold text-red-500 mb-2 tracking-widest">ACCESS DENIED</h1>
                <p className="text-xs text-gray-500">INSUFFICIENT PRIVILEGES</p>
              </div>
              
              <div className="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-400">
                <p className="mb-2 font-bold">[ AUTHORIZATION_FAILED ]</p>
                <p>Your wallet address does not have administrative privileges.</p>
                <p className="mt-3 text-[10px] text-gray-500 break-all">
                  CONNECTED: {currentAccount.address.slice(0, 20)}...
                </p>
              </div>
              
              <div className="flex justify-center">
                <ConnectButton className="!bg-gray-700 !text-white hover:!bg-gray-600 !font-mono !font-bold !px-8 !py-3 !text-sm transition-colors" />
              </div>
              
              <p className="text-[10px] text-gray-600 mt-4">
                ERROR_CODE: ERR_403_FORBIDDEN
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin authenticated - show full dashboard
  return (
    <div className="min-h-screen bg-[#05050A] text-white flex font-mono selection:bg-[#FF6B00] selection:text-black">
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@300;500;700&display=swap');
        .font-sans { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        /* SCROLLBAR */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #05050A; }
        ::-webkit-scrollbar-thumb { background: #333; }
        ::-webkit-scrollbar-thumb:hover { background: #FF6B00; }
        
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .animate-blink { animation: blink 1s step-end infinite; }
        
        .hazard-stripe {
            background: repeating-linear-gradient(
                45deg,
                #000,
                #000 10px,
                #FF6B00 10px,
                #FF6B00 20px
            );
        }
        `}</style>

        <AdminSidebar currentView={view} onViewChange={setView} />

        {/* MAIN CONTENT */}
        <main className="flex-1 ml-20 lg:ml-64 relative">
            {/* TOP TICKER */}
            <div className="sticky top-0 z-30 bg-[#05050A]/95 backdrop-blur border-b border-white/10 p-2 px-6 flex justify-end items-center gap-6 font-mono text-[10px] text-gray-500">
                <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#FF6B00] animate-pulse"></div>ADMIN_SESSION: ACTIVE</span>
                <span>LATENCY: <span className="text-[#4CA2FF]">12ms</span></span>
                <span>GAS_PRICE: 0.002 SUI</span>
                <span>BLOCK: #829102</span>
            </div>

            <div className="p-8 lg:p-12 max-w-7xl mx-auto">
                {view === 'genesis' && <CreateMarketForm />}
                {view === 'judgment' && <MarketManagement />}
                {view === 'disputes' && <DisputeManagement />}
                {view === 'logs' && (
                    <div className="flex items-center justify-center h-96 text-gray-600 font-mono text-xs">
                        [ SYSTEM_LOGS_STREAM_OFFLINE ]
                    </div>
                )}
            </div>
        </main>
    </div>
  );
};

export default AdminDashboard;
