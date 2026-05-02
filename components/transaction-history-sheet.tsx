"use client"

import { useState } from "react"
import { ArrowDownLeft, ArrowUpRight, RefreshCw, Check, X } from "lucide-react"
import { SearchInput } from "@/components/search-input"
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
  const [filter, setFilter] = useState<"all" | "transfer" | "swap" | "cashBuy">("all")
  const [searchQuery, setSearchQuery] = useState("")

  if (!isOpen) return null

  const filteredTx = mockTransactions.filter((tx) => {
    if (filter === "transfer" && !["send", "receive"].includes(tx.type)) return false
    if (filter === "swap" && !["buy", "sell"].includes(tx.type)) return false
    if (filter === "cashBuy" && !["buy"].includes(tx.type)) return false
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
                      <div className="w-10 h-10 rounded-full bg-primary-weak flex items-center justify-center relative shrink-0">
                        {getIcon(tx.type)}
                        {tx.status === "success" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-color-positive flex items-center justify-center border-[1.5px] border-background">
                            <Check className="w-2.5 h-2.5 text-on-color-positive" strokeWidth={3} />
                          </div>
                        )}
                        {tx.status === "failed" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-color-negative flex items-center justify-center border-[1.5px] border-background">
                            <X className="w-2.5 h-2.5 text-on-color-negative" strokeWidth={3} />
                          </div>
                        )}
                      </div>
                      {/* Info */}
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-foreground">{getTypeLabel(tx.type)}</span>
                          {tx.status === "pending" && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-color-warning-bg text-color-warning font-medium">{t("tx.pending")}</span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant">{tx.type === "send" ? t("tx.sentTo") : t("tx.from")} {tx.from}</p>
                        <p className="text-xs text-on-surface-variant/60 mt-0.5">{tx.date}</p>
                      </div>
                    </div>
                    {/* Amount */}
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${tx.amount.startsWith("+") ? "text-color-positive" : "text-foreground"}`}>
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
