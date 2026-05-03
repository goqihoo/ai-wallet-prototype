import React from "react"
import { useAppTheme } from "@/lib/theme-context"

export interface GroupListItem {
  label: string
  value: React.ReactNode
}

interface GroupListProps {
  items: GroupListItem[]
  className?: string
}

export function GroupList({ items, className }: GroupListProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <div
      className={`rounded-3xl overflow-hidden ${className ?? ""}`}
      style={isLightMode
        ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
        : { backgroundColor: "var(--surface-container-high)" }
      }
    >
      {items.map((item, i) => (
        <div
          key={i}
          className={`flex items-center justify-between px-5 py-[18px] ${i < items.length - 1 ? "border-b border-outline-variant/30" : ""}`}

        >
          <span className="text-sm text-on-surface-variant">{item.label}</span>
          <span className="text-sm font-bold text-foreground text-right">{item.value}</span>
        </div>
      ))}
    </div>
  )
}
