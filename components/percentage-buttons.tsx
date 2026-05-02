"use client"

interface PercentageButtonsProps {
  options?: number[]
  onSelect: (percent: number) => void
  selectedPercent?: number | null
  maxLabel?: string
}

export function PercentageButtons({
  options = [25, 50, 75, 100],
  onSelect,
  selectedPercent,
  maxLabel = "Max"
}: PercentageButtonsProps) {
  return (
    <div className="flex items-center gap-2 px-5">
      {options.map((pct) => {
        const isSelected = selectedPercent === pct
        const label = pct === 100 ? maxLabel : `${pct}%`

        return (
          <button
            key={pct}
            onClick={() => onSelect(pct)}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all active:scale-[0.97] ${
              isSelected
                ? "bg-surface-container-highest text-foreground"
                : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
