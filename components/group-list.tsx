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
      className={`rounded-3xl overflow-hidden bg-surface-container ${className ?? ""}`}
    >
      {items.map((item, i) => (
        <div
          key={i}
          className={`flex items-center justify-between px-5 py-4 ${
            i < items.length - 1 ? "border-b border-outline-variant/20" : ""
          }`}
        >
          <span className="text-sm text-on-surface-variant">{item.label}</span>
          <span className="text-sm font-semibold text-foreground text-right">{item.value}</span>
        </div>
      ))}
    </div>
  )
}
