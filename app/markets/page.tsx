"use client"

import { useState, useMemo } from "react"
import { Star, ChevronUp, ChevronDown, ChevronsUpDown, ShieldCheck } from "lucide-react"
import Link from "next/link"

import Image from "next/image"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { SearchInput } from "@/components/search-input"
import { useCurrency } from "@/lib/currency-context"
import { formatVolume } from "@/lib/format-volume"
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
    priceUSD: t.priceNum,
    change: t.change,
    verified: true,
  }))

type SortField = "name" | "volume" | "price" | "change"
type SortDir = "asc" | "desc" | "none"

function SortIcon({ field, sortField, sortDir }: { field: SortField; sortField: SortField; sortDir: SortDir }) {
  if (sortField !== field || sortDir === "none") return <ChevronsUpDown className="w-3 h-3 opacity-40" />
  return sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
}

const DEFAULT_STARRED: string[] = []

export default function MarketsPage() {
  const { t, language } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const { formatCurrency, currencyInfo } = useCurrency()
  const [search, setSearch] = useState("")
  const [starred, setStarred] = useState<string[]>(DEFAULT_STARRED)
  const [activeTab, setActiveTab] = useState<"hot" | "favorites">("hot")
  const [sortField, setSortField] = useState<SortField>("volume")
  const [sortDir, setSortDir] = useState<SortDir>("desc")

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(d => d === "desc" ? "asc" : d === "asc" ? "none" : "desc")
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  function toggleStar(symbol: string) {
    setStarred(prev =>
      prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol]
    )
  }

  const filtered = useMemo(() => {
    const source = activeTab === "favorites"
      ? tokens.filter(t => starred.includes(t.symbol))
      : tokens

    const searched = source.filter(t =>
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
    )

    if (sortDir === "none") return searched

    return [...searched].sort((a, b) => {
      let diff = 0
      if (sortField === "name") diff = a.symbol.localeCompare(b.symbol)
      else if (sortField === "volume") diff = parseFloat(a.volume) - parseFloat(b.volume)
      else if (sortField === "price") diff = a.priceUSD - b.priceUSD
      else if (sortField === "change") diff = a.change - b.change
      return sortDir === "asc" ? diff : -diff
    })
  }, [search, starred, activeTab, sortField, sortDir])

  const divider = isLightMode
    ? "border-b border-outline-variant/30"
    : "border-b border-outline-variant/15"

  return (
    <div className={`h-screen overflow-hidden flex flex-col ${isLightMode ? "bg-background" : "bg-background"}`}>
      <WalletHeader />

      {/* Search */}
      <div className="px-5 pb-3 shrink-0">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("markets.searchPlaceholder")}
        />
      </div>

      {/* Tabs */}
      <div className="px-5 pb-3 shrink-0 flex items-center justify-between gap-3">
        {/* Tab buttons */}
        <div className="flex items-center gap-3">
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

        {/* Star button */}
        <button
          onClick={() => setActiveTab(activeTab === "favorites" ? "hot" : "favorites")}
          className="w-9 h-9 flex items-center justify-center shrink-0 transition-transform active:scale-90 rounded-full hover:bg-surface-container-high"
        >
          <Star
            className="w-5 h-5 transition-colors"
            strokeWidth={1.8}
            style={{
              fill: starred.length > 0 ? "var(--color-warning)" : "transparent",
              color: starred.length > 0 ? "var(--color-warning)" : "var(--on-surface-variant)",
            }}
          />
        </button>
      </div>

      {/* Column headers */}
      <div className={`px-5 py-2 shrink-0 ${divider}`}>
        <div className="flex items-center gap-2">
          {/* Name col */}
          <div className="flex-1 flex items-center gap-3">
            <button
              onClick={() => handleSort("name")}
              className="flex items-center gap-0.5 text-xs text-on-surface-variant font-medium"
            >
              {t("markets.name")}
              <SortIcon field="name" sortField={sortField} sortDir={sortDir} />
            </button>
          </div>

          {/* Price col */}
          <button
            onClick={() => handleSort("price")}
            className="w-28 flex items-center justify-end gap-0.5 text-xs text-on-surface-variant font-medium"
          >
            {t("markets.price")} <span className="text-on-surface-variant/60 text-xs">({currencyInfo.symbol})</span>
            <SortIcon field="price" sortField={sortField} sortDir={sortDir} />
          </button>

          {/* Change col */}
          <button
            onClick={() => handleSort("change")}
            className="w-20 flex items-center justify-end gap-0.5 text-xs text-on-surface-variant font-medium"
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
            <Star className="w-10 h-10 text-on-surface-variant" />
            <p className="text-sm text-on-surface-variant">
              {activeTab === "favorites" ? t("markets.noFavorites") : t("markets.noResults")}
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((token) => {
              const isUp = token.change >= 0
              const isStarred = starred.includes(token.symbol)
              return (
                <div key={token.symbol} className={`${divider} last:border-b-0`}>
                  <Link
                    href={`/token/${token.symbol}`}
                    prefetch={true}
                    className={`flex items-center gap-4 px-5 py-4 transition-colors active:opacity-70 ${isLightMode ? "hover:bg-surface-container/60" : "hover:bg-surface-container-high/40"}`}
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
                    <div className="w-24 text-right shrink-0">
                      <p className="text-sm font-medium text-foreground">
                        {formatCurrency(token.priceUSD, { showSymbol: false })}
                      </p>
                    </div>

                    {/* Change badge */}
                    <div className="w-20 flex justify-end shrink-0">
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
                    <div className="w-24 text-right shrink-0">
                      <p className="text-sm font-medium text-foreground">
                        {formatCurrency(token.priceUSD, { showSymbol: false })}
                      </p>
                    </div>

                    {/* Change badge */}
                    <div className="w-20 flex justify-end shrink-0">
                      <span
                        className={`inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-sm font-semibold`}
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
              )
            })}
          </div>
        )}
      </div>

      <BottomNav active="markets" />
    </div>
  )
}
