"use client"

import { ChevronDown } from "lucide-react"
import Image from "next/image"
import { SwapSettingsControl, type SwapSettingsValues } from "@/components/swap-settings-control"

interface PaymentMethodSelectorProps {
  tokenSymbol: string
  tokenLogo?: string
  label: string
  onOpenSelector?: () => void
  showSwapButton?: boolean
  settingsValues?: SwapSettingsValues
  onSettingsChange?: (v: SwapSettingsValues) => void
}

export function PaymentMethodSelector({
  tokenSymbol,
  tokenLogo,
  label,
  onOpenSelector,
  showSwapButton = true,
  settingsValues,
  onSettingsChange,
}: PaymentMethodSelectorProps) {
  return (
    <div className="flex items-center justify-between px-5">
      <button
        onClick={onOpenSelector}
        className="flex items-center gap-3 py-2 rounded-xl transition-colors active:opacity-70"
      >
        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center overflow-hidden shrink-0">
          {tokenLogo ? (
            <Image src={tokenLogo} alt={tokenSymbol} width={40} height={40} className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-semibold text-foreground">{tokenSymbol.slice(0, 4)}</span>
          )}
        </div>
        <span className="text-base font-semibold text-foreground">{label} {tokenSymbol}</span>
        <ChevronDown className="w-4 h-4 text-on-surface-variant" />
      </button>

      {showSwapButton && settingsValues && onSettingsChange && (
        <SwapSettingsControl values={settingsValues} onChange={onSettingsChange} />
      )}
    </div>
  )
}
