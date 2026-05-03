"use client"

import { AlertTriangle, ShieldAlert, OctagonX } from "lucide-react"

type RiskLevel = "risky" | "dangerous"

const config = {
  risky: {
    iconBg:      "bg-[color:var(--color-warning-bg)]",
    iconColor:   "text-[color:var(--color-warning)]",
    titleColor:  "text-[color:var(--color-warning)]",
    confirmBg:   "bg-[color:var(--color-warning)]",
    Icon:        AlertTriangle,
  },
  dangerous: {
    iconBg:      "bg-[color:var(--error-container)]",
    iconColor:   "text-[color:var(--color-error)]",
    titleColor:  "text-[color:var(--color-error)]",
    confirmBg:   "bg-[color:var(--color-error)]",
    Icon:        OctagonX,
  },
} as const

interface RiskConfirmDialogProps {
  open: boolean
  level?: RiskLevel
  title: string
  description: string
  cancelLabel: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}

export function RiskConfirmDialog({
  open,
  level = "risky",
  title,
  description,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: RiskConfirmDialogProps) {
  if (!open) return null

  const { iconBg, iconColor, titleColor, confirmBg, Icon } = config[level]

  return (
    <div
      className="absolute inset-0 z-50 flex items-end rounded-t-[28px] overflow-hidden"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onCancel}
    >
      <div
        className="w-full bg-background px-5 pt-6 pb-8"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 rounded-full bg-outline-variant mx-auto mb-6" />

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center ${iconBg}`}>
            <Icon className={`w-7 h-7 ${iconColor}`} strokeWidth={1.8} />
          </div>
        </div>

        {/* Title */}
        <p className={`text-lg font-semibold text-center mb-2 ${titleColor}`}>
          {title}
        </p>

        {/* Description */}
        <p className="text-sm text-center text-on-surface-variant leading-relaxed mb-6">
          {description}
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 h-14 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground transition-opacity active:opacity-70"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 h-14 rounded-2xl text-base font-semibold text-white transition-opacity active:opacity-70 ${confirmBg}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
