"use client"

import { useState } from "react"
import { ChevronDown, Search, ArrowDownLeft, ArrowUpRight, RefreshCw, CheckCircle2, X } from "lucide-react"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface Transaction {
  id: string
  type: "receive" | "send" | "buy" | "sell"
  status: "success" | "failed" | "pending"
  amount: string
  symbol: string
  usdValue: string
  from: string
  date: string
  group: string
}

const mockTransactions: Transaction[] = [
  { id: "1", type: "receive", status: "success", amount: "+0.52", symbol: "ETH", usdValue: "$1,240.50", from: "0x71C...3E4D", date: "14:32", group: "今天" },
  { id: "2", type: "send", status: "success", amount: "-500.00", symbol: "USDT", usdValue: "$500.00", from: "0x71C...3E4D", date: "10:15", group: "今天" },
  { id: "3", type: "buy", status: "success", amount: "+450.00", symbol: "OP", usdValue: "$980.00", from: "Uniswap", date: "昨天 18:42", group: "昨天" },
  { id: "4", type: "sell", status: "failed", amount: "-1.20", symbol: "ETH", usdValue: "$2,860.00", from: "Uniswap", date: "昨天 15:20", group: "昨天" },
  { id: "5", type: "buy", status: "success", amount: "+450.00", symbol: "OP", usdValue: "$980.00", from: "Uniswap", date: "2天前 12:30", group: "2天前" },
  { id: "6", type: "sell", status: "failed", amount: "-1.20", symbol: "ETH", usdValue: "$2,860.00", from: "Uniswap", date: "2天前 09:15", group: "2天前" },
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
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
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

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className={`h-[92vh] ${isLightMode ? "bg-background" : "bg-surface-container"} rounded-t-[24px] p-0 border-0 outline-none flex flex-col`}>
        {/* Header */}
        <div className="flex items-center justify-center px-5 pt-8 pb-4 shrink-0">
          <h2 className="text-base font-semibold text-foreground">交易记录</h2>
        </div>

        {/* Filter + Search */}
        <div className="flex items-center gap-3 px-5 pb-4 shrink-0">
          {/* Filter dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-surface-container-high border border-outline-variant text-sm text-foreground"
            >
              {filter}
              <ChevronDown className="w-4 h-4 text-on-surface-variant" />
            </button>
            {showFilterDropdown && (
              <div className="absolute top-full left-0 mt-2 w-28 bg-surface-container-high border border-outline-variant rounded-[12px] overflow-hidden z-10 shadow-xl">
                {filterOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => { setFilter(opt); setShowFilterDropdown(false) }}
                    className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                      filter === opt ? "bg-[#a078ff]/20 text-primary-container" : "text-foreground hover:bg-surface-container-highest"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search */}
          <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-surface-container-high border border-outline-variant">
            <Search className="w-4 h-4 text-on-surface-variant" />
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
              <p className="text-sm font-medium text-on-surface-variant mb-3">{group}</p>
              <div className={isLightMode ? "flex flex-col gap-0" : "flex flex-col gap-3"}>
                {txs.map((tx) => (
                  <div
                    key={tx.id}
                    className={
                      isLightMode
                        ? "flex items-center justify-between px-1 py-4 border-b border-outline-variant/30 last:border-b-0"
                        : "flex items-center justify-between p-5 bg-surface-container-high border border-outline-variant rounded-2xl"
                    }
                  >
                    <div className="flex items-center gap-4">
                      {/* Icon */}
                      <div className="w-14 h-14 rounded-full bg-[#a078ff]/15 flex items-center justify-center relative">
                        <div className="scale-125">{getIcon(tx.type)}</div>
                        {tx.status === "success" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#22c55e] flex items-center justify-center border-2 border-[#211e27]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                          </div>
                        )}
                        {tx.status === "failed" && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#ef4444] flex items-center justify-center border-2 border-[#211e27]">
                            <X className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      {/* Info */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base font-semibold text-foreground">{getTypeLabel(tx.type)}</span>
                          {tx.status === "pending" && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f59e0b]/20 text-[#f59e0b]">处理中</span>
                          )}
                        </div>
                        <p className="text-sm text-on-surface-variant">{tx.type === "send" ? "发送至" : "来自"} {tx.from}</p>
                        <p className="text-xs text-[#6b6478] mt-0.5">{tx.date}</p>
                      </div>
                    </div>
                    {/* Amount */}
                    <div className="text-right">
                      <p className={`text-base font-bold ${tx.amount.startsWith("+") ? "text-[#22c55e]" : "text-foreground"}`}>
                        {tx.amount} {tx.symbol}
                      </p>
                      <p className="text-sm text-on-surface-variant mt-0.5">≈ {tx.usdValue}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {Object.keys(groupedTx).length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                <RefreshCw className="w-8 h-8 text-[#494454]" />
              </div>
              <p className="text-base text-on-surface-variant">暂无交易记录</p>
              <p className="text-sm text-[#6b6478] mt-1">您的交易将显示在这里</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
