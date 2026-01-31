import { 
  createPublicClient, 
  createWalletClient, 
  http, 
  type PublicClient, 
  type WalletClient,
  type Chain 
} from 'viem';
import { arbitrum, arbitrumSepolia } from 'viem/chains';
import { MarketsModule } from './modules/markets';
import { PositionsModule } from './modules/positions';
import { MetricsModule } from './modules/metrics';
import { UtilsModule } from './modules/utils';
import { ADDRESSES } from './contracts/addresses';

export interface TrendZapClientConfig {
  chain: 'arbitrum' | 'arbitrum-sepolia';
  walletClient?: WalletClient;
  publicClient?: PublicClient;
  oracleUrl?: string;
}

export class TrendZapClient {
  public readonly chain: Chain;
  public readonly publicClient: PublicClient;
  public readonly walletClient?: WalletClient;
  public readonly addresses: typeof ADDRESSES['arbitrum'];
  public readonly oracleUrl: string;

  // Modules
  public readonly markets: MarketsModule;
  public readonly positions: PositionsModule;
  public readonly metrics: MetricsModule;
  public readonly utils: UtilsModule;

  constructor(config: TrendZapClientConfig) {
    // Set chain
    this.chain = config.chain === 'arbitrum' ? arbitrum : arbitrumSepolia;

    // Set addresses
    this.addresses = ADDRESSES[config.chain];

    // Set oracle URL
    this.oracleUrl = config.oracleUrl || 'https://oracle.trendzap.xyz';

    // Create public client
    this.publicClient = config.publicClient || createPublicClient({
      chain: this.chain,
      transport: http(),
    });

    // Set wallet client if provided
    this.walletClient = config.walletClient;

    // Initialize modules
    this.markets = new MarketsModule(this);
    this.positions = new PositionsModule(this);
    this.metrics = new MetricsModule(this);
    this.utils = new UtilsModule(this);
  }

  /**
   * Get the connected account address
   */
  getAccount(): `0x${string}` | undefined {
    return this.walletClient?.account?.address;
  }

  /**
   * Check if client has write capabilities
   */
  canWrite(): boolean {
    return !!this.walletClient?.account;
  }
}

// Export types
export * from './types';
export * from './modules/markets';
export * from './modules/positions';
export * from './modules/metrics';
export * from './modules/utils';
