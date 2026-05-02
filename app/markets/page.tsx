"use client"

import { useState, useMemo, useEffect } from "react"
import { Star, ChevronUp, ChevronDown, ChevronsUpDown, ShieldCheck } from "lucide-react"
import Link from "next/link"

import Image from "next/image"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { SearchInput } from "@/components/search-input"
import { useCurrency } from "@/lib/currency-context"
import { truncateMiddle } from "@/lib/truncate-middle"
import { WHITELIST_TOKENS, isStablecoin } from "@/lib/whitelist-tokens"

const tokens = WHITELIST_TOKENS
  .filter(t => !isStablecoin(t.symbol))
  .map((t, i) => ({
    rank: i + 1,
    symbol: t.symbol,
    name: t.name,
    logo: t.logo,
    volume: t.volume,
    priceNum: t.priceNum,
    change: t.change,
    verified: true,
  }))

type TabType = "hot" | "favorites"

type SortField = "name" | "volume" | "price" | "change"
type SortDir = "asc" | "desc" | "none"

function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field || sortDir === "none") return <ChevronsUpDown className="w-3 h-3 opacity-40" />
  return sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
}

export default function MarketsPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const { formatCurrency, currencyInfo } = useCurrency()
  const [search, setSearch] = useState("")
  const [sortField, setSortField] = useState<SortField>("volume")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [activeTab, setActiveTab] = useState<TabType>("hot")
  const [favorites, setFavorites] = useState<string[]>([])

  // Load favorites from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("market_favorites")
    if (saved) {
      try {
        setFavorites(JSON.parse(saved))
      } catch {}
    }
  }, [])

  // Save favorites to localStorage
  const toggleFavorite = (symbol: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(symbol)
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
      localStorage.setItem("market_favorites", JSON.stringify(newFavorites))
      return newFavorites
    })
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(d => d === "desc" ? "asc" : d === "asc" ? "none" : "desc")
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  const filtered = useMemo(() => {
    // Filter by tab first
    let base = activeTab === "favorites"
      ? tokens.filter(t => favorites.includes(t.symbol))
      : tokens

    // Then filter by search
    const searched = base.filter(t =>
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
    )
    if (sortDir === "none") return searched
    return [...searched].sort((a, b) => {
      let diff = 0
      if (sortField === "name") diff = a.symbol.localeCompare(b.symbol)
      else if (sortField === "volume") diff = parseFloat(a.volume) - parseFloat(b.volume)
      else if (sortField === "price") diff = a.priceNum - b.priceNum
      else if (sortField === "change") diff = a.change - b.change
      return sortDir === "asc" ? diff : -diff
    })
  }, [search, sortField, sortDir, activeTab, favorites])

  const divider = isLightMode
    ? "border-b border-outline-variant/30"
    : "border-b border-outline-variant/15"

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      <WalletHeader />

      {/* Tabs */}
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

        {/* Search */}
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("markets.searchPlaceholder")}
        />
      </div>

      {/* Column headers */}
      <div className={`px-5 py-2 shrink-0 ${divider}`}>
        <div className="flex items-center gap-4">
          {/* Icon placeholder */}
          <div className="w-9 shrink-0" />

          {/* Name col */}
          <div className="flex-1 min-w-0 text-left text-xs text-on-surface-variant font-medium">
            {t("markets.name")}
          </div>

          {/* Price col */}
          <button
            onClick={() => handleSort("price")}
            className="w-24 shrink-0 flex items-center justify-end gap-0.5 text-xs text-on-surface-variant font-medium"
          >
            {t("markets.price")} <span className="text-on-surface-variant/60 text-xs">({currencyInfo.symbol})</span>
            <SortIcon field="price" sortField={sortField} sortDir={sortDir} />
          </button>

          {/* Change col */}
          <button
            onClick={() => handleSort("change")}
            className="w-20 shrink-0 flex items-center justify-end gap-0.5 text-xs text-on-surface-variant font-medium"
          >
            {t("markets.change")}
            <SortIcon field="change" sortField={sortField} sortDir={sortDir} />
          </button>
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto pb-24 min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Star className={`w-10 h-10 text-on-surface-variant ${activeTab === "favorites" ? "fill-on-surface-variant/20" : ""}`} />
            <p className="text-sm text-on-surface-variant">
              {activeTab === "favorites" ? t("markets.noFavorites") : t("markets.noResults")}
            </p>
          </div>
        ) : (
          <div>
              {filtered.map((token) => {
              const isUp = token.change >= 0
              const isFavorite = favorites.includes(token.symbol)
              return (
                <div key={token.symbol} className={`${divider} last:border-b-0`}>
                  <div className={`flex items-center gap-3 px-5 py-4 transition-colors ${isLightMode ? "hover:bg-surface-container/60" : "hover:bg-surface-container-high/40"}`}>
                    {/* Favorite button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFavorite(token.symbol)
                      }}
                      className="shrink-0 p-1 -ml-1 active:scale-90 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          isFavorite
                            ? "fill-amber-400 text-amber-400"
                            : "text-on-surface-variant/40"
                        }`}
                      />
                    </button>

                    <Link
                      href={`/token/${token.symbol}`}
                      prefetch={true}
                      className="flex-1 flex items-center gap-3 active:opacity-70"
                    >
                      {/* Token icon */}
                      {token.logo ? (
                        <Image
                          src={token.logo}
                          alt={token.symbol}
                          width={36}
                          height={36}
                          className="w-9 h-9 shrink-0 rounded-full"
                        />
                      ) : (
                        <div className="w-9 h-9 shrink-0 rounded-full bg-surface-container-highest flex items-center justify-center text-sm font-bold text-on-surface-variant">
                          {token.symbol.charAt(0)}
                        </div>
                      )}

                      {/* Name + Full Name */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-sm font-medium text-foreground">{token.symbol}</span>
                          {token.verified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 flex-shrink-0" strokeWidth={1.5} />
                          )}
                        </div>
                        <span className="text-xs text-on-surface-variant block truncate" title={token.name}>
                          {truncateMiddle(token.name, 28)}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="w-24 shrink-0 text-right">
                        <p className="text-sm font-medium text-foreground">
                          {formatCurrency(token.priceNum, { showSymbol: false })}
                        </p>
                      </div>

                      {/* Change badge */}
                      <div className="w-20 shrink-0 flex justify-end">
                        <span
                          className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-sm font-semibold"
                          style={{
                            color: isUp ? "var(--color-positive)" : "var(--color-negative)",
                            backgroundColor: isUp ? "var(--color-positive-bg)" : "var(--color-negative-bg)"
                          }}
                        >
                          {isUp ? "+" : ""}{token.change.toFixed(2)}%
                        </span>
                      </div>
                    </Link>
                  </div>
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
