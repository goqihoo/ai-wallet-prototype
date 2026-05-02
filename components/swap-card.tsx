"use client"

import React from "react"

interface SwapCardProps {
  label: string
  children: React.ReactNode
  className?: string
}

export function SwapCard({ label, children, className }: SwapCardProps) {
  return (
    <div className={`bg-surface-container-high rounded-3xl px-5 py-4 ${className ?? ""}`}>
      <p className="text-sm text-on-surface-variant mb-3">{label}</p>
      {children}
    </div>
  )
}
