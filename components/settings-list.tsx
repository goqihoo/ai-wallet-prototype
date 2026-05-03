import React from "react"
import type { LucideIcon } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

export interface SettingsListItem {
  icon: LucideIcon
  label: string
  /** Optional secondary line below the label */
  sub?: string
  /** Content rendered on the right side */
  right?: React.ReactNode
  onClick?: () => void
}

interface SettingsListProps {
  items: SettingsListItem[]
  className?: string
}

export function SettingsList({ items, className }: SettingsListProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <div className={`rounded-3xl overflow-hidden ${isLightMode ? "bg-surface-container" : "bg-surface-container-high"} ${className ?? ""}`}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        const Icon = item.icon

        const inner = (
          <div
            className={`flex items-center gap-3 px-4 py-[14px] ${!isLast ? "border-b border-outline-variant/30" : ""}`}
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
              <Icon className="w-[18px] h-[18px] text-primary-container" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground leading-5">{item.label}</p>
              {item.sub && (
                <p className="text-xs text-on-surface-variant leading-4 mt-0.5">{item.sub}</p>
              )}
            </div>
            {item.right !== undefined && (
              <div className="shrink-0">{item.right}</div>
            )}
          </div>
        )

        if (item.onClick) {
          return (
            <button
              key={i}
              onClick={item.onClick}
              className="w-full text-left active:bg-surface-container-highest/60 transition-colors"
            >
              {inner}
            </button>
          )
        }

        return <div key={i}>{inner}</div>
      })}
    </div>
  )
}
