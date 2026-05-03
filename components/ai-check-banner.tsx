"use client"

import { ShieldCheck, ShieldAlert, ShieldX, Check } from "lucide-react"
import { useTranslation } from "@/lib/language-context"

type AiBannerVariant = "safe" | "risky" | "dangerous"

const config = {
  safe: {
    bg:        "color-mix(in srgb, var(--color-positive) 10%, transparent)",
    border:    "color-mix(in srgb, var(--color-positive) 25%, transparent)",
    iconBg:    "color-mix(in srgb, var(--color-positive) 20%, transparent)",
    color:     "var(--color-positive)",
    descColor: "color-mix(in srgb, var(--color-positive) 80%, var(--foreground))",
    Icon:      ShieldCheck,
  },
  risky: {
    bg:        "color-mix(in srgb, var(--color-warning) 10%, transparent)",
    border:    "color-mix(in srgb, var(--color-warning) 25%, transparent)",
    iconBg:    "color-mix(in srgb, var(--color-warning) 20%, transparent)",
    color:     "var(--color-warning)",
    descColor: "color-mix(in srgb, var(--color-warning) 80%, var(--foreground))",
    Icon:      ShieldAlert,
  },
  dangerous: {
    bg:        "color-mix(in srgb, var(--color-negative) 10%, transparent)",
    border:    "color-mix(in srgb, var(--color-negative) 25%, transparent)",
    iconBg:    "color-mix(in srgb, var(--color-negative) 20%, transparent)",
    color:     "var(--color-negative)",
    descColor: "color-mix(in srgb, var(--color-negative) 80%, var(--foreground))",
    Icon:      ShieldX,
  },
} as const

interface AiCheckBannerProps {
  variant: AiBannerVariant
  title: string
  description: string
  /** risky only: whether the user has acknowledged the risk */
  acknowledged?: boolean
  onAcknowledge?: () => void
  className?: string
}

export function AiCheckBanner({
  variant,
  title,
  description,
  acknowledged,
  onAcknowledge,
  className = "",
}: AiCheckBannerProps) {
  const { t } = useTranslation()
  const { bg, border, iconBg, color, descColor, Icon } = config[variant]

  return (
    <div
      className={`rounded-2xl p-4 mb-4 ${className}`}
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      <div className="flex items-start gap-3">
        {/* Shield icon + AI label */}
        <div className="flex flex-col items-center gap-0.5 shrink-0 mt-0.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: iconBg }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color }}>
            AI
          </span>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold mb-1" style={{ color }}>
            {title}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: descColor }}>
            {description}
          </p>

          {/* Risky: acknowledge checkbox */}
          {variant === "risky" && onAcknowledge !== undefined && (
            <button
              onClick={onAcknowledge}
              className="flex items-center gap-2 mt-3"
            >
              <div
                className="w-4 h-4 rounded border-2 flex items-center justify-center transition-all shrink-0"
                style={
                  acknowledged
                    ? { background: color, borderColor: color }
                    : { borderColor: color }
                }
              >
                {acknowledged && (
                  <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                )}
              </div>
              <span className="text-sm text-foreground">{t("send.riskAcknowledge")}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
