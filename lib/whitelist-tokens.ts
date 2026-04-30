// Whitelist token definitions - Base chain verified tokens
export const WHITELIST_TOKENS = [
  {
    symbol: "USDC",
    name: "USD Coin",
    logo: "/tokens/usdc.png",
    price: "$1.00",
    change: -0.01,
    volume: "$468.82M",
  },
  {
    symbol: "WETH",
    name: "Wrapped Ether",
    logo: "/tokens/weth.png",
    price: "$2,084.77",
    change: +0.13,
    volume: "$319.41M",
  },
  {
    symbol: "cbBTC",
    name: "Coinbase Wrapped BTC",
    logo: "/tokens/cbbtc.png",
    price: "$71,128.00",
    change: -1.80,
    volume: "$21.63M",
  },
  {
    symbol: "AERO",
    name: "Aerodrome Finance",
    logo: "/tokens/aero.png",
    price: "$0.872",
    change: +2.14,
    volume: "$18.22M",
  },
  {
    symbol: "BRETT",
    name: "Brett",
    logo: "/tokens/brett.png",
    price: "$0.0921",
    change: +5.32,
    volume: "$12.44M",
  },
  {
    symbol: "VIRTUAL",
    name: "Virtuals Protocol",
    logo: "/tokens/virtual.png",
    price: "$1.83",
    change: +3.71,
    volume: "$9.81M",
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    logo: "/tokens/link.png",
    price: "$9.25",
    change: +0.05,
    volume: "$14.11M",
  },
  {
    symbol: "AAVE",
    name: "Aave",
    logo: "/tokens/aave.png",
    price: "$172.40",
    change: -0.88,
    volume: "$8.53M",
  },
  {
    symbol: "UNI",
    name: "Uniswap",
    logo: "/tokens/uni.png",
    price: "$6.77",
    change: -1.32,
    volume: "$558.57M",
  },
  {
    symbol: "DAI",
    name: "Dai",
    logo: "/tokens/dai.png",
    price: "$1.00",
    change: -0.01,
    volume: "$11.23M",
  },
] as const

export type WhitelistToken = (typeof WHITELIST_TOKENS)[number]

export const WHITELIST_SYMBOLS = WHITELIST_TOKENS.map((t) => t.symbol)

export function isWhitelisted(symbol: string) {
  return WHITELIST_SYMBOLS.includes(symbol as any)
}
