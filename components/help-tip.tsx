"use client"

import { useState } from "react"
import { HelpCircle } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

interface HelpTipProps {
  title: string
  description: string
  closeLabel?: string
}

export function HelpTip({ title, description, closeLabel = "Close" }: HelpTipProps) {
  const [open, setOpen] = useState(false)
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center" aria-label={title}>
        <HelpCircle className="w-4 h-4 text-on-surface-variant" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div
            className={`relative w-full max-w-lg rounded-t-3xl p-6 pb-10 ${
              isLightMode ? "bg-background" : "bg-surface-container-high"
            }`}
            onClick={e => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="flex justify-center mb-5">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-primary-container/15 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 text-primary-container" />
              </div>
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">{description}</p>

            <button
              onClick={() => setOpen(false)}
              className="mt-5 w-full py-3 rounded-xl bg-surface-container-highest text-sm font-medium text-foreground"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
