import type { TrendZapClient } from '../client';
import type { Probability } from '../types';

export class UtilsModule {
  constructor(private client: TrendZapClient) {}

  /**
   * Calculate implied probability from stakes
   */
  calculateProbability(
    totalOverStake: bigint,
    totalUnderStake: bigint
  ): Probability {
    const total = totalOverStake + totalUnderStake;

    if (total === BigInt(0)) {
      return { over: 0.5, under: 0.5 };
    }

    const over = Number(totalOverStake) / Number(total);
    const under = Number(totalUnderStake) / Number(total);

    return { over, under };
  }

  /**
   * Estimate potential payout for a bet
   */
  estimatePayout(
    totalOverStake: bigint,
    totalUnderStake: bigint,
    outcome: 'OVER' | 'UNDER',
    betAmount: bigint
  ): bigint {
    const total = totalOverStake + totalUnderStake + betAmount;
    const fee = (total * BigInt(200)) / BigInt(10000); // 2% fee
    const poolAfterFee = total - fee;

    if (outcome === 'OVER') {
      const newOverStake = totalOverStake + betAmount;
      return (betAmount * poolAfterFee) / newOverStake;
    } else {
      const newUnderStake = totalUnderStake + betAmount;
      return (betAmount * poolAfterFee) / newUnderStake;
    }
  }

  /**
   * Format stake amount for display
   */
  formatStake(amount: bigint, decimals: number = 18): string {
    const value = Number(amount) / Math.pow(10, decimals);
    return value.toFixed(4);
  }

  /**
   * Parse stake amount from string
   */
  parseStake(amount: string, decimals: number = 18): bigint {
    const value = parseFloat(amount) * Math.pow(10, decimals);
    return BigInt(Math.floor(value));
  }
}
