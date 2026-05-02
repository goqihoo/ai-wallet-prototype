"use client"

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
    <div className={`overflow-hidden ${isLightMode ? "rounded-2xl bg-white shadow-sm" : "rounded-3xl bg-surface-container-high"} ${className ?? ""}`}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1
        const Icon = item.icon

        const inner = (
          <div className={`flex items-center px-4 py-[13px] ${!isLast ? "border-b" : ""}`}
            style={!isLast ? { borderColor: "var(--divider-variant)" } : undefined}
          >
            {/* 苹果标准：彩色圆角方形图标 (亮色) 或圆形 (暗色) */}
            <div className={`w-8 h-8 flex items-center justify-center shrink-0 mr-3 ${isLightMode ? "rounded-[7px] bg-primary-container" : "rounded-full"}`}>
              <Icon className={`w-[18px] h-[18px] ${isLightMode ? "text-white" : "text-primary-container"}`} strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[16px] font-normal text-foreground leading-5">{item.label}</p>
              {item.sub && (
                <p className="text-xs text-on-surface-variant leading-4 mt-0.5">{item.sub}</p>
              )}
            </div>
            {item.right !== undefined && (
              <div className="shrink-0 ml-2">{item.right}</div>
            )}
          </div>
        )

        if (item.onClick) {
          return (
            <button
              key={i}
              onClick={item.onClick}
              className={`w-full text-left transition-colors ${isLightMode ? "active:bg-gray-100" : "active:bg-surface-container-highest/60"}`}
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
