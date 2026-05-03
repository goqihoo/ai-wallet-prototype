"use client"

import { Loader2, ShieldCheck, AlertTriangle, XCircle } from "lucide-react"

export type AiCheckResult = "checking" | "safe" | "risky" | "dangerous"

interface AiCheckStatusProps {
  status: AiCheckResult
  title: string
  description: string
  className?: string
}

/**
 * AI Check Status — animated hero component for AI security check results.
 * Shows checking animation (pulse rings + spinner) or result state (icon + text).
 */
export function AiCheckStatus({ status, title, description, className = "" }: AiCheckStatusProps) {
  return (
    <div className={`flex flex-col items-center py-6 ${className}`}>
      {/* Animated icon */}
      <div className="relative mb-4">
        {status === "checking" ? (
          <div className="relative w-20 h-20 flex items-center justify-center">
            {/* Outer pulse rings */}
            <div className="absolute inset-0 rounded-full border-2 border-primary-container/40 animate-ping" />
            <div className="absolute inset-2 rounded-full border-2 border-primary-container/30 animate-ping [animation-delay:0.3s]" />
            <div className="w-16 h-16 rounded-full bg-primary-container/15 border-2 border-primary-container/50 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-primary-container animate-spin" />
            </div>
          </div>
        ) : status === "safe" ? (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]"
            style={{ background: "var(--color-positive-bg)", border: "2px solid var(--color-positive)" }}
          >
            <ShieldCheck
              className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]"
              style={{ color: "var(--color-positive)" }}
            />
          </div>
        ) : status === "risky" ? (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]"
            style={{ background: "var(--color-warning-bg)", border: "2px solid var(--color-warning)" }}
          >
            <AlertTriangle
              className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]"
              style={{ color: "var(--color-warning)" }}
            />
          </div>
        ) : (
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]"
            style={{ background: "var(--error-container)", border: "2px solid var(--color-error)" }}
          >
            <XCircle
              className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]"
              style={{ color: "var(--color-error)" }}
            />
          </div>
        )}
      </div>

      {/* Title */}
      <p
        className={`text-lg font-bold text-center mb-1 [animation:fade-in-up_0.35s_ease_both] ${
          status === "safe"      ? "text-[var(--color-positive)]" :
          status === "risky"     ? "text-[var(--color-warning)]" :
          status === "dangerous" ? "text-[var(--color-error)]" :
          "text-foreground"
        }`}
      >
        {title}
      </p>

      {/* Description */}
      <p className="text-sm text-on-surface-variant text-center max-w-[260px] leading-relaxed [animation:fade-in-up_0.35s_0.08s_ease_both]">
        {description}
      </p>
    </div>
  )
}
