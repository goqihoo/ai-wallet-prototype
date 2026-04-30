"use client"

import { useState } from "react"
import { Search, TrendingUp, TrendingDown, ShieldCheck, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

// Hot tab only shows whitelist tokens (all verified)
const tokens = WHITELIST_TOKENS.map((t, i) => ({
  rank: i + 1,
  symbol: t.symbol,
  name: t.name,
  volume: t.volume,
  price: t.price,
  change: t.change,
  logo: t.logo,
  verified: true,
}))

function TokenIcon({ symbol, logo }: { symbol: string; logo: string }) {
  return (
    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#211e27] shrink-0">
      <Image src={logo} alt={symbol} width={40} height={40} className="w-full h-full object-cover" />
    </div>
  )
}



// No preset starred tokens - start empty
const DEFAULT_STARRED: string[] = []

export default function MarketsPage() {
  const { t } = useTranslation()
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

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      <WalletHeader />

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
            {tab === "hot" ? t("markets.hot") : t("markets.favorites")}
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
            placeholder={t("markets.searchPlaceholder")}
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
          <span className="flex-1 text-[12px] text-[#494454]">{t("markets.name")} / {t("markets.volume")}</span>
          <span className="text-right text-[12px] text-[#494454]">{t("markets.price")} / {t("markets.change")}</span>
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Star className="w-10 h-10 text-[#2c2832]" />
            <p className="text-[14px] text-[#494454]">
              {activeTab === "favorites" ? t("markets.noFavorites") : t("markets.noResults")}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((token) => {
              const isUp = token.change >= 0
              const isStarred = starred.includes(token.symbol)
              return (
                <div
                  key={token.symbol}
                  className="flex items-center gap-3 px-4 py-3.5 bg-[#211e27] border border-[#2c2832] rounded-[16px] hover:border-[#494454] transition-colors"
                >
                  {/* Star */}
                  <button
                    onClick={() => toggleStar(token.symbol)}
                    className="w-8 h-8 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                  >
                  {/* Row (tappable) */}
                  <Link
                    href={`/token/${token.symbol}`}
                    prefetch={true}
                    className="flex-1 flex items-center gap-3 active:opacity-70 transition-opacity"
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
                  <Link
                    href={`/token/${token.symbol}`}
                    prefetch={true}
                    className="flex-1 flex items-center gap-3 active:opacity-70 transition-opacity"
                  >
                    <TokenIcon symbol={token.symbol} logo={token.logo} />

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
                  </Link>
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
