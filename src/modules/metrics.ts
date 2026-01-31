import type { TrendZapClient } from '../client';
import type { MetricData, Platform, MetricType } from '../types';

export class MetricsModule {
  constructor(private client: TrendZapClient) {}

  /**
   * Get current metrics for a social post
   */
  async get(
    postUrl: string, 
    platform: Platform, 
    metric: MetricType
  ): Promise<MetricData> {
    const params = new URLSearchParams({
      url: postUrl,
      platform,
      metric,
    });

    const response = await fetch(
      `${this.client.oracleUrl}/api/v1/metrics?${params}`
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch metrics: ${response.status}`);
    }

    const data = await response.json();

    return {
      postId: data.data.postId,
      platform,
      metric,
      value: data.data.value,
      timestamp: data.data.timestamp,
      confidence: data.data.confidence,
    };
  }

  /**
   * Get historical metrics for a post
   */
  async getHistory(
    postUrl: string,
    platform: Platform,
    metric: MetricType,
    from: Date,
    to: Date
  ): Promise<MetricData[]> {
    // TODO: Implement historical data fetching
    return [];
  }
}
