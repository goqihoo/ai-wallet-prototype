"use client"

import { useState } from "react"
import { Search, TrendingUp, TrendingDown, ShieldCheck, Star, ChevronLeft } from "lucide-react"

import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useRouter } from "next/navigation"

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



// Preset a few starred tokens for demo purposes
const DEFAULT_STARRED = ["ETH", "SOL"]

export default function MarketsPage() {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [starred, setStarred] = useState<string[]>(DEFAULT_STARRED)

  // Default to "favorites" tab if there are starred tokens, else "hot"
  const [activeTab, setActiveTab] = useState<"hot" | "favorites">(
    DEFAULT_STARRED.length > 0 ? "favorites" : "hot"
  )

  const listSource = activeTab === "favorites"
    ? tokens.filter((t) => starred.includes(t.symbol))
    : tokens

  const filtered = listSource.filter(
    (t) =>
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
  )

  function toggleStar(symbol: string) {
    setStarred((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    )
  }

  function handleBack() {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push("/home")
    }
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      <WalletHeader />

      {/* Back button row */}
      <div className="px-5 pb-2 shrink-0">
        <button
          onClick={handleBack}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-5 pb-3 shrink-0 flex items-center gap-3">
        {(["hot", "favorites"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-full text-[14px] font-semibold transition-all ${
              activeTab === tab
                ? "bg-[#a078ff]/20 text-[#a078ff]"
                : "text-[#958ea0]"
            }`}
          >
            {tab === "hot" ? "热门" : "收藏"}
            {tab === "favorites" && starred.length > 0 && (
              <span className={`ml-1.5 text-[12px] ${activeTab === "favorites" ? "text-[#a078ff]" : "text-[#494454]"}`}>
                {starred.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="px-5 pb-3 shrink-0">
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
        <div className="flex items-center gap-3">
          <div className="w-8 shrink-0" />
          <span className="flex-1 text-[12px] text-[#494454]">名称 / 24H成交额</span>
          <span className="text-right text-[12px] text-[#494454]">价格 / 涨跌幅</span>
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Star className="w-10 h-10 text-[#2c2832]" />
            <p className="text-[14px] text-[#494454]">
              {activeTab === "favorites" ? "暂无收藏，点击代币旁的星标收藏" : "未找到相关代币"}
            </p>
          </div>
        ) : (
          <div className="space-y-0">
            {filtered.map((token) => {
              const isUp = token.change >= 0
              const isStarred = starred.includes(token.symbol)
              return (
                <div
                  key={token.symbol}
                  className="flex items-center gap-3 py-3.5 border-b border-[#1e1b24]"
                >
                  {/* Star */}
                  <button
                    onClick={() => toggleStar(token.symbol)}
                    className="w-8 h-8 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                  >
                    <Star
                      className="w-4 h-4 transition-colors"
                      fill={isStarred ? "#a078ff" : "none"}
                      stroke={isStarred ? "#a078ff" : "#494454"}
                    />
                  </button>

                  {/* Row (tappable) */}
                  <button
                    onClick={() => router.push(`/token/${token.symbol}`)}
                    className="flex-1 flex items-center gap-3 active:opacity-70 transition-opacity"
                  >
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
                </div>
              )
            })}
          </div>
        )}
      </div>

      <BottomNav active="markets" />
    </div>
  )
}
