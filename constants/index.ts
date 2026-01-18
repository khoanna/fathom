export const COLORS = {
  void: '#05050A',
  panel: '#0F1016',
  sui: '#4CA2FF',
  toxic: '#CCFF00',
} as const;

export const NAV_ITEMS = ['Markets', 'Portfolio', 'Oracle'] as const;

export const MARKET_DATA = [
  { 
    id: '#POL-US-2024', 
    title: 'BTC > $100k EOY', 
    pool: '$1,240,500', 
    agents: '4,203', 
    timerKey: 'timer1', 
    label: 'ENCRYPTED ODDS' 
  },
  { 
    id: '#FED-RATE-Q3', 
    title: 'FED RATE CUT', 
    pool: '$890,200', 
    agents: '1,822', 
    timerKey: 'timer2', 
    label: 'CLASSIFIED' 
  },
  { 
    id: '#SUI-DEFI-TVL', 
    title: 'SUI TVL > $1B', 
    pool: '$2,100,550', 
    agents: '6,901', 
    timerKey: 'timer3', 
    label: 'DATA HIDDEN' 
  },
] as const;

export const MECHANISM_STEPS = [
  { 
    id: '01', 
    title: 'SIGNAL', 
    desc: 'User positions are broadcasted to the network via smart contract call.', 
    iconPath: 'M13 10V3L4 14h7v7l9-11h-7z', 
    color: 'text-[#4CA2FF]', 
    border: 'border-[#4CA2FF]', 
    delay: 'delay-100' 
  },
  { 
    id: '02', 
    title: 'SEAL', 
    desc: 'Data is hashed, salted, and compiled into an encrypted blob for secure storage.', 
    iconPath: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', 
    color: 'text-[#CCFF00]', 
    border: 'border-[#CCFF00]', 
    delay: 'delay-300' 
  },
  {
    id: '03',
    title: 'SETTLE',
    desc: 'Smart contracts validate the outcome and decrypt positions for reward distribution.',
    iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    color: 'text-white',
    border: 'border-white',
    delay: 'delay-500'
  }
] as const;

export const FAQ_DATA = [
  { 
    id: 'faq1', 
    cmd: 'run protocol_check --why-sealed', 
    answer: "INITIATING SEQUENCE... Oyster prevents 'front-running' by encrypting your position metadata. The market only sees liquidity volume, not directional bias." 
  },
  { 
    id: 'faq2', 
    cmd: 'run settlement_verify --how-it-works', 
    answer: "INITIATING SETTLEMENT... Settlement triggers the decryption key release. The smart contract validates the outcome via Oracle, then unlocks the blob for verification." 
  },
  { 
    id: 'faq3', 
    cmd: 'run profit_simulation --copy-trading', 
    answer: "CALCULATING YIELD... Copy-trading is mathematically impossible here. Alpha is preserved. Your edge remains yours until the event concludes." 
  },
] as const;

export const FOOTER_LINKS = [
  { text: '[0x1] TWITTER', hoverClass: 'hover:border-[#4CA2FF] hover:bg-[#4CA2FF]/10' },
  { text: '[0x2] DISCORD', hoverClass: 'hover:border-[#CCFF00] hover:bg-[#CCFF00]/10' },
  { text: '[0x3] GITHUB', hoverClass: 'hover:border-white hover:bg-white/10' },
] as const;
