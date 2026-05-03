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
          {/* AI/Chip icon SVG - compact microchip design */}
          <svg
            className="w-7 h-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Central processor square */}
            <rect x="9" y="9" width="6" height="6" rx="1" />
            {/* Connection dots - top left */}
            <circle cx="7" cy="7" r="1" fill="white" />
            {/* Connection dots - top right */}
            <circle cx="17" cy="7" r="1" fill="white" />
            {/* Connection dots - bottom left */}
            <circle cx="7" cy="17" r="1" fill="white" />
            {/* Connection dots - bottom right */}
            <circle cx="17" cy="17" r="1" fill="white" />
            {/* Connection lines */}
            <line x1="7" y1="7" x2="9" y2="9" />
            <line x1="17" y1="7" x2="15" y2="9" />
            <line x1="7" y1="17" x2="9" y2="15" />
            <line x1="17" y1="17" x2="15" y2="15" />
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
