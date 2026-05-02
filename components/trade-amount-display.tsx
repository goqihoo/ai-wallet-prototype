"use client"

interface TradeAmountDisplayProps {
  amount: string
  currencySymbol: string
  availableBalance: string
  availableLabel?: string
}

export function TradeAmountDisplay({
  amount,
  currencySymbol,
  availableBalance,
  availableLabel = "available"
}: TradeAmountDisplayProps) {
  const displayAmount = amount || "0"

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <p className="text-[56px] font-bold text-foreground leading-none tracking-tight">
        {currencySymbol}{displayAmount}
      </p>
      <p className="text-base text-on-surface-variant mt-3">
        {availableBalance} {availableLabel}
      </p>
    </div>
  )
}
