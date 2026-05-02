"use client"

import { useState } from "react"
import { X, Search } from "lucide-react"
import Image from "next/image"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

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
}

export function TokenSelectorSheet({
  open,
  onClose,
  onSelect,
  title,
  excludeSymbol,
}: TokenSelectorSheetProps) {
  const [search, setSearch] = useState("")

  const tokens = WHITELIST_TOKENS.filter((t) => {
    if (excludeSymbol && t.symbol === excludeSymbol) return false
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
          <div className="flex items-center gap-3 bg-surface-container-high rounded-2xl px-4 h-12">
            <Search className="w-4 h-4 text-on-surface-variant shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
            />
          </div>
        </div>

        {/* Token List */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          <div className="flex flex-col gap-2">
            {tokens.map((token) => {
              const bal = TOKEN_BALANCES[token.symbol]
              const usdVal = bal ? bal.usdValue : 0
              const amount = bal ? bal.amount : 0
              const change = token.change ?? 0

              return (
                <button
                  key={token.symbol}
                  onClick={() => handleSelect(token.symbol, token.name, token.logo)}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-high active:scale-[0.98] transition-all text-left"
                >
                  {/* Token icon */}
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-surface-container-highest">
                      <Image
                        src={token.logo}
                        alt={token.symbol}
                        width={44}
                        height={44}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* ETH chain badge */}
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full border-2 border-surface-container-high overflow-hidden bg-surface-container-highest">
                      <Image src="/tokens/eth.png" alt="ETH" width={20} height={20} className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* Name & balance amount */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-semibold text-foreground">{token.name}</span>
                    </div>
                    <span className="text-sm text-on-surface-variant">
                      {amount > 0 ? `${amount} ${token.symbol}` : `0 ${token.symbol}`}
                    </span>
                  </div>

                  {/* USD value & change */}
                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-foreground">
                      {usdVal > 0 ? `$${usdVal.toFixed(2)}` : "-"}
                    </p>
                    <p className={`text-sm font-medium ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
