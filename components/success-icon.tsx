"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface SuccessIconProps {
  /** Size variant */
  size?: "sm" | "md" | "lg"
  /** Optional badge element (e.g., token logo, key icon) */
  badge?: React.ReactNode
  /** Additional className */
  className?: string
}

/**
 * Unified success icon used across all success pages.
 * Uses design tokens for consistent theming.
 */
export function SuccessIcon({ size = "md", badge, className }: SuccessIconProps) {
  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-20 h-20",
    lg: "w-24 h-24",
  }

  const iconSizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  }

  const badgeSizes = {
    sm: "w-7 h-7 -bottom-0.5 -right-0.5",
    md: "w-8 h-8 -bottom-1 -right-1",
    lg: "w-9 h-9 -bottom-1 -right-1",
  }

  return (
    <div className={cn("relative", className)}>
      {/* Main circle */}
      <div
        className={cn(
          sizeClasses[size],
          "rounded-full bg-primary-weak border-2 border-primary-accent flex items-center justify-center",
          "[animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]"
        )}
      >
        <Check
          className={cn(
            iconSizes[size],
            "text-primary-container",
            "[animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]"
          )}
          strokeWidth={2.5}
        />
      </div>

      {/* Optional badge */}
      {badge && (
        <div
          className={cn(
            "absolute rounded-full border-2 border-background bg-surface-container overflow-hidden flex items-center justify-center",
            badgeSizes[size],
            "[animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_0.15s_both]"
          )}
        >
          {badge}
        </div>
      )}
    </div>
  )
}
