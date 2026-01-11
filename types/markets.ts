export interface MarketCardData {
  id: string;
  title: string;
  volume: string;
  agents: string;
  status?: 'open' | 'locked';
  featured?: boolean;
}

export interface CategoryType {
  name: string;
  active: boolean;
}

export interface AlphaFeedItem {
  timestamp: string;
  wallet: string;
  amount: number;
  target: string;
}

export type ViewMode = 'grid' | 'list';
