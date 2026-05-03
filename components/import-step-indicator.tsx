"use client"

interface ImportStepIndicatorProps {
  currentStep: 1 | 2 | 3
}

const TOTAL = 3

export function ImportStepIndicator({ currentStep }: ImportStepIndicatorProps) {
  return (
    <div className="absolute top-0 left-0 right-0 flex items-center px-6 pt-2.5 gap-2 z-10 pointer-events-none">
      {Array.from({ length: TOTAL }).map((_, i) => {
        const stepNum = i + 1
        const isDone = stepNum < currentStep
        const isActive = stepNum === currentStep

        return (
          <div key={stepNum} className="flex items-center gap-2 flex-1 last:flex-none">
            {/* Dot */}
            <div className="relative shrink-0 flex items-center justify-center">
              {/* Active pulse ring */}
              {isActive && (
                <div
                  className="absolute w-3.5 h-3.5 rounded-full animate-ping opacity-40"
                  style={{ backgroundColor: "var(--primary-container)" }}
                />
              )}
              <div
                className="w-2 h-2 rounded-full transition-all duration-500"
                style={{
                  backgroundColor: isActive
                    ? "var(--primary-container)"
                    : isDone
                    ? "var(--primary-container)"
                    : "var(--outline-variant)",
                  opacity: isDone ? 0.5 : 1,
                  transform: isActive ? "scale(1.3)" : "scale(1)",
                }}
              />
            </div>

            {/* Line to next dot */}
            {stepNum < TOTAL && (
              <div className="flex-1 h-px relative overflow-hidden rounded-full" style={{ backgroundColor: "var(--outline-variant)" }}>
                {/* Filled portion */}
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
                  style={{
                    backgroundColor: "var(--primary-container)",
                    width: isDone ? "100%" : isActive ? "50%" : "0%",
                    opacity: isDone ? 0.6 : 0.9,
                  }}
                />
                {/* Shimmer on active segment */}
                {isActive && (
                  <div
                    className="absolute inset-y-0 left-0 w-full animate-pulse rounded-full"
                    style={{
                      background: "linear-gradient(90deg, transparent, color-mix(in srgb, var(--primary-container) 60%, transparent), transparent)",
                    }}
                  />
                )}
              </div>
            )}
          </div>
        )
      })}

      {/* Last dot */}
      <div className="relative shrink-0 flex items-center justify-center">
        {currentStep === TOTAL && (
          <div
            className="absolute w-3.5 h-3.5 rounded-full animate-ping opacity-40"
            style={{ backgroundColor: "var(--primary-container)" }}
          />
        )}
        <div
          className="w-2 h-2 rounded-full transition-all duration-500"
          style={{
            backgroundColor: currentStep === TOTAL ? "var(--primary-container)" : "var(--outline-variant)",
            transform: currentStep === TOTAL ? "scale(1.3)" : "scale(1)",
          }}
        />
      </div>
    </div>
  )
}
