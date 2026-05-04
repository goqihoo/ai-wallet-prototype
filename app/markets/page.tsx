"use client"

import { useState, useMemo, useEffect } from "react"
import { Star, ShieldCheck } from "lucide-react"
import Link from "next/link"

import Image from "next/image"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { SearchInput } from "@/components/search-input"
import { useCurrency } from "@/lib/currency-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

// Define token groups for the Explore page
const EXPLORE_GROUPS = [
  {
    id: "stable",
    labelKey: "explore.stableAssets",
    tokens: [
      { symbol: "USDC", description: "USD-backed stablecoin by Circle" },
      { symbol: "USDT", description: "Most widely used stablecoin" },
    ],
  },
  {
    id: "rwa",
    labelKey: "explore.realWorldAssets",
    tokens: [
      { symbol: "PAXG", tag: "Gold", description: "Backed by real gold bars" },
      { symbol: "USDY", tag: "US Treasury", description: "Earn 4-5% yield on your dollars" },
    ],
  },
  {
    id: "bluechip",
    labelKey: "explore.blueChipCrypto",
    tokens: [
      { symbol: "ETH", description: "The leading smart contract platform" },
      { symbol: "cbBTC", description: "Bitcoin on Base chain" },
    ],
  },
  {
    id: "defi",
    labelKey: "explore.defiBlueChip",
    tokens: [
      { symbol: "AAVE", description: "DeFi lending protocol" },
      { symbol: "LINK", description: "DeFi oracle protocol" },
      { symbol: "UNI", description: "Leading DEX protocol" },
    ],
  },
]

// Build token data from whitelist
const getTokenData = (symbol: string) => {
  const token = WHITELIST_TOKENS.find((t) => t.symbol === symbol)
  if (!token) return null
  return {
    symbol: token.symbol,
    name: token.name,
    logo: token.logo,
    priceNum: token.priceNum,
    change: token.change,
    verified: true,
  }
}

type TabType = "hot" | "favorites"

export default function MarketsPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const { formatCurrency } = useCurrency()
  const [search, setSearch] = useState("")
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
    setFavorites((prev) => {
      const newFavorites = prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
      localStorage.setItem("market_favorites", JSON.stringify(newFavorites))
      return newFavorites
    })
  }

  // Filter groups based on search
  const filteredGroups = useMemo(() => {
    if (!search) return EXPLORE_GROUPS

    const searchLower = search.toLowerCase()
    return EXPLORE_GROUPS.map((group) => ({
      ...group,
      tokens: group.tokens.filter((t) => {
        const tokenData = getTokenData(t.symbol)
        return (
          t.symbol.toLowerCase().includes(searchLower) ||
          tokenData?.name.toLowerCase().includes(searchLower) ||
          t.description.toLowerCase().includes(searchLower)
        )
      }),
    })).filter((group) => group.tokens.length > 0)
  }, [search])

  // Get favorite tokens
  const favoriteTokens = useMemo(() => {
    return favorites
      .map((symbol) => {
        const tokenData = getTokenData(symbol)
        if (!tokenData) return null
        // Find description from groups
        for (const group of EXPLORE_GROUPS) {
          const found = group.tokens.find((t) => t.symbol === symbol)
          if (found) {
            return { ...tokenData, description: found.description, tag: (found as any).tag }
          }
        }
        return { ...tokenData, description: "" }
      })
      .filter(Boolean) as Array<{
      symbol: string
      name: string
      logo: string
      priceNum: number
      change: number
      verified: boolean
      description: string
      tag?: string
    }>
  }, [favorites])

  const divider = isLightMode ? "border-b border-outline-variant/30" : "border-b border-outline-variant/40"

  const renderTokenRow = (
    token: { symbol: string; description: string; tag?: string },
    tokenData: ReturnType<typeof getTokenData>
  ) => {
    if (!tokenData) return null
    const isUp = tokenData.change >= 0

    return (
      <div key={tokenData.symbol} className={`${divider} last:border-b-0`}>
        <Link
          href={`/token/${tokenData.symbol}`}
          prefetch={true}
          className={`flex items-center gap-3 px-5 py-4 transition-colors active:opacity-70 ${isLightMode ? "hover:bg-surface-container/60" : "hover:bg-surface-container-high/40"}`}
        >
          {/* Token icon */}
          {tokenData.logo ? (
            <Image
              src={tokenData.logo}
              alt={tokenData.symbol}
              width={40}
              height={40}
              className="w-10 h-10 shrink-0 rounded-full"
            />
          ) : (
            <div className="w-10 h-10 shrink-0 rounded-full bg-surface-container-highest flex items-center justify-center text-sm font-bold text-on-surface-variant">
              {tokenData.symbol.charAt(0)}
            </div>
          )}

          {/* Name + Description */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-sm font-semibold text-foreground">{tokenData.symbol}</span>
              {token.tag && (
                <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-primary-container/60 text-on-primary-container">
                  {token.tag}
                </span>
              )}
              <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 flex-shrink-0" strokeWidth={1.5} />
            </div>
            <span className="text-xs text-on-surface-variant block truncate">{token.description}</span>
          </div>

          {/* Price */}
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium text-foreground mb-0.5">
              {formatCurrency(tokenData.priceNum, { showSymbol: true })}
            </p>
            {/* Change badge */}
            <span
              className="inline-flex items-center justify-center px-2 py-0.5 rounded text-xs font-semibold"
              style={{
                color: isUp ? "var(--color-positive)" : "var(--color-negative)",
                backgroundColor: isUp ? "var(--color-positive-bg)" : "var(--color-negative-bg)",
              }}
            >
              {isUp ? "+" : ""}
              {tokenData.change.toFixed(2)}%
            </span>
          </div>
        </Link>
      </div>
    )
  }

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
        <SearchInput value={search} onChange={setSearch} placeholder={t("markets.searchPlaceholder")} />
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto pb-24 min-h-0">
        {activeTab === "hot" ? (
          // Hot tab - grouped tokens
          filteredGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-16 gap-3">
              <p className="text-sm text-on-surface-variant">{t("markets.noResults")}</p>
            </div>
          ) : (
            <div>
              {filteredGroups.map((group) => (
                <div key={group.id} className="mb-2">
                  {/* Group header */}
                  <div className="px-5 py-2">
                    <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant/60 uppercase">
                      {t(group.labelKey)}
                    </span>
                  </div>
                  {/* Group tokens */}
                  <div className={isLightMode ? "bg-surface-container/30" : "bg-surface-container-high/20"}>
                    {group.tokens.map((token) => {
                      const tokenData = getTokenData(token.symbol)
                      return renderTokenRow(token, tokenData)
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : // Favorites tab
        favoriteTokens.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Star className="w-10 h-10 text-on-surface-variant fill-on-surface-variant/20" />
            <p className="text-sm text-on-surface-variant">{t("markets.noFavorites")}</p>
          </div>
        ) : (
          <div>
            {favoriteTokens.map((token) =>
              renderTokenRow({ symbol: token.symbol, description: token.description, tag: token.tag }, token)
            )}
          </div>
        )}
      </div>

      <BottomNav active="markets" />
    </div>
  )
}
