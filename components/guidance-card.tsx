"use client"

import { ChevronRight } from "lucide-react"

interface GuidanceCardProps {
  title: string
  description: string
  buttonLabel: string
  onButtonClick: () => void
  isLightMode?: boolean
}

export function GuidanceCard({
  title,
  description,
  buttonLabel,
  onButtonClick,
  isLightMode = false,
}: GuidanceCardProps) {
  return (
    <div className={`mx-5 mb-4 p-5 rounded-2xl ${isLightMode ? "bg-surface-container border border-outline-variant/50" : "phantom-row"}`}>
      <h3 className="text-base font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-on-surface-variant leading-relaxed mb-4">{description}</p>
      <button
        onClick={onButtonClick}
        className="inline-flex items-center gap-1 px-5 py-3 rounded-xl bg-primary-container glow-primary text-on-primary-container text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all btn-elevated"
      >
        {buttonLabel}
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
