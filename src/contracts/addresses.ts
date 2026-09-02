/**
 * Deployed contract addresses.
 *
 * NOTE: this SDK is a work in progress and is marked `private` in package.json.
 * It previously declared only `arbitrum` and `arbitrum-sepolia` networks with every
 * address set to the zero address, while the platform runs on Avalanche — so any
 * consumer would have called the zero address on the wrong chain.
 *
 * Mainnet values below are from trendzap-contracts/deployments/DEPLOYMENTS.md.
 */
export const ADDRESSES = {
  avalanche: {
    chainId: 43114,
    viralityMarket: '0xbB898682B2BbD8cF19c33179b783ed172168BB6d' as `0x${string}`,
    marketFactory: '0x55Ed74dFD27E16bd69decf473b524379A588a427' as `0x${string}`,
    viralityPositions: '0x837dD8Ce4E3CDd4d408d3B5D83998B110632bEaE' as `0x${string}`,
    settlementToken: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E' as `0x${string}`, // native USDC
    treasury: '0xd84e458e84AD7d16F436c1e2e34e8A2eE462d5B9' as `0x${string}`,
  },
  'avalanche-fuji': {
    chainId: 43113,
    viralityMarket: '0xCA2Fc8C0363B0bF26C602A17B403cEaD2322EFe1' as `0x${string}`,
    marketFactory: '0xC1BA091eDD50AD9106f1F4B47C9Fb373602aF0BD' as `0x${string}`,
    viralityPositions: '0x0fE424b731bfAe1a15574016887Cf2d28707275D' as `0x${string}`,
    settlementToken: '0x5425890298aed601595a70AB815c96711a31Bc65' as `0x${string}`,
    treasury: '0x05394029EA22767D2283bcd0bE03B13353781212' as `0x${string}`,
  },
} as const;

export type SupportedNetwork = keyof typeof ADDRESSES;
