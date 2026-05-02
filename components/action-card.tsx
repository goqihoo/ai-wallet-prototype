"use client"

import { ChevronRight } from "lucide-react"
import { ReactNode } from "react"

interface ActionCardProps {
  icon: ReactNode
  label: string
  description?: string
  onClick: () => void
  isLightMode?: boolean
  isPhantomRow?: boolean
}

export function ActionCard({
  icon,
  label,
  description,
  onClick,
  isLightMode = false,
  isPhantomRow = true
}: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${
        isLightMode
          ? "bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high"
          : isPhantomRow
          ? "phantom-row"
          : ""
      }`}
    >
      <div style={{ backgroundColor: 'transparent' }} className="flex items-center justify-center w-10 h-10 flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 text-left">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {description && <p className="text-xs text-on-surface-variant mt-0.5">{description}</p>}
      </div>
      <ChevronRight className="w-5 h-5 text-on-surface-variant flex-shrink-0" />
    </button>
  )
}
