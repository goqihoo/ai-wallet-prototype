"use client"

import { useState } from "react"
import { RefreshCw, X } from "lucide-react"
import { SearchInput } from "@/components/search-input"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TransactionItem } from "@/components/transaction-item"
import { useTransactions, type Transaction } from "@/lib/transaction-context"

export function TransactionHistorySheet({
  isOpen,
  onClose,
  tokenSymbol,
}: {
  isOpen: boolean
  onClose: () => void
  tokenSymbol?: string
}) {
  const { t } = useTranslation()
  const { formatCurrency } = useCurrency()
  const { transactions } = useTransactions()
  const [filter, setFilter] = useState<"all" | "transfer" | "swap" | "cashBuy">("all")
  const [searchQuery, setSearchQuery] = useState("")

  if (!isOpen) return null

  const filteredTx = transactions.filter((tx) => {
    // Filter by token if specified
    if (tokenSymbol && tokenSymbol !== "ALL" && tx.symbol !== tokenSymbol) return false
    // Filter by type
    if (filter === "transfer" && !["send", "receive"].includes(tx.type)) return false
    if (filter === "swap" && tx.type !== "swap") return false
    if (filter === "cashBuy" && tx.type !== "buy") return false
    // Filter by search (address or symbol)
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchSymbol = tx.symbol.toLowerCase().includes(query)
      const matchAddress = tx.toAddress?.toLowerCase().includes(query) || tx.fromAddress?.toLowerCase().includes(query)
      if (!matchSymbol && !matchAddress) return false
    }
    return true
  })

  const groupedTx = filteredTx.reduce((acc, tx) => {
    if (!acc[tx.group]) acc[tx.group] = []
    acc[tx.group].push(tx)
    return acc
  }, {} as Record<string, Transaction[]>)

  const getTypeLabel = (type: Transaction["type"]) => {
    switch (type) {
      case "receive": return t("tx.received")
      case "send": return t("tx.sent")
      case "buy": return t("tx.bought")
      case "swap": return t("tx.swapped")
    }
  }

  const getGroupLabel = (group: string) => {
    if (group === "today") return t("tx.today")
    if (group === "yesterday") return t("tx.yesterday")
    if (group.endsWith("daysAgo")) {
      const days = group.replace("daysAgo", "")
      return t("tx.daysAgo", { days })
    }
    return group
  }

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("tx.history")}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Tabs + Search */}
        <div className="px-5 py-4 shrink-0 border-b border-outline-variant/30">
          {/* Type Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {[
              { value: "all" as const, label: t("tx.all") },
              { value: "transfer" as const, label: t("tx.transfer") },
              { value: "swap" as const, label: t("tx.swap") },
              { value: "cashBuy" as const, label: t("tx.cashBuy") },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors shrink-0 ${
                  filter === tab.value
                    ? "bg-primary-container text-on-primary-container"
                    : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t("tx.searchPlaceholder")}
          />
        </div>

        {/* Scrollable transaction list */}
        <div className="flex-1 overflow-y-auto px-5 pb-10">
          {Object.entries(groupedTx).map(([group, txs]) => (
            <div key={group} className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-3">{getGroupLabel(group)}</p>
              <div className="flex flex-col gap-2">
                {txs.map((tx, i) => {
                  // Determine the "from" display based on transaction type
                  let fromDisplay = ""
                  if (tx.type === "send" && tx.toAddress) {
                    fromDisplay = `${tx.toAddress.slice(0, 6)}...${tx.toAddress.slice(-4)}`
                  } else if (tx.type === "swap" && tx.fromSymbol) {
                    fromDisplay = `${tx.fromSymbol} → ${tx.toSymbol}`
                  } else if (tx.type === "buy") {
                    fromDisplay = "Cash Buy"
                  } else if (tx.fromAddress) {
                    fromDisplay = `${tx.fromAddress.slice(0, 6)}...${tx.fromAddress.slice(-4)}`
                  }
                  
                  return (
                    <TransactionItem
                      key={tx.id}
                      isLast={i === txs.length - 1}
                      tx={{
                        ...tx,
                        from: fromDisplay,
                        usdValue: formatCurrency(tx.usdValue),
                        typeLabel: getTypeLabel(tx.type),
                        fromLabel: tx.type === "send" ? t("tx.sentTo") : tx.type === "swap" ? t("tx.swap") : t("tx.from"),
                        pendingLabel: t("tx.pending"),
                      }}
                    />
                  )
                })}
              </div>
            </div>
          ))}

          {Object.keys(groupedTx).length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <RefreshCw className="w-8 h-8 text-on-surface-variant" />
              </div>
              <p className="text-base text-on-surface-variant">{t("tx.empty")}</p>
              <p className="text-sm text-on-surface-variant/60 mt-1">{t("tx.emptyDesc")}</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
