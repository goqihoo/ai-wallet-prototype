"use client"

import { Settings2, ShieldCheck, ShieldOff } from "lucide-react"
import { useTranslation } from "@/lib/language-context"

const GAS_LABEL_KEY: Record<string, string> = {
  auto: "swap.settings.gasAuto",
  low: "swap.settings.gasLow",
  medium: "swap.settings.gasMedium",
  high: "swap.settings.gasHigh",
}

interface SwapSettingsButtonProps {
  slippage?: string
  gasPriority?: "auto" | "low" | "medium" | "high"
  smartRiskControl?: boolean
  onClick: () => void
  className?: string
}

export function SwapSettingsButton({
  slippage = "0.5",
  gasPriority = "auto",
  smartRiskControl = true,
  onClick,
  className = "",
}: SwapSettingsButtonProps) {
  const { t } = useTranslation()

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all active:scale-95 ${className}`}
      style={{
        backgroundColor: "var(--primary-weak)",
        border: "1px solid var(--primary-accent)",
      }}
    >
      <Settings2
        className="w-3.5 h-3.5"
        style={{ color: "var(--primary-container)" }}
        strokeWidth={2}
      />
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: "var(--primary-container)" }}
      >
        {slippage}% · {t(GAS_LABEL_KEY[gasPriority])}
      </span>
      {/* Divider */}
      <span
        className="w-px h-3 mx-0.5"
        style={{ backgroundColor: "var(--primary-accent)" }}
      />
      {smartRiskControl ? (
        <ShieldCheck
          className="w-3.5 h-3.5"
          style={{ color: "var(--primary-container)" }}
          strokeWidth={2}
        />
      ) : (
        <ShieldOff
          className="w-3.5 h-3.5"
          style={{ color: "var(--on-surface-variant)" }}
          strokeWidth={2}
        />
      )}
    </button>
  )
}
