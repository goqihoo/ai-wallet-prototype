"use client"

import { ChevronRight } from "lucide-react"
import { ReactNode } from "react"
import { useAppTheme } from "@/lib/theme-context"

interface ActionCardProps {
  icon: ReactNode
  label: string
  description?: string
  onClick: () => void
}

export function ActionCard({
  icon,
  label,
  description,
  onClick,
}: ActionCardProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98]"
      style={isLightMode
        ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
        : { backgroundColor: "var(--surface-container-high)" }
      }
    >
      <div className="flex items-center justify-center w-10 h-10 flex-shrink-0">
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
