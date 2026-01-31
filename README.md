# TrendZap SDK

> Official TypeScript SDK for interacting with TrendZap prediction markets on Arbitrum.

[![npm version](https://img.shields.io/npm/v/@trendzap/sdk.svg)](https://www.npmjs.com/package/@trendzap/sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)

---

## Overview

The TrendZap SDK provides a simple, type-safe interface for developers to integrate TrendZap prediction markets into their applications. Create markets, place bets, fetch metrics, and manage positions programmatically.

## Installation

```bash
# npm
npm install @trendzap/sdk

# pnpm
pnpm add @trendzap/sdk

# yarn
yarn add @trendzap/sdk
```

## Quick Start

```typescript
import { TrendZapClient } from '@trendzap/sdk';
import { createWalletClient, http } from 'viem';
import { arbitrum } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// Initialize client
const client = new TrendZapClient({
  chain: 'arbitrum',
  walletClient: createWalletClient({
    account: privateKeyToAccount('0x...'),
    chain: arbitrum,
    transport: http(),
  }),
});

// Create a market
const market = await client.markets.create({
  postUrl: 'https://twitter.com/elonmusk/status/123456789',
  platform: 'twitter',
  metric: 'likes',
  threshold: 100000,
  endTime: Date.now() + 86400000, // 24 hours
});

console.log('Market created:', market.id);

// Place a bet
const tx = await client.markets.bet(market.id, 'OVER', '10'); // 10 USDC

console.log('Bet placed:', tx.hash);
```

## Features

### Market Operations
- **Create Markets** - Launch prediction markets for any social post
- **Place Bets** - Bet OVER or UNDER on engagement thresholds
- **Claim Winnings** - Collect payouts from winning positions
- **Cancel Markets** - Cancel markets (admin only)

### Data Fetching
- **Get Markets** - Fetch market details and statistics
- **Get Positions** - View user positions and P&L
- **Get Metrics** - Fetch real-time social metrics
- **Get Leaderboard** - Top traders by profit

### Utilities
- **Price Calculation** - Calculate implied probabilities
- **Payout Estimation** - Estimate potential payouts
- **Gas Estimation** - Estimate transaction gas costs

## API Reference

### TrendZapClient

```typescript
const client = new TrendZapClient({
  chain: 'arbitrum' | 'arbitrum-sepolia',
  walletClient?: WalletClient, // For write operations
  publicClient?: PublicClient, // For read operations
});
```

### Markets

#### Create Market

```typescript
const market = await client.markets.create({
  postUrl: string,
  platform: 'twitter' | 'tiktok' | 'instagram' | 'youtube',
  metric: 'likes' | 'retweets' | 'views' | 'comments',
  threshold: number,
  endTime: number, // Unix timestamp
});
```

#### Get Market

```typescript
const market = await client.markets.get(marketId);

// Returns:
{
  id: string,
  postUrl: string,
  platform: string,
  metric: string,
  threshold: bigint,
  status: 'pending' | 'active' | 'closed' | 'resolved' | 'cancelled',
  outcome: 'none' | 'over' | 'under',
  totalOverStake: bigint,
  totalUnderStake: bigint,
  endTime: number,
  resolutionTime: number,
}
```

#### List Markets

```typescript
const markets = await client.markets.list({
  status?: 'active' | 'resolved',
  platform?: 'twitter' | 'tiktok',
  limit?: number,
  offset?: number,
});
```

#### Place Bet

```typescript
const tx = await client.markets.bet(
  marketId: string,
  outcome: 'OVER' | 'UNDER',
  amount: string, // In USDC
);
```

#### Claim Winnings

```typescript
const tx = await client.markets.claim(marketId: string);
```

### Positions

#### Get Position

```typescript
const position = await client.positions.get(marketId, userAddress);

// Returns:
{
  overStake: bigint,
  underStake: bigint,
  claimed: boolean,
  potentialPayout: bigint,
}
```

#### List User Positions

```typescript
const positions = await client.positions.listByUser(userAddress);
```

### Metrics

#### Get Social Metrics

```typescript
const metrics = await client.metrics.get(postUrl, platform, metric);

// Returns:
{
  value: number,
  timestamp: string,
  confidence: number,
}
```

### Utilities

#### Calculate Implied Probability

```typescript
const probability = client.utils.calculateProbability(
  totalOverStake,
  totalUnderStake,
);
// Returns: { over: 0.65, under: 0.35 }
```

#### Estimate Payout

```typescript
const payout = client.utils.estimatePayout(
  marketId,
  outcome,
  amount,
);
// Returns potential payout in USDC
```

## Project Structure

```
trendzap-sdk/
├── src/
│   ├── client.ts              # Main TrendZapClient class
│   ├── modules/
│   │   ├── markets.ts         # Market operations
│   │   ├── positions.ts       # Position management
│   │   ├── metrics.ts         # Oracle data fetching
│   │   └── utils.ts           # Utility functions
│   ├── contracts/
│   │   ├── abis/              # Contract ABIs
│   │   └── addresses.ts       # Deployment addresses
│   ├── types/
│   │   └── index.ts           # TypeScript types
│   └── index.ts               # Main exports
├── examples/
│   ├── create-market.ts
│   ├── place-bet.ts
│   ├── claim-winnings.ts
│   └── fetch-metrics.ts
├── test/
├── package.json
└── README.md
```

## Examples

### Create a Market

```typescript
import { TrendZapClient } from '@trendzap/sdk';

const client = new TrendZapClient({ chain: 'arbitrum' });

const market = await client.markets.create({
  postUrl: 'https://twitter.com/VitalikButerin/status/123456',
  platform: 'twitter',
  metric: 'likes',
  threshold: 50000,
  endTime: Date.now() + 7 * 24 * 60 * 60 * 1000, // 1 week
});
```

### Monitor Market

```typescript
// Subscribe to market updates
client.markets.subscribe(marketId, (update) => {
  console.log('Market update:', update);
});

// Get current odds
const odds = client.utils.calculateProbability(
  market.totalOverStake,
  market.totalUnderStake,
);

console.log(`OVER: ${(odds.over * 100).toFixed(1)}%`);
console.log(`UNDER: ${(odds.under * 100).toFixed(1)}%`);
```

### Batch Operations

```typescript
// Claim winnings from multiple markets
const marketIds = ['1', '2', '3'];
const results = await client.markets.claimBatch(marketIds);
```

## Error Handling

```typescript
import { TrendZapError, MarketNotFoundError } from '@trendzap/sdk';

try {
  await client.markets.bet(marketId, 'OVER', '10');
} catch (error) {
  if (error instanceof MarketNotFoundError) {
    console.error('Market does not exist');
  } else if (error instanceof TrendZapError) {
    console.error('TrendZap error:', error.message);
  }
}
```

## TypeScript Support

The SDK is written in TypeScript and provides full type definitions:

```typescript
import type { 
  Market, 
  Position, 
  Outcome, 
  Platform,
  MetricType 
} from '@trendzap/sdk';
```

## Related Repositories

| Repository | Description |
|------------|-------------|
| [trendzap-contracts](https://github.com/trendzaphq/trendzap-contracts) | Smart contracts |
| [trendzap-app](https://github.com/trendzaphq/trendzap-app) | Frontend dApp |
| [trendzap-oracle](https://github.com/trendzaphq/trendzap-oracle) | Oracle service |

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md).

## License

MIT License - see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Build with TrendZap 🚀</strong>
</p>
