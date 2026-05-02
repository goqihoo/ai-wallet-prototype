"use client"

import { useState, useEffect } from "react"
import { Search, ShieldCheck, Check, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { useTranslation } from "@/lib/language-context"
import Image from "next/image"

export interface SelectableToken {
  symbol: string
  name: string
  logo: string
  verified?: boolean
}

interface TokenSelectContentProps {
  onSelect: (token: SelectableToken) => void
  onClose: () => void
  tokens: SelectableToken[]
  selectedSymbol?: string
  recommendedCount?: number
  search: string
  onSearchChange: (v: string) => void
}

/** Reusable inner content — used both inside BuyFlow's Sheet and in standalone TokenSelectSheet */
export function TokenSelectContent({
  onSelect,
  onClose,
  tokens,
  selectedSymbol,
  recommendedCount,
  search,
  onSearchChange,
}: TokenSelectContentProps) {
  const { t } = useTranslation()

  const recommended = recommendedCount ? tokens.slice(0, recommendedCount) : []
  const listTokens = recommendedCount ? tokens.slice(recommendedCount) : tokens

  const filteredList = search.trim()
    ? tokens.filter(
        (tk) =>
          tk.symbol.toLowerCase().includes(search.toLowerCase()) ||
          tk.name.toLowerCase().includes(search.toLowerCase())
      )
    : listTokens

  const showRecommended = !search.trim() && recommended.length > 0

  return (
    <>
      {/* Search */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high rounded-2xl">
          <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
          <input
            type="text"
            placeholder={t("markets.searchPlaceholder")}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
          />
          {search && (
            <button onClick={() => onSearchChange("")}>
              <X className="w-4 h-4 text-on-surface-variant" />
            </button>
          )}
        </div>
      </div>

      {/* Token list */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        {/* Recommended grid */}
        {showRecommended && (
          <div className="mb-5">
            <p className="text-xs text-on-surface-variant mb-3">{t("buy.recommended")}</p>
            <div className="grid grid-cols-2 gap-3">
              {recommended.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => { onSelect(token); onClose() }}
                  className={`flex flex-col items-center gap-3 p-4 rounded-2xl transition-colors ${
                    selectedSymbol === token.symbol
                      ? "bg-primary-container/15 ring-1 ring-primary-container/40"
                      : "bg-surface-container-high hover:bg-surface-container-highest"
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                    <Image src={token.logo} alt={token.name} width={48} height={48} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground mb-0.5">{token.name}</p>
                    <p className="text-xs text-on-surface-variant">{token.symbol}</p>
                  </div>
                  {selectedSymbol === token.symbol && (
                    <Check className="w-4 h-4 text-primary-container" strokeWidth={2.5} />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Popular label */}
        {showRecommended && filteredList.length > 0 && (
          <p className="text-xs text-on-surface-variant mb-3">{t("buy.popular")}</p>
        )}

        {/* List */}
        <div className="space-y-1">
          {filteredList.length === 0 ? (
            <p className="text-sm text-on-surface-variant text-center py-8">{t("markets.noResults")}</p>
          ) : (
            filteredList.map((token) => (
              <button
                key={token.symbol}
                onClick={() => { onSelect(token); onClose() }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-colors text-left ${
                  selectedSymbol === token.symbol
                    ? "bg-primary-container/15"
                    : "hover:bg-surface-container-high"
                }`}
              >
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                  <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-sm font-medium text-foreground">{token.name}</span>
                    {token.verified && (
                      <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                    )}
                  </div>
                  <span className="text-xs text-on-surface-variant">{token.symbol}</span>
                </div>
                {selectedSymbol === token.symbol && (
                  <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </>
  )
}

interface TokenSelectSheetProps {
  open: boolean
  onClose: () => void
  onSelect: (token: SelectableToken) => void
  tokens: SelectableToken[]
  selectedSymbol?: string
  title?: string
  recommendedCount?: number
}

/** Standalone sheet wrapper — used by Buy flow */
export function TokenSelectSheet({
  open,
  onClose,
  onSelect,
  tokens,
  selectedSymbol,
  title,
  recommendedCount,
}: TokenSelectSheetProps) {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (open) setSearch("")
  }, [open])

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">
            {title ?? t("buy.selectToken")}
          </h1>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        <TokenSelectContent
          onSelect={onSelect}
          onClose={onClose}
          tokens={tokens}
          selectedSymbol={selectedSymbol}
          recommendedCount={recommendedCount}
          search={search}
          onSearchChange={setSearch}
        />
      </SheetContent>
    </Sheet>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   Trade Token Select Sheet — for Swap page (shows price, no recommended)
   ───────────────────────────────────────────────────────────────────────────── */

export interface TradeToken extends SelectableToken {
  priceUSD: number
  rate?: number
}

interface TokenTradeSelectSheetProps {
  open: boolean
  onClose: () => void
  onSelect: (token: TradeToken) => void
  tokens: TradeToken[]
  selectedSymbol?: string
  title?: string
  formatPrice: (price: number) => string
}

/** Trade token select sheet — used by Swap page, shows token price */
export function TokenTradeSelectSheet({
  open,
  onClose,
  onSelect,
  tokens,
  selectedSymbol,
  title,
  formatPrice,
}: TokenTradeSelectSheetProps) {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (open) setSearch("")
  }, [open])

  const filteredList = search.trim()
    ? tokens.filter(
        (tk) =>
          tk.symbol.toLowerCase().includes(search.toLowerCase()) ||
          tk.name.toLowerCase().includes(search.toLowerCase())
      )
    : tokens

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">
            {title ?? t("buy.selectToken")}
          </h1>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Search */}
        <div className="px-4 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high rounded-2xl">
            <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
            <input
              type="text"
              placeholder={t("markets.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
            />
            {search && (
              <button onClick={() => setSearch("")}>
                <X className="w-4 h-4 text-on-surface-variant" />
              </button>
            )}
          </div>
        </div>

        {/* Token list with price */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          <div className="space-y-1">
            {filteredList.length === 0 ? (
              <p className="text-sm text-on-surface-variant text-center py-8">{t("markets.noResults")}</p>
            ) : (
              filteredList.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => { onSelect(token); onClose() }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-colors text-left ${
                    selectedSymbol === token.symbol
                      ? "bg-primary-container/15"
                      : "hover:bg-surface-container-high"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                    <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-sm font-medium text-foreground">{token.symbol}</span>
                      {token.verified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                      )}
                    </div>
                    <span className="text-xs text-on-surface-variant">{token.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium text-foreground">{formatPrice(token.priceUSD)}</p>
                  </div>
                  {selectedSymbol === token.symbol && (
                    <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
