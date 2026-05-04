// Map of token symbols to their translation keys for tag and description
export const TOKEN_TRANSLATION_KEYS: Record<string, { tagKey?: string; descriptionKey: string }> = {
  USDC: { tagKey: "explore.usdcTag", descriptionKey: "explore.usdc" },
  USDT: { tagKey: "explore.usdtTag", descriptionKey: "explore.usdt" },
  PAXG: { tagKey: "explore.paxgTag", descriptionKey: "explore.paxg" },
  USDY: { tagKey: "explore.usdyTag", descriptionKey: "explore.usdy" },
  ETH: { tagKey: "explore.ethTag", descriptionKey: "explore.eth" },
  cbBTC: { tagKey: "explore.cbbtcTag", descriptionKey: "explore.cbbtc" },
  AAVE: { descriptionKey: "explore.aave" },
  LINK: { descriptionKey: "explore.link" },
  UNI: { descriptionKey: "explore.uni" },
}

export const EXPLORE_GROUPS = [
  {
    id: "rwa",
    labelKey: "explore.realWorldAssets",
    tokens: [
      { symbol: "PAXG", tagKey: "explore.paxgTag", descriptionKey: "explore.paxg" },
      { symbol: "USDY", tagKey: "explore.usdyTag", descriptionKey: "explore.usdy" },
    ],
  },
  {
    id: "bluechip",
    labelKey: "explore.blueChipCrypto",
    tokens: [
      { symbol: "ETH", tagKey: "explore.ethTag", descriptionKey: "explore.eth" },
      { symbol: "cbBTC", tagKey: "explore.cbbtcTag", descriptionKey: "explore.cbbtc" },
    ],
  },
  {
    id: "defi",
    labelKey: "explore.defiBlueChip",
    tokens: [
      { symbol: "AAVE", tagKey: undefined, descriptionKey: "explore.aave" },
      { symbol: "LINK", tagKey: undefined, descriptionKey: "explore.link" },
      { symbol: "UNI", tagKey: undefined, descriptionKey: "explore.uni" },
    ],
  },
] as const
