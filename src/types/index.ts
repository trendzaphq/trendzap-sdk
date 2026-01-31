export type Platform = 'twitter' | 'tiktok' | 'instagram' | 'youtube';

export type MetricType = 'likes' | 'retweets' | 'views' | 'comments' | 'shares' | 'followers';

export type MarketStatus = 'pending' | 'active' | 'closed' | 'resolved' | 'cancelled';

export type Outcome = 'none' | 'over' | 'under';

export interface Market {
  id: string;
  postUrl: string;
  platform: Platform;
  metric: MetricType;
  threshold: bigint;
  status: MarketStatus;
  outcome: Outcome;
  totalOverStake: bigint;
  totalUnderStake: bigint;
  resolvedMetricValue: bigint;
  creator: `0x${string}`;
  startTime: number;
  endTime: number;
  resolutionTime: number;
  createdAt: number;
}

export interface Position {
  marketId: string;
  user: `0x${string}`;
  overStake: bigint;
  underStake: bigint;
  claimed: boolean;
  potentialPayout?: bigint;
}

export interface CreateMarketParams {
  postUrl: string;
  platform: Platform;
  metric: MetricType;
  threshold: number;
  startTime?: number;
  endTime: number;
  resolutionTime?: number;
}

export interface ListMarketsParams {
  status?: MarketStatus;
  platform?: Platform;
  creator?: `0x${string}`;
  limit?: number;
  offset?: number;
}

export interface MetricData {
  postId: string;
  platform: Platform;
  metric: MetricType;
  value: number;
  timestamp: string;
  confidence: number;
}

export interface Probability {
  over: number;
  under: number;
}

// Errors
export class TrendZapError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TrendZapError';
  }
}

export class MarketNotFoundError extends TrendZapError {
  constructor(marketId: string) {
    super(`Market not found: ${marketId}`);
    this.name = 'MarketNotFoundError';
  }
}

export class InsufficientFundsError extends TrendZapError {
  constructor() {
    super('Insufficient funds for transaction');
    this.name = 'InsufficientFundsError';
  }
}

export class WalletNotConnectedError extends TrendZapError {
  constructor() {
    super('Wallet not connected. Please provide a walletClient.');
    this.name = 'WalletNotConnectedError';
  }
}
