"use client"

import Link from "next/link"
import Image from "next/image"
import { Star, ShieldCheck } from "lucide-react"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

const getTokenData = (symbol: string) => WHITELIST_TOKENS.find((t) => t.symbol === symbol) ?? null

export interface FavoriteRowProps {
  symbol: string
  isLightMode: boolean
  onToggleFavorite: (symbol: string) => void
  formatCurrency: (n: number, opts?: { showSymbol?: boolean }) => string
}

export function FavoriteRow({
  symbol,
  isLightMode,
  onToggleFavorite,
  formatCurrency,
}: FavoriteRowProps) {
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
