import { MarketCardData } from '@/types/markets';

export const CATEGORIES = ['ALL', 'CRYPTO', 'POLITICS', 'SPORTS', 'UNKNOWN'] as const;

export const MARKETS_DATA: MarketCardData[] = [
  {
    id: '#POL-MAJOR-24',
    title: 'TRUMP vs BIDEN 2024 RESIGNATION',
    volume: '2.5M SUI',
    agents: '15,420',
    status: 'open',
    featured: true,
  },
  {
    id: '#CRYPTO-BTC-EOY',
    title: 'BTC > $100k DEC 31',
    volume: '850k SUI',
    agents: '4,102',
    status: 'open',
  },
  {
    id: '#TECH-SUI-V2',
    title: 'SUI MAINNET UPGRADE',
    volume: '120k SUI',
    agents: '892',
    status: 'locked',
  },
  {
    id: '#CRYPTO-ETH-ETF',
    title: 'ETH ETF APPROVAL DATE',
    volume: '3.1M SUI',
    agents: '8,201',
    status: 'open',
  },
  {
    id: '#FIN-FED-JULY',
    title: 'FED RATE CUT 50BPS',
    volume: '900k SUI',
    agents: '3,300',
    status: 'open',
  },
  {
    id: '#UNK-9921-X',
    title: 'UNKNOWN EVENT #9921',
    volume: '???',
    agents: '??',
    status: 'locked',
  },
];
