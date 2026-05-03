"use client"

import { ChevronRight } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

interface GuidanceCardProps {
  title: string
  description: string
  buttonLabel: string
  onButtonClick: () => void
}

export function GuidanceCard({
  title,
  description,
  buttonLabel,
  onButtonClick,
}: GuidanceCardProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <div
      className="mx-5 mb-4 p-5 rounded-2xl"
      style={isLightMode
        ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
        : { backgroundColor: "var(--surface-container-high)" }
      }
    >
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
