"use client"

import React from "react"
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, DollarSign, Check, X } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

export interface TransactionData {
  id: string
  type: "receive" | "send" | "buy" | "sell" | "swap"
  status: "success" | "failed" | "pending"
  amount: string
  symbol: string
  usdValue: string
  from: string
  date: string
  typeLabel: string
  fromLabel: string
  pendingLabel?: string
}

interface TransactionItemProps {
  tx: TransactionData
  isLast?: boolean
  onClick?: () => void
}

function TransactionIcon({ type }: { type: TransactionData["type"] }) {
  switch (type) {
    case "receive": return <ArrowDownLeft className="w-4 h-4 text-primary-container" />
    case "send": return <ArrowUpRight className="w-4 h-4 text-primary-container" />
    case "buy": return <DollarSign className="w-4 h-4 text-primary-container" />
    case "sell":
    case "swap": return <ArrowLeftRight className="w-4 h-4 text-primary-container" />
  }
}

export function TransactionItem({ tx, isLast, onClick }: TransactionItemProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  const containerClass = isLightMode
    ? `flex items-center justify-between px-4 py-3.5 transition-colors ${!isLast ? "border-b" : ""} hover:bg-surface-container-lowest`
    : `flex items-center justify-between px-5 py-4 rounded-3xl bg-surface-container-high hover:bg-surface-container-highest transition-colors`

  const inner = (
    <>
      <div className="flex items-center gap-3">
        {/* Icon */}
        <div className="w-11 h-11 rounded-full bg-primary-weak flex items-center justify-center relative shrink-0">
          <TransactionIcon type={tx.type} />
          {tx.status === "success" && (
            <div className="absolute -bottom-0.5 -right-0.5">
              <Check className="w-3.5 h-3.5" style={{ color: "var(--color-positive)" }} strokeWidth={3} />
            </div>
          )}
          {tx.status === "failed" && (
            <div className="absolute -bottom-0.5 -right-0.5">
              <X className="w-3.5 h-3.5" style={{ color: "var(--color-negative)" }} strokeWidth={3} />
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-semibold text-foreground">{tx.typeLabel}</span>
            {tx.status === "pending" && tx.pendingLabel && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-color-warning-bg text-color-warning font-medium">
                {tx.pendingLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-on-surface-variant">{tx.fromLabel} {tx.from}</p>
          <p className="text-xs text-on-surface-variant/60 mt-0.5">{tx.date}</p>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right shrink-0">
        <p className={`text-sm font-bold ${tx.amount.startsWith("+") ? "text-color-positive" : "text-foreground"}`}>
          {tx.amount} {tx.symbol}
        </p>
        <p className="text-xs text-on-surface-variant mt-0.5">≈ {tx.usdValue}</p>
      </div>
    </>
  )

  return (
    <button
      onClick={onClick}
      className={`w-full text-left ${containerClass}`}
      style={isLightMode && !isLast ? { borderColor: "var(--divider-variant)" } : undefined}
    >
      {inner}
    </button>
  )
}
