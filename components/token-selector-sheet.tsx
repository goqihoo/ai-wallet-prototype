"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { TokenCard } from "@/components/token-card"
import { SearchInput } from "@/components/search-input"

// Mock balances for each token
const TOKEN_BALANCES: Record<string, { amount: number; usdValue: number }> = {
  ETH:  { amount: 0.01988, usdValue: 45.77 },
  USDC: { amount: 120.50, usdValue: 120.50 },
  USDT: { amount: 200.00, usdValue: 200.00 },
  WBTC: { amount: 0.0008, usdValue: 72.40 },
  DAI:  { amount: 88.00, usdValue: 88.00 },
}

interface TokenSelectorSheetProps {
  open: boolean
  onClose: () => void
  onSelect: (symbol: string, name: string, logo: string) => void
  title: string
  excludeSymbol?: string
  /** When true, only show tokens the user currently holds (balance > 0) */
  onlyOwned?: boolean
}

export function TokenSelectorSheet({
  open,
  onClose,
  onSelect,
  title,
  excludeSymbol,
  onlyOwned = false,
}: TokenSelectorSheetProps) {
  const [search, setSearch] = useState("")

  const tokens = WHITELIST_TOKENS.filter((t) => {
    if (excludeSymbol && t.symbol === excludeSymbol) return false
    if (onlyOwned) {
      const bal = TOKEN_BALANCES[t.symbol]
      if (!bal || bal.amount <= 0) return false
    }
    if (!search) return true
    return (
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
    )
  })

  function handleSelect(symbol: string, name: string, logo: string) {
    onSelect(symbol, name, logo)
    setSearch("")
    onClose()
  }

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) { setSearch(""); onClose() } }}>
      <SheetContent
        side="bottom"
        className="h-[80vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-4 shrink-0">
          <h2 className="text-xl font-bold text-foreground">{title}</h2>
          <button
            onClick={() => { setSearch(""); onClose() }}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-container-high transition-colors active:scale-95"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pb-4 shrink-0">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search"
          />
        </div>

        {/* Token List */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          {tokens.length === 0 ? (
            <p className="text-sm text-on-surface-variant text-center py-10">No tokens found</p>
          ) : (
            <div className="flex flex-col gap-2">
              {tokens.map((token) => {
                const bal = TOKEN_BALANCES[token.symbol]
                const amount = bal ? bal.amount : 0
                const change = token.change ?? 0
                const isPositive = change >= 0

                return (
                  <TokenCard
                    key={token.symbol}
                    token={{ ...token, verified: true }}
                    quantity={amount > 0 ? amount : undefined}
                    onClick={() => handleSelect(token.symbol, token.name, token.logo)}
                    right={
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-foreground">{token.price}</p>
                        <p
                          className="text-xs font-medium"
                          style={{ color: isPositive ? "var(--color-positive)" : "var(--color-negative)" }}
                        >
                          {isPositive ? "+" : ""}{change.toFixed(2)}%
                        </p>
                      </div>
                    }
                  />
                )
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
