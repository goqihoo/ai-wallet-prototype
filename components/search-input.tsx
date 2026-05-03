"use client"

import { Search, X } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function SearchInput({ value, onChange, placeholder, className = "" }: SearchInputProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  return (
    <div
      className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl transition-colors ${className}`}
      style={isLightMode
        ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
        : { backgroundColor: "var(--surface-container-high)" }
      }
    >
      <Search className="w-4 h-4 text-on-surface-variant shrink-0" strokeWidth={1.8} />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant/50 outline-none"
      />
      {value && (
        <button onClick={() => onChange("")} className="shrink-0">
          <X className="w-4 h-4 text-on-surface-variant" />
        </button>
      )}
    </div>
  )
}
