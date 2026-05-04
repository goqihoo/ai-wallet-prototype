"use client"

import { useState, useMemo, useEffect } from "react"
import { Star } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { SearchInput } from "@/components/search-input"
import { useCurrency } from "@/lib/currency-context"
import { useWallet } from "@/lib/wallet-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { EXPLORE_GROUPS } from "@/lib/explore-groups"
import { MarketTokenCard } from "@/components/market-token-card"
import { FavoriteRow } from "@/components/favorite-row"

// ─── Explore groups ───────────────────────────────────────────────────────────

const getTokenData = (symbol: string) => WHITELIST_TOKENS.find((t) => t.symbol === symbol) ?? null

// ─── Token Card ───────────────────────────────────────────────────────────────

// Removed: TokenCard component moved to components/market-token-card.tsx

// ─── Favorites list row ───────────────────────────────────────────────────────

// Removed: FavoriteRow component moved to components/favorite-row.tsx

// ─── Page ─────────────────────────────────────────────────────────────────────

type TabType = "hot" | "favorites"

export default function MarketsPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const { formatCurrency } = useCurrency()
  const { tokenBalances } = useWallet()

  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<TabType>("hot")
  const [favorites, setFavorites] = useState<string[]>([])

  // Load favorites from localStorage and auto-add tokens with balance
  useEffect(() => {
    try {
      const saved = localStorage.getItem("market_favorites")
      let favoriteList = saved ? JSON.parse(saved) : []
      
      // Auto-add tokens that have balance
      const tokensWithBalance = Object.keys(tokenBalances)
      const mergedFavorites = Array.from(new Set([...favoriteList, ...tokensWithBalance]))
      
      setFavorites(mergedFavorites)
      localStorage.setItem("market_favorites", JSON.stringify(mergedFavorites))
    } catch {}
  }, [tokenBalances])

  const toggleFavorite = (symbol: string) => {
    setFavorites((prev) => {
      const next = prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
      localStorage.setItem("market_favorites", JSON.stringify(next))
      return next
    })
  }

  // Filter groups by search
  const filteredGroups = useMemo(() => {
    if (!search) return EXPLORE_GROUPS

    const q = search.toLowerCase()
    return EXPLORE_GROUPS.map((group) => ({
      ...group,
      tokens: group.tokens.filter((tok) => {
        const data = getTokenData(tok.symbol)
        return (
          tok.symbol.toLowerCase().includes(q) ||
          data?.name.toLowerCase().includes(q) ||
          tok.description.en.toLowerCase().includes(q)
        )
      }),
    })).filter((g) => g.tokens.length > 0)
  }, [search])

  const cardProps = { isLightMode, onToggleFavorite: toggleFavorite, formatCurrency }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      <WalletHeader />

      {/* Tabs + search */}
      <div className="px-5 pb-3 shrink-0">
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setActiveTab("hot")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === "hot"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            {t("markets.hot")}
          </button>
          <button
            onClick={() => setActiveTab("favorites")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === "favorites"
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${activeTab === "favorites" ? "fill-current" : ""}`} />
            {t("markets.favorites")}
          </button>
        </div>

        <SearchInput value={search} onChange={setSearch} placeholder={t("markets.searchPlaceholder")} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24 min-h-0">
        {activeTab === "hot" ? (
          filteredGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-20 gap-3">
              <p className="text-sm text-on-surface-variant">{t("markets.noResults")}</p>
            </div>
          ) : (
            <div className="py-1 space-y-6">
              {filteredGroups.map((group) => (
                <section key={group.id}>
                  {/* Group header */}
                  <div className="px-5 mb-3">
                    <h2 className="text-sm font-semibold text-foreground">
                      {t(group.labelKey as any)}
                    </h2>
                  </div>

                  {/* Card grid */}
                  <div className="grid grid-cols-2 gap-3 px-5">
                    {group.tokens.map((tok) => (
                      <MarketTokenCard
                        key={tok.symbol}
                        symbol={tok.symbol}
                        tagKey={tok.tagKey}
                        descriptionKey={tok.descriptionKey}
                        isFavorite={favorites.includes(tok.symbol)}
                        isLightMode={isLightMode}
                        onToggleFavorite={toggleFavorite}
                        formatCurrency={formatCurrency}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20 gap-3">
            <Star className="w-12 h-12 text-on-surface-variant/20 fill-on-surface-variant/10" />
            <p className="text-sm text-on-surface-variant">{t("markets.noFavorites")}</p>
          </div>
        ) : (
          <div>
            {favorites.map((symbol) => (
              <FavoriteRow
                key={symbol}
                symbol={symbol}
                isLightMode={isLightMode}
                onToggleFavorite={toggleFavorite}
                formatCurrency={formatCurrency}
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav active="markets" />
    </div>
  )
}
