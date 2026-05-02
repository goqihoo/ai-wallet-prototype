"use client"

import { ChevronLeft } from "lucide-react"

interface NumericKeypadProps {
  onKeyPress: (key: string) => void
  showDecimal?: boolean
}

export function NumericKeypad({ onKeyPress, showDecimal = true }: NumericKeypadProps) {
  const keys = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    [showDecimal ? "." : "", "0", "backspace"]
  ]

  return (
    <div className="px-5 pb-6">
      <div className="flex flex-col gap-2">
        {keys.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2">
            {row.map((key, keyIndex) => {
              if (key === "") {
                return <div key={keyIndex} className="flex-1" />
              }

              const isBackspace = key === "backspace"

              return (
                <button
                  key={keyIndex}
                  onClick={() => onKeyPress(key)}
                  className="flex-1 h-14 rounded-xl bg-surface-container-high flex items-center justify-center transition-all active:scale-[0.97] active:bg-surface-container-highest"
                >
                  {isBackspace ? (
                    <ChevronLeft className="w-6 h-6 text-foreground" />
                  ) : (
                    <span className="text-xl font-semibold text-foreground">{key}</span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
