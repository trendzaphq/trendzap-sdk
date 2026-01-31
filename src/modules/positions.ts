import type { TrendZapClient } from '../client';
import type { Position } from '../types';
import { VIRALITY_MARKET_ABI } from '../contracts/abis';

export class PositionsModule {
  constructor(private client: TrendZapClient) {}

  /**
   * Get user position in a market
   */
  async get(marketId: string, userAddress?: `0x${string}`): Promise<Position> {
    const address = userAddress || this.client.getAccount();
    
    if (!address) {
      throw new Error('No address provided');
    }

    const data = await this.client.publicClient.readContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'getPosition',
      args: [BigInt(marketId), address],
    }) as any;

    const potentialPayout = await this.client.publicClient.readContract({
      address: this.client.addresses.viralityMarket,
      abi: VIRALITY_MARKET_ABI,
      functionName: 'calculatePayout',
      args: [BigInt(marketId), address],
    }) as bigint;

    return {
      marketId,
      user: address,
      overStake: data.overStake,
      underStake: data.underStake,
      claimed: data.claimed,
      potentialPayout,
    };
  }

  /**
   * List all positions for a user
   */
  async listByUser(userAddress?: `0x${string}`): Promise<Position[]> {
    // TODO: Implement via subgraph query
    return [];
  }

  /**
   * Get total P&L for a user
   */
  async getTotalPnL(userAddress?: `0x${string}`): Promise<bigint> {
    // TODO: Calculate from positions
    return BigInt(0);
  }
}
