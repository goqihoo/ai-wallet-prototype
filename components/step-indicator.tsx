"use client"

interface StepIndicatorProps {
  currentStep: number
  totalSteps: number
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      {Array.from({ length: totalSteps }).map((_, i) => {
        const step = i + 1
        const isActive = step === currentStep

        return (
          <div
            key={step}
            className="rounded-full"
            style={{
              width: isActive ? "20px" : "6px",
              height: "6px",
              backgroundColor: isActive
                ? "var(--primary-container)"
                : "color-mix(in srgb, var(--on-surface-variant) 40%, transparent)",
            }}
          />
        )
      })}
    </div>
  )
}
