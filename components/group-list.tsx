import React from "react"

export interface GroupListItem {
  label: string
  value: React.ReactNode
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
      {items.map((item, i) => (
        <div
          key={i}
          className={`flex items-center justify-between px-5 py-[18px] ${
            i < items.length - 1 ? "border-b" : ""
          }`}
          style={i < items.length - 1 ? { borderColor: "var(--divider-variant)" } : undefined}
        >
          <span className="text-sm text-on-surface-variant">{item.label}</span>
          <span className="text-sm font-bold text-foreground text-right">{item.value}</span>
        </div>
      ))}
    </div>
  )
}
