"use client"

import { Delete, ArrowUpDown } from "lucide-react"

interface AmountInputProps {
  amount: string
  displayAmount: string
  secondaryAmount: string
  unitLabel: string
  onKeyPress: (key: string) => void
  onToggleUnit?: () => void
  showToggle?: boolean
  availableBalance?: string
  selectedSymbol?: string
  onMaxClick?: () => void
  hideAvailableBalance?: boolean
  showKeypad?: boolean
  size?: 'small' | 'large'
  t: (key: string) => string
}

export function AmountInput({
  amount,
  displayAmount,
  secondaryAmount,
  unitLabel,
  onKeyPress,
  onToggleUnit,
  showToggle = true,
  availableBalance,
  selectedSymbol,
  onMaxClick,
  hideAvailableBalance = false,
  showKeypad = true,
  size = 'large',
  t,
}: AmountInputProps) {
  return (
    <div className="space-y-3">
      {/* Amount input card */}
      <div className={`bg-surface-container-high rounded-3xl flex items-center gap-${size === 'small' ? '3' : '4'} ${size === 'small' ? 'p-5' : 'p-8'}`}>
        {/* Left: amount + secondary label stacked */}
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <p className={`font-semibold leading-none tabular-nums truncate ${!amount ? "text-on-surface-variant/30" : "text-foreground"} ${size === 'small' ? 'text-[36px]' : 'text-[48px]'}`}>
            {displayAmount}
          </p>
          <p className={`text-on-surface-variant leading-none ${size === 'small' ? 'text-sm mt-1.5' : 'text-base mt-2'}`}>{secondaryAmount}</p>
        </div>
        {/* Right: toggle button vertically centered */}
        {showToggle && onToggleUnit && (
          <button
            onClick={onToggleUnit}
            className="shrink-0 flex flex-col items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-surface-container-highest active:scale-95 transition-all"
          >
            <span className="text-sm font-semibold text-foreground leading-none">{unitLabel}</span>
            <ArrowUpDown className="w-4 h-4 text-on-surface-variant" />
          </button>
        )}
      </div>

      {/* Available balance */}
      {!hideAvailableBalance && availableBalance && selectedSymbol && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-on-surface-variant">
            {availableBalance} {selectedSymbol} {t("send.available")}
          </span>
          {onMaxClick && (
            <button onClick={onMaxClick} className="text-xs text-primary-container font-medium">
              {t("send.max")}
            </button>
          )}
        </div>
      )}

      {/* Keypad */}
      {showKeypad && (
        <div className="grid grid-cols-3 gap-1.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"].map((key) => (
            <button
              key={key}
              onClick={() => onKeyPress(key)}
              className="h-11 rounded-xl bg-surface-container-high flex items-center justify-center active:bg-surface-container-highest active:scale-95 transition-all"
            >
              {key === "delete" ? (
                <Delete className="w-4 h-4 text-on-surface-variant" />
              ) : (
                <span className="text-lg font-semibold text-foreground">{key}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
