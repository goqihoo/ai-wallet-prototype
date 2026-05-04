export const EXPLORE_GROUPS = [
  {
    id: "rwa",
    labelKey: "explore.realWorldAssets",
    tokens: [
      { symbol: "PAXG", tag: "Gold", description: { en: "Backed by real gold bars", "zh-CN": "由实物黄金支持" } },
      { symbol: "USDY", tag: "US Treasury", description: { en: "Earn 4–5% yield on your dollars", "zh-CN": "美元收益约4–5%" } },
    ],
  },
  {
    id: "bluechip",
    labelKey: "explore.blueChipCrypto",
    tokens: [
      { symbol: "ETH", tag: undefined, description: { en: "Leading smart contract platform", "zh-CN": "领先的智能合约平台" } },
      { symbol: "cbBTC", tag: undefined, description: { en: "Bitcoin on Base chain", "zh-CN": "Base链上的比特币" } },
    ],
  },
  {
    id: "defi",
    labelKey: "explore.defiBlueChip",
    tokens: [
      { symbol: "AAVE", tag: undefined, description: { en: "DeFi lending protocol", "zh-CN": "DeFi借贷协议" } },
      { symbol: "LINK", tag: undefined, description: { en: "DeFi oracle protocol", "zh-CN": "DeFi预言机协议" } },
      { symbol: "UNI", tag: undefined, description: { en: "Leading DEX protocol", "zh-CN": "领先的DEX协议" } },
    ],
  },
] as const
