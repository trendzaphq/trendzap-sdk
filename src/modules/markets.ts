import type { TrendZapClient } from '../client';
import type { Market, CreateMarketParams, ListMarketsParams, Outcome, WalletNotConnectedError } from '../types';
import { VIRALITY_MARKET_ABI } from '../contracts/abis';

export class MarketsModule {
  constructor(private client: TrendZapClient) {}

  /**
   * Create a new prediction market
   */
  async create(params: CreateMarketParams): Promise<Market> {
    if (!this.client.canWrite()) {
      throw new Error('Wallet not connected');
    }

    const now = Math.floor(Date.now() / 1000);
    const startTime = params.startTime || now + 60; // 1 minute from now
    const resolutionTime = params.resolutionTime || params.endTime + 3600; // 1 hour after end

    const platformMap = { twitter: 0, tiktok: 1, instagram: 2, youtube: 3 };
    const metricMap = { likes: 0, retweets: 1, replies: 2, views: 3, followers: 4 };

    const hash = await this.client.walletClient!.writeContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'createMarket',
      args: [{
        postUrl: params.postUrl,
        platform: platformMap[params.platform],
        metricType: metricMap[params.metric],
        threshold: BigInt(params.threshold),
        startTime: BigInt(startTime),
        endTime: BigInt(params.endTime / 1000),
        resolutionTime: BigInt(resolutionTime),
      }],
    });

    // Wait for transaction and get market ID from events
    const receipt = await this.client.publicClient.waitForTransactionReceipt({ hash });

    // TODO: Parse market ID from receipt logs
    const marketId = '0'; // Placeholder

    return this.get(marketId);
  }

  /**
   * Get market by ID
   */
  async get(marketId: string): Promise<Market> {
    const data = await this.client.publicClient.readContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'getMarket',
      args: [BigInt(marketId)],
    }) as any;

    return this.parseMarket(marketId, data);
  }

  /**
   * List markets with optional filters
   */
  async list(params?: ListMarketsParams): Promise<Market[]> {
    // TODO: Implement via subgraph query
    return [];
  }

  /**
   * Place a bet on a market
   */
  async bet(
    marketId: string, 
    outcome: 'OVER' | 'UNDER', 
    amount: string
  ): Promise<`0x${string}`> {
    if (!this.client.canWrite()) {
      throw new Error('Wallet not connected');
    }

    const outcomeValue = outcome === 'OVER' ? 1 : 2;
    const amountWei = BigInt(parseFloat(amount) * 1e18);

    const hash = await this.client.walletClient!.writeContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'placeBet',
      args: [BigInt(marketId), outcomeValue],
      value: amountWei,
    });

    return hash;
  }

  /**
   * Claim winnings from a resolved market
   */
  async claim(marketId: string): Promise<`0x${string}`> {
    if (!this.client.canWrite()) {
      throw new Error('Wallet not connected');
    }

    const hash = await this.client.walletClient!.writeContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'claimWinnings',
      args: [BigInt(marketId)],
    });

    return hash;
  }

  /**
   * Claim winnings from multiple markets
   */
  async claimBatch(marketIds: string[]): Promise<`0x${string}`[]> {
    return Promise.all(marketIds.map(id => this.claim(id)));
  }

  private parseMarket(id: string, data: any): Market {
    const statusMap: Record<number, Market['status']> = {
      0: 'pending',
      1: 'active',
      2: 'closed',
      3: 'resolved',
      4: 'cancelled',
    };

    const outcomeMap: Record<number, Market['outcome']> = {
      0: 'none',
      1: 'over',
      2: 'under',
    };

    const platformMap: Record<number, Market['platform']> = {
      0: 'twitter',
      1: 'tiktok',
      2: 'instagram',
      3: 'youtube',
    };

    const metricMap: Record<number, Market['metric']> = {
      0: 'likes',
      1: 'retweets',
      2: 'views',
      3: 'comments',
    };

    return {
      id,
      postUrl: data.params.postUrl,
      platform: platformMap[data.params.platform],
      metric: metricMap[data.params.metricType],
      threshold: data.params.threshold,
      status: statusMap[data.status],
      outcome: outcomeMap[data.outcome],
      totalOverStake: data.totalOverStake,
      totalUnderStake: data.totalUnderStake,
      resolvedMetricValue: data.resolvedMetricValue,
      creator: data.creator,
      startTime: Number(data.params.startTime),
      endTime: Number(data.params.endTime),
      resolutionTime: Number(data.params.resolutionTime),
      createdAt: Number(data.createdAt),
    };
  }
}
