import React from "react"
import type { LucideIcon } from "lucide-react"

export interface GroupListItem {
  /** Optional icon shown on the left */
  icon?: LucideIcon
  label: string
  /** Secondary line below the label */
  sub?: string
  /** Content on the right side */
  value?: React.ReactNode
  onClick?: () => void
}

interface GroupListProps {
  items: GroupListItem[]
  className?: string
}

export function GroupList({ items, className }: GroupListProps) {
  return (
    <div
      className={`rounded-3xl overflow-hidden bg-surface-container-high ${className ?? ""}`}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        const Icon = item.icon

        const inner = (
          <div
            className={`flex items-center gap-3 px-4 py-[18px] ${!isLast ? "border-b" : ""}`}
            style={!isLast ? { borderColor: "var(--divider-variant)" } : undefined}
          >
            {Icon && (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                <Icon className="w-[18px] h-[18px] text-primary-container" strokeWidth={1.8} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-foreground leading-5">{item.label}</span>
              {item.sub && (
                <p className="text-xs text-on-surface-variant leading-4 mt-0.5">{item.sub}</p>
              )}
            </div>
            {item.value !== undefined && (
              <div className="shrink-0 text-sm font-bold text-foreground text-right">
                {item.value}
              </div>
            )}
          </div>
        )

        if (item.onClick) {
          return (
            <button
              key={i}
              onClick={item.onClick}
              className="w-full text-left hover:bg-surface-container-highest/50 transition-colors"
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
