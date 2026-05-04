"use client"

import { useState, useMemo, useEffect } from "react"
import { Star, ShieldCheck, TrendingUp, TrendingDown, ChevronRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { SearchInput } from "@/components/search-input"
import { useCurrency } from "@/lib/currency-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

// ─── Explore groups ───────────────────────────────────────────────────────────

const EXPLORE_GROUPS = [
  {
    id: "stable",
    labelKey: "explore.stableAssets",
    emoji: "🏦",
    tokens: [
      { symbol: "USDC", description: { en: "USD-backed stablecoin by Circle", "zh-CN": "Circle发行的美元稳定币" } },
      { symbol: "USDT", description: { en: "Most widely used stablecoin", "zh-CN": "使用最广泛的稳定币" } },
    ],
  },
  {
    id: "rwa",
    labelKey: "explore.realWorldAssets",
    emoji: "🏛️",
    tokens: [
      { symbol: "PAXG", tag: "Gold", description: { en: "Backed by real gold bars", "zh-CN": "由实物黄金支持" } },
      { symbol: "USDY", tag: "US Treasury", description: { en: "Earn 4–5% yield on your dollars", "zh-CN": "美元收益约4–5%" } },
    ],
  },
  {
    id: "bluechip",
    labelKey: "explore.blueChipCrypto",
    emoji: "💎",
    tokens: [
      { symbol: "ETH", description: { en: "Leading smart contract platform", "zh-CN": "领先的智能合约平台" } },
      { symbol: "cbBTC", description: { en: "Bitcoin on Base chain", "zh-CN": "Base链上的比特币" } },
    ],
  },
  {
    id: "defi",
    labelKey: "explore.defiBlueChip",
    emoji: "⚡",
    tokens: [
      { symbol: "AAVE", description: { en: "DeFi lending protocol", "zh-CN": "DeFi借贷协议" } },
      { symbol: "LINK", description: { en: "DeFi oracle protocol", "zh-CN": "DeFi预言机协议" } },
      { symbol: "UNI", description: { en: "Leading DEX protocol", "zh-CN": "领先的DEX协议" } },
    ],
  },
] as const

type GroupId = (typeof EXPLORE_GROUPS)[number]["id"]

const getTokenData = (symbol: string) => WHITELIST_TOKENS.find((t) => t.symbol === symbol) ?? null

// ─── Token Card ───────────────────────────────────────────────────────────────

function TokenCard({
  symbol,
  tag,
  description,
  isLightMode,
  isFavorite,
  onToggleFavorite,
  formatCurrency,
}: {
  symbol: string
  tag?: string
  description: { en: string; "zh-CN": string }
  isLightMode: boolean
  isFavorite: boolean
  onToggleFavorite: (symbol: string) => void
  formatCurrency: (n: number, opts?: { showSymbol?: boolean }) => string
}) {
  const token = getTokenData(symbol)
  if (!token) return null

  const isUp = token.change >= 0

  return (
    <Link
      href={`/token/${symbol}`}
      prefetch
      className={`relative flex flex-col rounded-2xl p-4 transition-all active:scale-95 shrink-0 w-44 ${
        isLightMode
          ? "bg-surface-container/70 border border-outline-variant/20"
          : "bg-surface-container-high/40 border border-outline-variant/10"
      }`}
    >
      {/* Favorite star */}
      <button
        onClickCapture={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onToggleFavorite(symbol)
        }}
        className="absolute top-3 right-3 p-0.5 rounded-full"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Star
          className={`w-3.5 h-3.5 transition-colors ${
            isFavorite ? "text-amber-400 fill-amber-400" : "text-on-surface-variant/30"
          }`}
        />
      </button>

      {/* Icon */}
      <div className="mb-3">
        {token.logo ? (
          <Image
            src={token.logo}
            alt={symbol}
            width={44}
            height={44}
            className="w-11 h-11 rounded-full"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-primary-container flex items-center justify-center text-base font-bold text-on-primary-container">
            {symbol.charAt(0)}
          </div>
        )}
      </div>

      {/* Symbol + tag row */}
      <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
        <span className="text-sm font-semibold text-foreground leading-none">{symbol}</span>
        <ShieldCheck className="w-3 h-3 text-on-surface-variant/35 shrink-0" strokeWidth={1.5} />
        {tag && (
          <span className="px-1.5 py-0.5 text-[9px] font-semibold tracking-wide rounded-md bg-primary-container/60 text-on-primary-container">
            {tag}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-[11px] text-on-surface-variant leading-snug mb-3 line-clamp-2 flex-1">
        {description.en}
      </p>

      {/* Price + change */}
      <div className="mt-auto">
        <p className="text-sm font-semibold text-foreground mb-1">
          {formatCurrency(token.priceNum, { showSymbol: true })}
        </p>
        <span
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold"
          style={{
            color: isUp ? "var(--color-positive)" : "var(--color-negative)",
            backgroundColor: isUp ? "var(--color-positive-bg)" : "var(--color-negative-bg)",
          }}
        >
          {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {isUp ? "+" : ""}
          {token.change.toFixed(2)}%
        </span>
      </div>
    </Link>
  )
}

// ─── Favorites list row ───────────────────────────────────────────────────────

function FavoriteRow({
  symbol,
  isLightMode,
  onToggleFavorite,
  formatCurrency,
}: {
  symbol: string
  isLightMode: boolean
  onToggleFavorite: (symbol: string) => void
  formatCurrency: (n: number, opts?: { showSymbol?: boolean }) => string
}) {
  const token = getTokenData(symbol)
  if (!token) return null

  const isUp = token.change >= 0

  return (
    <div
      className={`border-b last:border-b-0 ${
        isLightMode ? "border-outline-variant/25" : "border-outline-variant/35"
      }`}
    >
      <Link
        href={`/token/${symbol}`}
        prefetch
        className={`flex items-center gap-3 px-5 py-3.5 transition-colors active:opacity-70 ${
          isLightMode ? "hover:bg-surface-container/50" : "hover:bg-surface-container-high/30"
        }`}
      >
        {token.logo ? (
          <Image src={token.logo} alt={symbol} width={40} height={40} className="w-10 h-10 rounded-full shrink-0" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-sm font-bold text-on-primary-container shrink-0">
            {symbol.charAt(0)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-0.5">
            <span className="text-sm font-semibold text-foreground">{symbol}</span>
            <ShieldCheck className="w-3 h-3 text-on-surface-variant/35 shrink-0" strokeWidth={1.5} />
          </div>
          <p className="text-xs text-on-surface-variant truncate">{token.name}</p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-medium text-foreground mb-0.5">
            {formatCurrency(token.priceNum, { showSymbol: true })}
          </p>
          <span
            className="inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-xs font-semibold"
            style={{
              color: isUp ? "var(--color-positive)" : "var(--color-negative)",
              backgroundColor: isUp ? "var(--color-positive-bg)" : "var(--color-negative-bg)",
            }}
          >
            {isUp ? "+" : ""}
            {token.change.toFixed(2)}%
          </span>
        </div>

        <button
          onClickCapture={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onToggleFavorite(symbol)
          }}
          className="shrink-0 p-1"
        >
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
        </button>
      </Link>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type TabType = "hot" | "favorites"

export default function MarketsPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const { formatCurrency } = useCurrency()

  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<TabType>("hot")
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem("market_favorites")
      if (saved) setFavorites(JSON.parse(saved))
    } catch {}
  }, [])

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

  const cardProps = { isLightMode, isFavorite: false, onToggleFavorite: toggleFavorite, formatCurrency }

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
                  <div className="flex items-center justify-between px-5 mb-3">
                    <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <span>{group.emoji}</span>
                      {t(group.labelKey)}
                    </h2>
                    <ChevronRight className="w-4 h-4 text-on-surface-variant/50" />
                  </div>

                  {/* Horizontal scroll row of cards */}
                  <div className="flex gap-3 overflow-x-auto px-5 pb-1 scrollbar-none snap-x snap-mandatory">
                    {group.tokens.map((tok) => (
                      <div key={tok.symbol} className="snap-start">
                        <TokenCard
                          symbol={tok.symbol}
                          tag={"tag" in tok ? (tok as any).tag : undefined}
                          description={tok.description as { en: string; "zh-CN": string }}
                          isFavorite={favorites.includes(tok.symbol)}
                          {...cardProps}
                        />
                      </div>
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
