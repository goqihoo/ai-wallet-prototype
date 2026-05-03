"use client"

interface ImportStepIndicatorProps {
  currentStep: 1 | 2 | 3
}

export function ImportStepIndicator({ currentStep }: ImportStepIndicatorProps) {
  const steps = [1, 2, 3]

  return (
    <div className="flex items-center justify-center gap-1.5">
      {steps.map((step, index) => {
        const isActive = step === currentStep
        const isCompleted = step < currentStep

        return (
          <div key={step} className="flex items-center gap-1.5">
            {/* Dot */}
            <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
              {isActive && (
                <>
                  {/* Outer pulsing ring */}
                  <div
                    className="absolute inset-0 rounded-full animate-ping"
                    style={{
                      backgroundColor: "var(--primary-container)",
                      opacity: 0.25,
                    }}
                  />
                  {/* Inner glow */}
                  <div
                    className="absolute inset-1.5 rounded-full"
                    style={{
                      backgroundColor: "var(--primary-container)",
                      opacity: 0.1,
                    }}
                  />
                </>
              )}

              {/* Main dot */}
              <div
                className={`rounded-full transition-all duration-300 ${
                  isActive ? "w-2.5 h-2.5" : "w-2 h-2"
                }`}
                style={{
                  backgroundColor: isActive
                    ? "var(--primary-container)"
                    : isCompleted
                      ? "var(--primary-container)"
                      : "color-mix(in srgb, var(--on-surface-variant) 60%, transparent)",
                  opacity: isCompleted ? 0.7 : 1,
                }}
              />
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div
                className="h-0.5 transition-all duration-500"
                style={{
                  width: "20px",
                  backgroundColor:
                    step < currentStep
                      ? "var(--primary-container)"
                      : "color-mix(in srgb, var(--on-surface-variant) 40%, transparent)",
                  opacity: step < currentStep ? 0.8 : 0.4,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
