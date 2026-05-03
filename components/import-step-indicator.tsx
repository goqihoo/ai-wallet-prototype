"use client"

import { KeyRound, ScanFace, ShieldCheck } from "lucide-react"

const STEPS = [
  { icon: KeyRound },
  { icon: ScanFace },
  { icon: ShieldCheck },
]

interface ImportStepIndicatorProps {
  currentStep: 1 | 2 | 3
}

export function ImportStepIndicator({ currentStep }: ImportStepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-0 px-5 pt-2 pb-4 shrink-0">
      {STEPS.map((step, index) => {
        const stepNum = index + 1
        const isDone = stepNum < currentStep
        const isActive = stepNum === currentStep
        const Icon = step.icon

        return (
          <div key={stepNum} className="flex items-center">
            {/* Step node */}
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
              style={{
                backgroundColor: isActive
                  ? "var(--primary-container)"
                  : isDone
                  ? "color-mix(in srgb, var(--primary-container) 20%, transparent)"
                  : "var(--surface-container-high)",
                border: isActive
                  ? "none"
                  : isDone
                  ? "1px solid var(--primary-accent)"
                  : "1px solid var(--outline-variant)",
              }}
            >
              <Icon
                className="w-4 h-4 transition-colors duration-300"
                style={{
                  color: isActive
                    ? "var(--on-primary-container)"
                    : isDone
                    ? "var(--primary-container)"
                    : "var(--on-surface-variant)",
                }}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
            </div>

            {/* Connector line (not after last step) */}
            {index < STEPS.length - 1 && (
              <div
                className="w-12 h-px transition-all duration-300"
                style={{
                  backgroundColor: isDone
                    ? "var(--primary-container)"
                    : "var(--outline-variant)",
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
