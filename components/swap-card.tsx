"use client"

import React from "react"
import { useAppTheme } from "@/lib/theme-context"

interface SwapCardProps {
  label: string
  children: React.ReactNode
  className?: string
}

export function SwapCard({ label, children, className }: SwapCardProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <div
      className={`rounded-3xl px-5 py-4 ${className ?? ""}`}
      style={isLightMode
        ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
        : { backgroundColor: "var(--surface-container-high)" }
      }
    >
      <p className="text-sm text-on-surface-variant mb-3">{label}</p>
      {children}
    </div>
  )
}
