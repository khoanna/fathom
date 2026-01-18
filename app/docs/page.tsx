"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

// --- ICONS ---
const Icons = {
  ChevronRight: ({ className }: { className?: string }) => <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>,
  Hash: ({ className }: { className?: string }) => <svg className={`w-3 h-3 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>,
  ExternalLink: ({ className }: { className?: string }) => <svg className={`w-3 h-3 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 00-2 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>,
};

// --- DATA ---
const SECTIONS = {
  '00_INTRODUCTION': {
    title: 'Protocol Overview',
    toc: ['Overview', 'Architecture', 'Key Lifecycle', 'Security Model'],
  },
  '01_ARCHITECTURE': {
    title: 'Core Architecture',
    toc: ['Twin-Object Model', 'Sui Object Storage', 'Seal SDK Integration'],
  },
  '02_PRIVACY': {
    title: 'Sealed Predictions',
    toc: ['Seal SDK', 'Time-Lock Encryption', 'Drand Beacon'],
  },
  '03_ORACLE': {
    title: 'Optimistic Oracle',
    toc: ['Bonding Logic', 'Dispute Window', 'Resolution'],
  },
  '04_CONTRACTS': {
    title: 'Deployed Contracts',
    toc: ['Package ID', 'Admin Caps', 'System Objects'],
  },
  '05_ROADMAP': {
    title: 'Protocol Roadmap',
    toc: ['Phase 1: Foundation', 'Phase 2: Decentralization', 'Phase 3: Nautilus TEE'],
  },
};

const DocumentationPage = () => {
  const [activeDoc, setActiveDoc] = useState<keyof typeof SECTIONS>('00_INTRODUCTION');

  return (
    <div className="min-h-screen bg-[#05050A] text-[#E0E0E0] font-sans selection:bg-[#4CA2FF] selection:text-black flex flex-col pt-16">
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@300;400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        .code-block {
            background: #0F1016;
            border: 1px solid #1F2937;
            border-radius: 6px;
            padding: 1rem;
            font-family: 'JetBrains Mono', monospace;
            font-size: 0.85rem;
            color: #A3A3A3;
            overflow-x: auto;
        }

        .highlight {
            color: #4CA2FF;
            font-weight: 600;
        }
        
        .nav-item-active {
            border-left: 2px solid #4CA2FF;
            background: linear-gradient(90deg, rgba(76, 162, 255, 0.1) 0%, rgba(0,0,0,0) 100%);
            color: #4CA2FF;
            font-weight: 600;
        }
      `}</style>
      
      <div className="flex flex-1 max-w-[1600px] mx-auto w-full">
        
        {/* --- LEFT SIDEBAR (NAVIGATION) --- */}
        <aside className="w-64 hidden lg:flex flex-col h-[calc(100vh-64px)] overflow-y-auto sticky top-16 border-r border-white/5 pb-10">
            <div className="p-6 pt-12">
                <div className="text-xs font-mono font-bold text-gray-500 mb-6 tracking-widest uppercase">PROTOCOL_MANIFEST</div>
                <nav className="space-y-1 text-sm font-mono">
                    {Object.entries(SECTIONS).map(([key, data]) => (
                        <button
                            key={key}
                            onClick={() => setActiveDoc(key as any)}
                            className={`w-full text-left px-4 py-3 transition-colors flex items-center gap-3 ${activeDoc === key ? 'nav-item-active' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <span className="opacity-50">#</span>
                            {key}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="mt-auto p-6">
                <div className="bg-[#0F1016] border border-white/10 p-4 rounded-lg">
                    <div className="text-[10px] font-bold text-[#4CA2FF] mb-2 uppercase tracking-wider">NEED_SUPPORT?</div>
                    <button className="w-full bg-[#4CA2FF] hover:bg-[#3b82f6] text-black font-bold py-2 px-4 text-xs font-mono transition-colors">
                        OPEN TICKET
                    </button>
                </div>
            </div>
        </aside>

        {/* --- MAIN CONTENT --- */}
        <main className="flex-1 min-w-0 py-12 px-8 lg:px-12 mt-8">
            <div className="max-w-3xl mx-auto">
                {/* BREADCRUMBS */}
                <div className="flex items-center gap-2 text-xs font-mono text-gray-500 mb-8">
                    <span>PROTOCOL</span>
                    <Icons.ChevronRight className="w-3 h-3" />
                    <span className="text-[#4CA2FF]">MANIFEST</span>
                    <Icons.ChevronRight className="w-3 h-3" />
                    <span>{activeDoc}</span>
                </div>

                {/* CONTENT RENDERER */}
                <div className="animate-in fade-in duration-300 space-y-12">
                    
                    {/* -- 00 INTRODUCTION -- */}
                    {activeDoc === '00_INTRODUCTION' && (
                        <>
                            <div>
                                <h1 className="text-5xl font-bold mb-6 text-white tracking-tight">
                                    Protocol <span className="text-[#4CA2FF]">Overview</span>
                                </h1>
                                <p className="text-lg text-gray-400 leading-relaxed mb-8">
                                    Oyster is a <span className="highlight">sealed-bid prediction market</span> built on Sui. Using Mysten's Seal SDK, user positions are encrypted with time-lock cryptography and stored on-chain, preventing front-running and preserving trading alpha.
                                </p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-[#0F1016] p-6 border border-white/5 rounded-lg">
                                        <div className="flex items-center gap-2 mb-3 text-[#CCFF00] font-mono text-xs font-bold uppercase">
                                            <span className="w-2 h-2 rounded-full bg-[#CCFF00]"></span> Seal_Encryption
                                        </div>
                                        <p className="text-sm text-gray-400 leading-relaxed">
                                            Predictions are encrypted using <strong className="text-white">Mysten Seal SDK</strong> with Drand time-lock. Only the encrypted Base64 string is stored on-chain.
                                        </p>
                                    </div>
                                    <div className="bg-[#0F1016] p-6 border border-white/5 rounded-lg">
                                        <div className="flex items-center gap-2 mb-3 text-[#4CA2FF] font-mono text-xs font-bold uppercase">
                                            <span className="w-2 h-2 rounded-full bg-[#4CA2FF]"></span> Oracle_Settlement
                                        </div>
                                        <p className="text-sm text-gray-400 leading-relaxed">
                                            Markets are resolved via optimistic oracle with bonded proposals and a 2-hour dispute window ensuring deterministic outcomes.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h2 className="text-2xl font-bold text-white mb-4">How It Works</h2>
                                <p className="text-gray-400 mb-4">The lifecycle consists of three distinct phases:</p>
                                <div className="space-y-3 font-mono text-sm">
                                    <div className="flex gap-4 p-3 bg-white/5 rounded hover:bg-white/10 transition-colors">
                                        <span className="text-[#4CA2FF] font-bold">1. GENESIS</span>
                                        <span className="text-gray-400">Admin creates market with deadline timestamp.</span>
                                    </div>
                                    <div className="flex gap-4 p-3 bg-white/5 rounded hover:bg-white/10 transition-colors">
                                        <span className="text-[#4CA2FF] font-bold">2. SEALED</span>
                                        <span className="text-gray-400">Users encrypt predictions via Seal SDK, stored on-chain.</span>
                                    </div>
                                    <div className="flex gap-4 p-3 bg-white/5 rounded hover:bg-white/10 transition-colors">
                                        <span className="text-[#4CA2FF] font-bold">3. REVEAL</span>
                                        <span className="text-gray-400">Oracle proposes outcome, admin decrypts & settles, users claim.</span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* -- 01 ARCHITECTURE -- */}
                    {activeDoc === '01_ARCHITECTURE' && (
                         <>
                            <div>
                                <h1 className="text-4xl font-bold mb-6 text-white">Core Architecture</h1>
                                <p className="text-gray-400 leading-relaxed mb-8">
                                    Oyster's architecture separates market logic from governance logic using a twin-object pattern, with encrypted predictions stored directly on the Sui blockchain.
                                </p>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-3">Twin-Object Model</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                        The protocol uses a decoupled architecture where the <strong className="text-white">PredictionMarket</strong> (holding user funds/bets) is separate from the <strong className="text-white">OracleRequest</strong> (handling dispute governance).
                                    </p>
                                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                         This separation allows upgrading the Oracle mechanism (e.g., from Admin-hybrid to DAO) without migrating liquidity or breaking active markets.
                                    </p>
                                    <div className="code-block">
                                        public struct PredictionMarket has key &#123;<br/>
                                        &nbsp;&nbsp;id: UID,<br/>
                                        &nbsp;&nbsp;predictions: Table&lt;address, vector&lt;ID&gt;&gt;,<br/>
                                        &nbsp;&nbsp;oracle_request_id: Option&lt;ID&gt;<br/>
                                        &#125;
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-3">On-Chain Encrypted Storage</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                        Each prediction is a <strong className="text-white">Prediction</strong> shared object containing the encrypted choice as a Base64 string.
                                    </p>
                                    <div className="code-block">
                                        public struct Prediction has key &#123;<br/>
                                        &nbsp;&nbsp;id: UID,<br/>
                                        &nbsp;&nbsp;market_id: ID,<br/>
                                        &nbsp;&nbsp;owner: address,<br/>
                                        &nbsp;&nbsp;amount: u64,<br/>
                                        &nbsp;&nbsp;encrypted_option: String  // Seal-encrypted Base64<br/>
                                        &#125;
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-3">Seal SDK Integration</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                        The frontend uses <strong className="text-white">@mysten/seal-sdk</strong> to encrypt user choices. Seal handles the complexity of distributed key generation and threshold encryption.
                                    </p>
                                    <div className="code-block text-xs">
                                        const &#123; encryptedObject, key &#125; = await sealClient.encrypt(&#123;<br/>
                                        &nbsp;&nbsp;data: choiceBytes,<br/>
                                        &nbsp;&nbsp;threshold: 2<br/>
                                        &#125;);<br/>
                                        <br/>
                                        const encryptedString = Buffer.from(encryptedObject).toString('base64');
                                    </div>
                                </div>
                            </div>
                         </>
                    )}

                    {/* -- 02 PRIVACY -- */}
                    {activeDoc === '02_PRIVACY' && (
                        <>
                            <h1 className="text-4xl font-bold mb-8 text-white">Sealed Predictions</h1>
                            
                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-white mb-6">The Seal SDK Encryption Flow</h3>
                                <div className="space-y-8 border-l border-dashed border-gray-800 ml-4 pl-8 relative">
                                    
                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-0 w-6 h-6 bg-[#0F1016] border border-[#4CA2FF] text-[#4CA2FF] rounded-full flex items-center justify-center text-xs font-bold">1</div>
                                        <h4 className="text-white font-bold mb-2">Client-Side Encryption</h4>
                                        <p className="text-sm text-gray-400 mb-3">
                                            The user's choice (e.g., "YES" or "NO") is converted to bytes and encrypted using the <strong className="text-white">Seal SDK</strong>.
                                        </p>
                                        <div className="code-block text-xs">
                                            const choiceBytes = new TextEncoder().encode(betSide);<br/>
                                            const encryptedBytes = await sealClient.encrypt(choiceBytes);
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-0 w-6 h-6 bg-[#0F1016] border border-gray-600 text-gray-400 rounded-full flex items-center justify-center text-xs font-bold">2</div>
                                        <h4 className="text-white font-bold mb-2">On-Chain Storage</h4>
                                        <p className="text-sm text-gray-400 mb-3">
                                            The encrypted Uint8Array is converted to <span className="text-[#CCFF00] font-mono">Base64</span> and submitted to the smart contract as a String.
                                        </p>
                                        <div className="code-block text-xs">
                                            const encryptedString = Buffer.from(encryptedBytes).toString('base64');
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <div className="absolute -left-[41px] top-0 w-6 h-6 bg-[#0F1016] border border-[#CCFF00] text-[#CCFF00] rounded-full flex items-center justify-center text-xs font-bold">3</div>
                                        <h4 className="text-white font-bold mb-2">Threshold Decryption</h4>
                                        <p className="text-sm text-gray-400">
                                            After the market deadline, the admin uses Seal SDK to decrypt predictions by reconstructing the shared secret from threshold key servers. This allows calculating the win/loss vault splits.
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-white font-bold mb-4">Why Seal SDK?</h3>
                                <ul className="space-y-2 text-sm text-gray-400">
                                    <li className="flex gap-2">
                                        <Icons.ChevronRight className="w-4 h-4 text-[#4CA2FF] mt-0.5" />
                                        <span><strong className="text-white">Threshold Encryption:</strong> No single party can decrypt. Requires cooperation of multiple key servers.</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <Icons.ChevronRight className="w-4 h-4 text-[#4CA2FF] mt-0.5" />
                                        <span><strong className="text-white">Sui-Native:</strong> Built by Mysten Labs specifically for the Sui ecosystem.</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <Icons.ChevronRight className="w-4 h-4 text-[#4CA2FF] mt-0.5" />
                                        <span><strong className="text-white">Authorization Context:</strong> Decryption requires proving ownership via <span className="font-mono text-xs">seal_approve</span> Move call.</span>
                                    </li>
                                </ul>
                            </div>
                        </>
                    )}

                    {/* -- 03 ORACLE -- */}
                    {activeDoc === '03_ORACLE' && (
                        <>
                            <h1 className="text-4xl font-bold mb-8 text-white">Optimistic Oracle</h1>
                            <p className="text-gray-400 leading-relaxed mb-8">
                                Oyster minimizes trust by assuming honesty is rational. The system relies on a bonded proposal mechanism with an optional dispute phase.
                            </p>

                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-white mb-6">The "Encrypted Sum" Problem</h3>
                                <p className="text-sm text-gray-400 mb-4">
                                    Because bets are encrypted, the smart contract cannot autonomously calculate the total "Win Volume" vs "Lose Volume" at the time of resolution.
                                </p>
                                <p className="text-sm text-gray-400 mb-4">
                                    <strong>Phase 1 Solution (Current):</strong> The "Overseer" (Admin) uses Seal SDK to decrypt all predictions off-chain, sums the volumes per option, then injects these values via <span className="font-mono text-xs">settle_via_oracle</span>.
                                </p>
                                <p className="text-sm text-gray-400">
                                    <strong>Phase 3 Solution (Nautilus TEE):</strong> A Trusted Execution Environment will decrypt locally and return the sum to the contract, removing the Admin from the loop entirely.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <div className="mb-6">
                                    <h3 className="text-[#4CA2FF] font-bold text-sm uppercase mb-4 tracking-wider">Bonding Logic</h3>
                                    <div className="flex justify-between items-center bg-black/40 p-4 rounded mb-2">
                                        <span className="text-gray-400 text-sm">Proposer Stake</span>
                                        <span className="text-white font-mono font-bold">1 SUI</span>
                                    </div>
                                    <div className="flex justify-between items-center bg-black/40 p-4 rounded">
                                        <span className="text-gray-400 text-sm">Disputer Stake</span>
                                        <span className="text-white font-mono font-bold">1 SUI (Matches Proposer)</span>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h3 className="text-white font-bold text-sm uppercase mb-4 tracking-wider">The Dispute Window</h3>
                                    <p className="text-sm text-gray-400 leading-relaxed mb-4">
                                        Once a proposal is made, a <span className="text-white font-bold">2-hour Challenge Window</span> begins.
                                    </p>
                                    <ul className="space-y-2 text-sm text-gray-500">
                                        <li className="flex gap-2">
                                            <Icons.ChevronRight className="w-4 h-4 text-gray-700" />
                                            If <span className="text-[#CCFF00]">Unchallenged</span>: Proposal is finalized. Proposer gets bond back.
                                        </li>
                                        <li className="flex gap-2">
                                            <Icons.ChevronRight className="w-4 h-4 text-gray-700" />
                                            If <span className="text-[#EF4444]">Disputed</span>: Execution pauses. Admin adjudicates (Phase 2: DAO). Loser is slashed 100%.
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </>
                    )}

                    {/* -- 04 CONTRACTS -- */}
                    {activeDoc === '04_CONTRACTS' && (
                        <>
                            <h1 className="text-4xl font-bold mb-8 text-white">Deployed Contracts</h1>
                            <p className="text-gray-400 leading-relaxed mb-8">
                                All smart contracts are deployed on <strong className="text-white">Sui Testnet</strong>. Copy these addresses for integration.
                            </p>

                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">Package ID</h3>
                                    <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10 break-all">
                                        <div className="text-gray-500 mb-1">PACKAGE_ID</div>
                                        <div className="text-[#4CA2FF]">0x3df92a765be39933b723b58ccf719f14ad8741a34f36dc8b0266c3fa59303326</div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">Admin Capabilities</h3>
                                    <div className="space-y-4">
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10 break-all">
                                            <div className="text-gray-500 mb-1">ADMIN_CAP_ID (Market)</div>
                                            <div className="text-[#CCFF00]">0x55a20ffe46cabfaa4306711682acd754d314dbda261b3a02c9024052d7b9d31a</div>
                                        </div>
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10 break-all">
                                            <div className="text-gray-500 mb-1">ORACLE_ADMIN_CAP_ID</div>
                                            <div className="text-[#CCFF00]">0x90205ffd7d901a60ee5dccd967c58dc608643d1ca6a9295108d756349d0cddb3</div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">System Objects</h3>
                                    <div className="space-y-4">
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10 break-all">
                                            <div className="text-gray-500 mb-1">CLOCK_OBJECT_ID</div>
                                            <div className="text-white">0x6</div>
                                        </div>
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10 break-all">
                                            <div className="text-gray-500 mb-1">SEAL_SERVER_OBJECTS</div>
                                            <div className="text-white space-y-1">
                                                <div>0x73d05d62c18d9374e3ea529e8e0ed6161da1a141a94d3f76ae3fe4e99356db75</div>
                                                <div>0xf5d14a81a982144ae441cd7d64b09027f116a468bd36e7eca494f750591623c8</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-white mb-4">Oracle Configuration</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10">
                                            <div className="text-gray-500 mb-1">MIN_BOND</div>
                                            <div className="text-white">1 SUI</div>
                                        </div>
                                        <div className="font-mono text-xs bg-black/40 p-4 rounded border border-white/10">
                                            <div className="text-gray-500 mb-1">CHALLENGE_WINDOW</div>
                                            <div className="text-white">2 hours</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* -- 05 ROADMAP -- */}
                    {activeDoc === '05_ROADMAP' && (
                        <>
                            <h1 className="text-4xl font-bold mb-8 text-white">Protocol Roadmap</h1>
                            
                            <div className="relative border-l border-white/10 ml-4 space-y-12 pl-8">
                                <div className="relative">
                                    <span className="absolute -left-[39px] top-1 w-5 h-5 bg-[#4CA2FF] rounded-full border-4 border-[#05050A]"></span>
                                    <h3 className="text-xl font-bold text-white mb-2">Phase 1: Foundation (Live)</h3>
                                    <ul className="text-sm text-gray-400 space-y-1 list-disc pl-4 marker:text-[#4CA2FF]">
                                        <li>Hybrid Optimistic Oracle</li>
                                        <li>Seal SDK Encryption (Mysten)</li>
                                        <li>On-Chain Encrypted Storage</li>
                                        <li>Twin-Object Architecture</li>
                                    </ul>
                                </div>

                                <div className="relative">
                                    <span className="absolute -left-[39px] top-1 w-5 h-5 bg-[#0F1016] border border-white/20 rounded-full border-4 border-[#05050A]"></span>
                                    <h3 className="text-xl font-bold text-white mb-2">Phase 2: Decentralization</h3>
                                    <p className="text-sm text-gray-400">
                                        Transitioning dispute resolution to a DAO or third-party arbitration protocol (Kleros/UMA-style) to remove Admin dependency.
                                    </p>
                                </div>

                                <div className="relative">
                                    <span className="absolute -left-[39px] top-1 w-5 h-5 bg-[#CCFF00] rounded-full border-4 border-[#05050A]"></span>
                                    <h3 className="text-xl font-bold text-white mb-2">Phase 3: Nautilus (TEE)</h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-300 mb-2">
                                            <strong>Trustless Privacy:</strong> Integration with Nautilus Chain & TEEs (AWS Nitro/Intel SGX).
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Decryption keys will be managed inside secure enclaves. Smart contracts will trigger the TEE to decrypt and sum volumes automatically, removing all human admin dependencies for settlement.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                </div>
            </div>
        </main>

      </div>
    </div>
  );
};

export default DocumentationPage;