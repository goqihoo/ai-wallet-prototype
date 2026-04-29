"use client"

import { useState } from "react"
import { Search, ChevronDown, TrendingUp, TrendingDown, ShieldCheck } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"

const tokens = [
  { rank: 1,  symbol: "ETH",   name: "Ethereum",     volume: "$619.62M", price: "$2,084.77", change: +0.13,  verified: true },
  { rank: 2,  symbol: "UNI",   name: "Uniswap",      volume: "$558.57M", price: "$6.77",     change: -1.32,  verified: true },
  { rank: 3,  symbol: "USDC",  name: "USD Coin",      volume: "$468.82M", price: "$1.00",     change: -0.01,  verified: true },
  { rank: 4,  symbol: "WBTC",  name: "Wrapped BTC",  volume: "$149.40M", price: "$70,909.00",change: -1.65,  verified: false },
  { rank: 5,  symbol: "USDE",  name: "USD Ethena",   volume: "$31.77M",  price: "$0.999",    change: -0.01,  verified: false },
  { rank: 6,  symbol: "CBTC",  name: "Coinbase BTC", volume: "$21.63M",  price: "$71,128.00",change: -1.80,  verified: false },
  { rank: 7,  symbol: "XAUT",  name: "Tether Gold",  volume: "$15.41M",  price: "$5,102.05", change: -0.94,  verified: false },
  { rank: 8,  symbol: "LINK",  name: "Chainlink",    volume: "$14.11M",  price: "$9.25",     change: +0.05,  verified: false },
  { rank: 9,  symbol: "DAI",   name: "Dai",          volume: "$11.23M",  price: "$1.00",     change: -0.01,  verified: false },
  { rank: 10, symbol: "PAXG",  name: "PAX Gold",     volume: "$9.41M",   price: "$5,141.68", change: -1.03,  verified: false },
  { rank: 11, symbol: "SOL",   name: "Solana",       volume: "$822.15M", price: "$145.22",   change: +4.52,  verified: false },
  { rank: 12, symbol: "ADA",   name: "Cardano",      volume: "$201.44M", price: "$0.45",     change: -2.11,  verified: false },
]

// Token icon colors per symbol
const iconColors: Record<string, { bg: string; text: string }> = {
  ETH:  { bg: "#2c2a4a", text: "#7b7fd4" },
  UNI:  { bg: "#2e1f3a", text: "#ff007a" },
  USDC: { bg: "#1a2e3a", text: "#2775ca" },
  WBTC: { bg: "#3a2a1a", text: "#f7931a" },
  USDE: { bg: "#1f2e2e", text: "#4ecdc4" },
  CBTC: { bg: "#1a1f3a", text: "#0052ff" },
  XAUT: { bg: "#2e2a1a", text: "#e8c700" },
  LINK: { bg: "#1a2a3a", text: "#2a5ada" },
  DAI:  { bg: "#2e2a1a", text: "#f5ac37" },
  PAXG: { bg: "#1f2a1f", text: "#70b43e" },
  SOL:  { bg: "#1a2a2e", text: "#9945ff" },
  ADA:  { bg: "#1a2a3e", text: "#0d1e4c" },
}

function TokenIcon({ symbol }: { symbol: string }) {
  const colors = iconColors[symbol] ?? { bg: "#2c2832", text: "#a078ff" }
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {symbol.slice(0, 2)}
    </div>
  )
}



export default function MarketsPage() {
  const [search, setSearch] = useState("")
  const [currency, setCurrency] = useState("USDT")

  const filtered = tokens.filter(
    (t) =>
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      <WalletHeader />
      {/* Page title */}
      <div className="px-5 pb-3 flex items-center justify-between shrink-0">
        <h1 className="text-[22px] font-bold text-[#e7e0ed] tracking-tight">行情</h1>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#211e27] border border-[#494454]">
          <span className="text-[14px] font-medium text-[#e7e0ed]">{currency}</span>
          <ChevronDown className="w-4 h-4 text-[#958ea0]" />
        </button>
      </div>

      {/* Search */}
      <div className="px-5 pb-4 shrink-0">
        <div className="flex items-center gap-3 px-4 h-11 rounded-[12px] bg-[#211e27] border border-[#2c2832]">
          <Search className="w-4 h-4 text-[#958ea0] shrink-0" />
          <input
            type="text"
            placeholder="搜索代币名称"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-[14px] text-[#e7e0ed] placeholder-[#494454] outline-none"
          />
        </div>
      </div>

      {/* Column headers */}
      <div className="px-5 pb-2 shrink-0">
        <div className="flex items-center">
          <span className="w-7 text-[12px] text-[#494454]">#</span>
          <span className="flex-1 text-[12px] text-[#494454]">名称 / 24H成交额</span>
          <span className="text-right text-[12px] text-[#494454]">价格 / 涨跌幅</span>
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 min-h-0">
        <div className="space-y-0">
          {filtered.map((token) => {
            const isUp = token.change >= 0
            return (
              <button
                key={token.symbol}
                className="w-full flex items-center gap-3 py-3.5 border-b border-[#1e1b24] active:bg-[#211e27] transition-colors"
              >
                {/* Rank */}
                <span className="w-7 text-[13px] text-[#494454] text-left shrink-0">{token.rank}</span>

                {/* Icon */}
                <TokenIcon symbol={token.symbol} />

                {/* Name + volume */}
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[15px] font-semibold text-[#e7e0ed]">{token.symbol}</span>
                    {token.verified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-[#a078ff]" strokeWidth={2} />
                    )}
                  </div>
                  <span className="text-[12px] text-[#494454]">Vol {token.volume}</span>
                </div>

                {/* Price + change */}
                <div className="text-right shrink-0">
                  <p className="text-[15px] font-semibold text-[#e7e0ed]">{token.price}</p>
                  <div className={`flex items-center justify-end gap-0.5 ${isUp ? "text-[#30a46c]" : "text-[#e5484d]"}`}>
                    {isUp
                      ? <TrendingUp className="w-3 h-3" />
                      : <TrendingDown className="w-3 h-3" />
                    }
                    <span className="text-[12px] font-medium">
                      {isUp ? "+" : ""}{token.change.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom Tab Bar */}
      <BottomNav active="markets" />
    </div>
  )
}
