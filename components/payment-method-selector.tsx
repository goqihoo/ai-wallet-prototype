"use client"

import { ArrowUpDown, ChevronDown } from "lucide-react"
import Image from "next/image"

interface PaymentMethodSelectorProps {
  tokenSymbol: string
  tokenIcon?: string
  label: string
  onToggle?: () => void
  onSwap?: () => void
  showSwapButton?: boolean
}

export function PaymentMethodSelector({
  tokenSymbol,
  tokenIcon,
  label,
  onToggle,
  onSwap,
  showSwapButton = true
}: PaymentMethodSelectorProps) {
  return (
    <div className="flex items-center justify-between px-5">
      <button
        onClick={onToggle}
        className="flex items-center gap-3 py-2 rounded-xl transition-colors"
      >
        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden">
          {tokenIcon ? (
            <Image src={tokenIcon} alt={tokenSymbol} width={40} height={40} className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-semibold text-foreground">{tokenSymbol.slice(0, 2)}</span>
          )}
        </div>
        <span className="text-base font-semibold text-foreground">{label} {tokenSymbol}</span>
        <ChevronDown className="w-4 h-4 text-on-surface-variant" />
      </button>

      {showSwapButton && onSwap && (
        <button
          onClick={onSwap}
          className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center transition-colors hover:bg-surface-container-highest active:scale-95"
        >
          <ArrowUpDown className="w-5 h-5 text-on-surface-variant" />
        </button>
      )}
    </div>
  )
}
