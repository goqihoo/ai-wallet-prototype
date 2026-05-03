"use client"

import { ChevronDown, Settings2 } from "lucide-react"
import Image from "next/image"

interface PaymentMethodSelectorProps {
  tokenSymbol: string
  tokenLogo?: string
  label: string
  onOpenSelector?: () => void
  onOpenSettings?: () => void
  showSwapButton?: boolean
  slippage?: string
  gasPriority?: "auto" | "low" | "medium" | "high"
}

const GAS_LABEL: Record<string, string> = {
  auto: "Auto",
  low: "Low",
  medium: "Std",
  high: "Fast",
}

export function PaymentMethodSelector({
  tokenSymbol,
  tokenLogo,
  label,
  onOpenSelector,
  onOpenSettings,
  showSwapButton = true,
  slippage = "0.5",
  gasPriority = "auto",
}: PaymentMethodSelectorProps) {
  return (
    <div className="flex items-center justify-between px-5">
      <button
        onClick={onOpenSelector}
        className="flex items-center gap-3 py-2 rounded-xl transition-colors active:opacity-70"
      >
        {/* Token icon */}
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

      {showSwapButton && onOpenSettings && (
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all active:scale-95 hover:bg-surface-container-high"
          style={{ border: "1px solid color-mix(in srgb, var(--outline-variant) 60%, transparent)" }}
        >
          <Settings2 className="w-3.5 h-3.5 text-primary-container" strokeWidth={2} />
          <span className="text-xs font-medium text-primary-container">
            {slippage}% · {GAS_LABEL[gasPriority]}
          </span>
        </button>
      )}
    </div>
  )
}
