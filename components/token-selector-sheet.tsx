"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { WHITELIST_TOKENS, STABLECOIN_SYMBOLS } from "@/lib/whitelist-tokens"
import { TOKEN_TRANSLATION_KEYS } from "@/lib/explore-groups"
import { TokenCard } from "@/components/token-card"
import { SearchInput } from "@/components/search-input"
import { useWallet } from "@/lib/wallet-context"

interface TokenSelectorSheetProps {
  open: boolean
  onClose: () => void
  onSelect: (symbol: string, name: string, logo: string) => void
  title: string
  excludeSymbol?: string
  /** When true, only show tokens the user currently holds (balance > 0) */
  onlyOwned?: boolean
  /** Priority sorting: "stablecoin-first" sorts stablecoins by balance, then gas token; "none" keeps original order */
  sortPriority?: "stablecoin-first" | "none"
  /** Current network chain for gas token identification */
  currentChain?: string
}

export function TokenSelectorSheet({
  open,
  onClose,
  onSelect,
  title,
  excludeSymbol,
  onlyOwned = false,
  sortPriority = "none",
  currentChain,
}: TokenSelectorSheetProps) {
  const [search, setSearch] = useState("")
  const { tokenBalances, currentChain: defaultChain } = useWallet()
  const chain = currentChain || defaultChain

  const CHAIN_GAS_TOKEN: Record<string, string> = {
    base: "ETH",
    ethereum: "ETH",
    arbitrum: "ETH",
    optimism: "ETH",
    polygon: "ETH",
  }

  let tokens = WHITELIST_TOKENS.filter((t) => {
    if (excludeSymbol && t.symbol === excludeSymbol) return false
    if (onlyOwned) {
      const bal = tokenBalances[t.symbol]
      if (!bal || bal.balance <= 0) return false
    }
    if (!search) return true
    return (
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
    )
  })

  // Sort by priority if specified
  if (sortPriority === "stablecoin-first" && onlyOwned) {
    const gasSymbol = CHAIN_GAS_TOKEN[chain] || "ETH"
    
    tokens = tokens.sort((a, b) => {
      const aIsStable = STABLECOIN_SYMBOLS.includes(a.symbol)
      const bIsStable = STABLECOIN_SYMBOLS.includes(b.symbol)
      const aIsGas = a.symbol === gasSymbol
      const bIsGas = b.symbol === gasSymbol
      
      // Stablecoins come first, sorted by balance descending
      if (aIsStable && !bIsStable) return -1
      if (!aIsStable && bIsStable) return 1
      if (aIsStable && bIsStable) {
        const aBalance = tokenBalances[a.symbol]?.balance || 0
        const bBalance = tokenBalances[b.symbol]?.balance || 0
        return bBalance - aBalance // Descending
      }
      
      // Gas token comes next
      if (aIsGas && !bIsGas) return -1
      if (!aIsGas && bIsGas) return 1
      
      // Default order for others
      return 0
    })
  }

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
                const bal = tokenBalances[token.symbol]
                const amount = bal ? bal.balance : 0
                const change = token.change ?? 0
                const isPositive = change >= 0
                const translationKeys = TOKEN_TRANSLATION_KEYS[token.symbol]

                return (
                  <TokenCard
                    key={token.symbol}
                    token={{ ...token, verified: true }}
                    quantity={amount > 0 ? amount : undefined}
                    onClick={() => handleSelect(token.symbol, token.name, token.logo)}
                    tagKey={translationKeys?.tagKey}
                    descriptionKey={translationKeys?.descriptionKey}
                    right={
                      <div className="flex flex-col gap-0">
                        <p className="text-base font-semibold text-foreground leading-6 h-6">{token.price}</p>
                        <p
                          className="text-sm font-medium leading-5 h-5"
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
