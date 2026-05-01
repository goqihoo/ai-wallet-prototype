"use client"

import { useState } from "react"
import { Search, TrendingUp, TrendingDown, ShieldCheck, Star, Bookmark } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

// Hot tab only shows whitelist tokens (all verified) — prices in USD
const tokens = WHITELIST_TOKENS.map((t, i) => ({
  rank: i + 1,
  symbol: t.symbol,
  name: t.name,
  volume: t.volume,
  priceUSD: t.priceNum,  // Store price in USD for conversion
  change: t.change,
  logo: t.logo,
  verified: true,
}))

function TokenIcon({ symbol, logo }: { symbol: string; logo: string }) {
  return (
    <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-high shrink-0">
      <Image src={logo} alt={symbol} width={40} height={40} className="w-full h-full object-cover" />
    </div>
  )
}



// No preset starred tokens - start empty
const DEFAULT_STARRED: string[] = []

export default function MarketsPage() {
  const { t } = useTranslation()
  const { formatCurrency } = useCurrency()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const [search, setSearch] = useState("")
  const [starred, setStarred] = useState<string[]>(DEFAULT_STARRED)
  const [showStars, setShowStars] = useState(false)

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
    <div className={`h-screen overflow-hidden flex flex-col ${isLightMode ? "bg-background" : "bg-surface-container"}`}>
      <WalletHeader />

      {/* Tabs */}
      <div className="px-5 pb-3 shrink-0 flex items-center gap-3">
        {(["hot", "favorites"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
              activeTab === tab
                ? "bg-primary-container/15 text-primary-container"
                : "text-on-surface-variant"
            }`}
          >
            {tab === "hot" ? t("markets.hot") : t("markets.favorites")}
            {tab === "favorites" && starred.length > 0 && (
              <span className={`ml-1.5 text-xs ${activeTab === "favorites" ? "text-primary-container" : "text-on-surface-variant/50"}`}>
                {starred.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="px-5 pb-3 shrink-0 flex items-center gap-2">
        <div className={`flex-1 flex items-center gap-3 px-4 h-11 rounded-2xl ${isLightMode ? "bg-surface-container-high border border-outline-variant" : "bg-surface-container-high"}`}>
          <Search className="w-4 h-4 text-on-surface-variant shrink-0" />
          <input
            type="text"
            placeholder={t("markets.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant/50 outline-none"
          />
        </div>
        <button
          onClick={() => setShowStars(v => !v)}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
            showStars
              ? "bg-primary-container/15 text-primary-container"
              : "bg-surface-container-high text-on-surface-variant"
          }`}
        >
          <Star className="w-4 h-4" fill={showStars ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Column headers */}
      <div className="px-5 pb-2 shrink-0">
        <div className="flex items-center gap-3">
          {showStars && <div className="w-8 shrink-0" />}
          <span className="flex-1 text-xs text-on-surface-variant">{t("markets.name")} / {t("markets.volume")}</span>
          <span className="text-right text-xs text-on-surface-variant">{t("markets.price")} / {t("markets.change")}</span>
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto px-5 pb-24 min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Star className="w-10 h-10 text-on-surface-variant" />
            <p className="text-sm text-on-surface-variant">
              {activeTab === "favorites" ? t("markets.noFavorites") : t("markets.noResults")}
            </p>
          </div>
        ) : (
          <div className={isLightMode ? "space-y-0" : "space-y-2"}>
            {filtered.map((token) => {
              const isUp = token.change >= 0
              const isStarred = starred.includes(token.symbol)
              return (
                <div
                  key={token.symbol}
                  className={
                    isLightMode
                      ? "flex items-center gap-3 px-1 py-3.5 border-b border-outline-variant/30 last:border-b-0 transition-colors hover:bg-surface-container/40"
                      : "phantom-row flex items-center gap-3"
                  }
                >
                  {/* Star */}
                  {showStars && (
                    <button
                      onClick={() => toggleStar(token.symbol)}
                      className="w-8 h-8 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                    >
                      <Star
                        className="w-4 h-4 transition-colors"
                        fill={isStarred ? "currentColor" : "none"}
                        stroke="currentColor"
                        style={{
                          color: isStarred ? "var(--primary-container)" : "var(--on-surface-variant)"
                        }}
                      />
                    </button>
                  )}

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
                        <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                        {token.verified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-primary-container" strokeWidth={2} />
                        )}
                      </div>
                      <span className="text-xs text-on-surface-variant">Vol {token.volume}</span>
                    </div>

                    {/* Price + change */}
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(token.priceUSD)}</p>
                      <div className={`flex items-center justify-end gap-0.5 ${isUp ? "text-positive" : "text-negative"}`}>
                        {isUp
                          ? <TrendingUp className="w-3 h-3" />
                          : <TrendingDown className="w-3 h-3" />
                        }
                        <span className="text-xs font-medium">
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
