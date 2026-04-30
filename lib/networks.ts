// Supported blockchain networks
export const NETWORKS = [
  {
    id: "ethereum",
    name: "Ethereum",
    symbol: "ETH",
    logo: "/networks/ethereum.png",
    chainId: 1,
    rpcUrl: "https://eth.llamarpc.com",
    explorerUrl: "https://etherscan.io",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    symbol: "ARB",
    logo: "/networks/arbitrum.png",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    explorerUrl: "https://arbiscan.io",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: "optimism",
    name: "Optimism",
    symbol: "OP",
    logo: "/networks/optimism.png",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    explorerUrl: "https://optimistic.etherscan.io",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: "base",
    name: "Base",
    symbol: "BASE",
    logo: "/networks/base.png",
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
  },
  {
    id: "polygon",
    name: "Polygon",
    symbol: "POL",
    logo: "/networks/polygon.png",
    chainId: 137,
    rpcUrl: "https://polygon-rpc.com",
    explorerUrl: "https://polygonscan.com",
    nativeCurrency: {
      name: "POL",
      symbol: "POL",
      decimals: 18,
    },
  },
] as const

export type Network = (typeof NETWORKS)[number]

// Get default network (Base)
export const DEFAULT_NETWORK = NETWORKS.find((n) => n.id === "base")!

// Helper to find network by id
export function getNetworkById(id: string): Network | undefined {
  return NETWORKS.find((n) => n.id === id)
}

// Helper to find network by chainId
export function getNetworkByChainId(chainId: number): Network | undefined {
  return NETWORKS.find((n) => n.chainId === chainId)
}
