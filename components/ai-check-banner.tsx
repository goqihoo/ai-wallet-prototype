"use client"

import { Check } from "lucide-react"
import { useTranslation } from "@/lib/language-context"

type AiBannerVariant = "safe" | "risky" | "dangerous"

const config = {
  safe: {
    bg:        "var(--color-positive-bg)",
    border:    "var(--color-positive)",
    color:     "var(--color-positive)",
  },
  risky: {
    bg:        "var(--color-warning-bg)",
    border:    "var(--color-warning)",
    color:     "var(--color-warning)",
  },
  dangerous: {
    bg:        "var(--error-container)",
    border:    "var(--color-error)",
    color:     "var(--color-error)",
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
  const { bg, border, color } = config[variant]

  return (
    <div
      className={`rounded-2xl p-4 mb-4 border ${className}`}
      style={{ background: bg, borderColor: border }}
    >
      <div className="flex items-start gap-3">
        {/* AI Robot Icon in Circle */}
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 border-2"
          style={{ background: color, borderColor: color }}
        >
          {/* Robot icon SVG */}
          <svg
            className="w-6 h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Robot head - rounded square */}
            <rect x="5" y="9" width="14" height="9" rx="2" ry="2" />
            {/* Robot eyes */}
            <circle cx="9.5" cy="13" r="1.2" fill="white" />
            <circle cx="14.5" cy="13" r="1.2" fill="white" />
            {/* Antenna/receiver on left */}
            <line x1="7" y1="7.5" x2="7" y2="9" strokeWidth="1.2" />
            {/* Antenna/receiver on right */}
            <line x1="17" y1="7.5" x2="17" y2="9" strokeWidth="1.2" />
            {/* Top accent - mouth area */}
            <line x1="9.5" y1="15.5" x2="14.5" y2="15.5" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold mb-1" style={{ color }}>
            {title}
          </p>
          <p className="text-sm leading-relaxed" style={{ color }}>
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
