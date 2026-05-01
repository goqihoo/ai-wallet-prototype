"use client"

import { useState } from "react"
import { ChevronDown, Search, ArrowDownLeft, ArrowUpRight, RefreshCw, CheckCircle2, X } from "lucide-react"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface Transaction {
  id: string
  type: "receive" | "send" | "buy" | "sell"
  status: "success" | "failed" | "pending"
  amount: string
  symbol: string
  usdValue: number  // Store in USD for conversion
  from: string
  date: string
  group: string
}

const mockTransactions: Transaction[] = [
  { id: "1", type: "receive", status: "success", amount: "+0.52", symbol: "ETH", usdValue: 1240.50, from: "0x71C...3E4D", date: "14:32", group: "today" },
  { id: "2", type: "send", status: "success", amount: "-500.00", symbol: "USDT", usdValue: 500.00, from: "0x71C...3E4D", date: "10:15", group: "today" },
  { id: "3", type: "buy", status: "success", amount: "+450.00", symbol: "OP", usdValue: 980.00, from: "Uniswap", date: "18:42", group: "yesterday" },
  { id: "4", type: "sell", status: "failed", amount: "-1.20", symbol: "ETH", usdValue: 2860.00, from: "Uniswap", date: "15:20", group: "yesterday" },
  { id: "5", type: "buy", status: "success", amount: "+450.00", symbol: "OP", usdValue: 980.00, from: "Uniswap", date: "12:30", group: "2daysAgo" },
  { id: "6", type: "sell", status: "failed", amount: "-1.20", symbol: "ETH", usdValue: 2860.00, from: "Uniswap", date: "09:15", group: "2daysAgo" },
]

const filterOptions = ["ALL", "ETH", "USDT", "OP"]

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
  const isLightMode = false
  const [filter, setFilter] = useState(tokenSymbol || "ALL")
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  if (!isOpen) return null

  const filteredTx = mockTransactions.filter((tx) => {
    if (filter !== "ALL" && tx.symbol !== filter) return false
    if (searchQuery && !tx.from.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const groupedTx = filteredTx.reduce((acc, tx) => {
    if (!acc[tx.group]) acc[tx.group] = []
    acc[tx.group].push(tx)
    return acc
  }, {} as Record<string, Transaction[]>)

  const getIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "receive": return <ArrowDownLeft className="w-4 h-4 text-primary-container" />
      case "send": return <ArrowUpRight className="w-4 h-4 text-primary-container" />
      case "buy":
      case "sell": return <RefreshCw className="w-4 h-4 text-primary-container" />
    }
  }

  const getTypeLabel = (type: Transaction["type"]) => {
    switch (type) {
      case "receive": return t("tx.received")
      case "send": return t("tx.sent")
      case "buy": return t("tx.bought")
      case "sell": return t("tx.sold")
    }
  }

  const getGroupLabel = (group: string) => {
    switch (group) {
      case "today": return t("tx.today")
      case "yesterday": return t("tx.yesterday")
      case "2daysAgo": return t("tx.daysAgo", { days: "2" })
      default: return group
    }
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

        {/* Filter + Search */}
        <div className="flex items-center gap-3 px-5 py-4 shrink-0">
          {/* Filter dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-surface-container-high text-sm text-foreground"
            >
              {filter}
              <ChevronDown className="w-4 h-4 text-on-surface-variant" />
            </button>
            {showFilterDropdown && (
              <div className="absolute top-full left-0 mt-2 w-28 bg-surface-container-high rounded-2xl overflow-hidden z-10 shadow-xl">
                {filterOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => { setFilter(opt); setShowFilterDropdown(false) }}
                    className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                      filter === opt ? "bg-primary-weak text-primary-container" : "text-foreground hover:bg-surface-container-highest"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search */}
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-surface-container-high">
            <Search className="w-4 h-4 text-on-surface-variant shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("tx.searchPlaceholder")}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
            />
          </div>
        </div>

        {/* Scrollable transaction list */}
        <div className="flex-1 overflow-y-auto px-5 pb-10">
          {Object.entries(groupedTx).map(([group, txs]) => (
            <div key={group} className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-3">{getGroupLabel(group)}</p>
              <div className={isLightMode ? "flex flex-col gap-0" : "flex flex-col gap-2"}>
                {txs.map((tx) => (
                  <div
                    key={tx.id}
                    className={
                      isLightMode
                        ? "flex items-center justify-between px-1 py-4 border-b border-outline-variant/30 last:border-b-0"
                        : "phantom-row flex items-center justify-between"
                    }
                  >
                    <div className="flex items-center gap-3">
                      {/* Icon */}
                      <div className="w-12 h-12 rounded-full bg-primary-weak flex items-center justify-center relative shrink-0">
                        <div className="scale-110">{getIcon(tx.type)}</div>
                        {tx.status === "success" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#22c55e] flex items-center justify-center border-2 border-background">
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          </div>
                        )}
                        {tx.status === "failed" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#ef4444] flex items-center justify-center border-2 border-background">
                            <X className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      {/* Info */}
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-foreground">{getTypeLabel(tx.type)}</span>
                          {tx.status === "pending" && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f59e0b]/20 text-[#f59e0b]">{t("tx.pending")}</span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant">{tx.type === "send" ? t("tx.sentTo") : t("tx.from")} {tx.from}</p>
                        <p className="text-xs text-on-surface-variant/60 mt-0.5">{tx.date}</p>
                      </div>
                    </div>
                    {/* Amount */}
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${tx.amount.startsWith("+") ? "text-safe" : "text-foreground"}`}>
                        {tx.amount} {tx.symbol}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">≈ {formatCurrency(tx.usdValue)}</p>
                    </div>
                  </div>
                ))}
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
