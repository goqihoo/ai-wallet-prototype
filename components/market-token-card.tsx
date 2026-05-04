"use client"

import Link from "next/link"
import Image from "next/image"
import { Star, ShieldCheck, TrendingUp, TrendingDown } from "lucide-react"
import { useTranslation } from "@/lib/language-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

const getTokenData = (symbol: string) => WHITELIST_TOKENS.find((t) => t.symbol === symbol) ?? null

export interface MarketTokenCardProps {
  symbol: string
  tagKey?: string
  descriptionKey: string
  isLightMode: boolean
  isFavorite: boolean
  onToggleFavorite: (symbol: string) => void
  formatCurrency: (n: number, opts?: { showSymbol?: boolean }) => string
}

export function MarketTokenCard({
  symbol,
  tagKey,
  descriptionKey,
  isLightMode,
  isFavorite,
  onToggleFavorite,
  formatCurrency,
}: MarketTokenCardProps) {
  const { t } = useTranslation()
  const token = getTokenData(symbol)
  if (!token) return null

  const isUp = token.change >= 0
  const tag = tagKey ? t(tagKey as any) : undefined
  const description = t(descriptionKey as any)

  return (
    <Link
      href={`/token/${symbol}`}
      prefetch
      className={`relative flex gap-3 rounded-2xl p-4 transition-all active:scale-95 ${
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
        aria-label={isFavorite ? t("explore.removeFromFavorites") : t("explore.addToFavorites")}
      >
        <Star
          className={`w-3.5 h-3.5 transition-colors ${
            isFavorite ? "text-amber-400 fill-amber-400" : "text-on-surface-variant/30"
          }`}
        />
      </button>

      {/* Icon */}
      <div className="shrink-0">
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

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Symbol + tag + verified row */}
        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
          <span className="text-base font-semibold text-foreground leading-none">{symbol}</span>
          {tag && (
            <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded-md bg-primary-container/60 text-on-primary-container">
              {tag}
            </span>
          )}
          <ShieldCheck className="w-3 h-3 text-on-surface-variant/35 shrink-0" strokeWidth={1.5} />
        </div>

        {/* Description */}
        <p className="text-sm text-on-surface-variant leading-snug mb-2 line-clamp-1">
          {description}
        </p>

        {/* Price + change */}
        <div className="flex items-center gap-2">
          <p className="text-base font-semibold text-foreground">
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
      </div>
    </Link>
  )
}
