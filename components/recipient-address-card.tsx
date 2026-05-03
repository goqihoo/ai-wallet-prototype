"use client"

import { Wallet, Loader2, ShieldCheck, AlertTriangle, XCircle } from "lucide-react"
import { useTranslation } from "@/lib/language-context"

export type RiskLevel = "safe" | "risky" | "dangerous"

export interface RecipientAddressCardProps {
  address: string
  checking: boolean
  checked: boolean
  risk: RiskLevel
  formatAddress: (addr: string) => string
}

/** Returns the border class for the card based on checking/risk state. */
function borderClass(checking: boolean, checked: boolean, risk: RiskLevel) {
  if (checking) return "border-2 border-primary-container"
  if (!checked)  return "border border-outline-variant"
  if (risk === "dangerous") return "border-2 border-[var(--color-error)]"
  if (risk === "risky")     return "border-2 border-[var(--color-warning)]"
  if (risk === "safe")      return "border-2 border-[var(--color-positive)]"
  return "border border-outline-variant"
}

export function RecipientAddressCard({
  address,
  checking,
  checked,
  risk,
  formatAddress,
}: RecipientAddressCardProps) {
  const { t } = useTranslation()

  const iconBg =
    checking                        ? "bg-primary-container/20" :
    checked && risk === "dangerous" ? "bg-[var(--error-container)]" :
    checked && risk === "risky"     ? "bg-[var(--color-warning-bg)]" :
    checked && risk === "safe"      ? "bg-[var(--color-positive-bg)]" :
    "bg-primary-container/20"

  const iconColor =
    checking                        ? "text-primary-container" :
    checked && risk === "dangerous" ? "text-[var(--color-error)]" :
    checked && risk === "risky"     ? "text-[var(--color-warning)]" :
    checked && risk === "safe"      ? "text-[var(--color-positive)]" :
    "text-primary-container"

  const addressColor =
    checked && risk === "safe"      ? "font-bold text-[var(--color-positive)]" :
    checked && risk === "risky"     ? "font-semibold text-[var(--color-warning)]" :
    checked && risk === "dangerous" ? "font-semibold text-[var(--color-error)]" :
    "font-medium text-foreground"

  return (
    <div className="mb-2">
      {/* Card */}
      <div
        className={`px-4 py-4 bg-background rounded-[18px] relative overflow-hidden transition-all min-h-[80px] flex flex-col justify-center ${borderClass(checking, checked, risk)}`}
      >
        {/* Scan animation overlay */}
        {checking && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[18px]">
            <div className="scan-line absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--color-primary-container)] to-transparent opacity-90" />
            <div className="scan-trail absolute left-0 right-0 h-16 bg-gradient-to-b from-[var(--color-primary-container)]/20 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-[1px] bg-[var(--color-primary-container)]/40 scan-pulse" />
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-[var(--color-primary-container)]/40 scan-pulse" />
          </div>
        )}

        <style>{`
          @keyframes scanLine {
            0%   { top: -4px; opacity: 0; }
            5%   { opacity: 1; }
            95%  { opacity: 1; }
            100% { top: calc(100% + 4px); opacity: 0; }
          }
          @keyframes scanTrail {
            0%   { top: -64px; }
            100% { top: 100%; }
          }
          @keyframes scanPulse {
            0%, 100% { opacity: 0.2; }
            50%      { opacity: 0.7; }
          }
          .scan-line  { animation: scanLine  1.4s cubic-bezier(0.4,0,0.6,1) infinite; }
          .scan-trail { animation: scanTrail 1.4s cubic-bezier(0.4,0,0.6,1) infinite; }
          .scan-pulse { animation: scanPulse 1.4s ease-in-out infinite; }
        `}</style>

        <div className="flex items-center gap-3">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-[12px] shrink-0 flex items-center justify-center ${iconBg}`}>
            <Wallet className={`w-6 h-6 ${iconColor}`} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs text-on-surface-variant">{t("send.recipientAddress")}</p>

              {checking && (
                <div className="flex items-center gap-1 text-primary-container">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="text-xs">{t("send.checking")}</span>
                </div>
              )}
              {checked && risk === "safe" && (
                <div className="flex items-center gap-1 text-[var(--color-positive)]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="text-xs font-semibold">{t("send.noRisk")}</span>
                </div>
              )}
              {checked && risk === "risky" && (
                <div className="flex items-center gap-1 text-[var(--color-warning)]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span className="text-xs font-semibold">{t("send.risky")}</span>
                </div>
              )}
              {checked && risk === "dangerous" && (
                <div className="flex items-center gap-1 text-[var(--color-error)]">
                  <XCircle className="w-3.5 h-3.5" />
                  <span className="text-xs font-semibold">{t("send.dangerous")}</span>
                </div>
              )}
            </div>

            <p className={`text-sm font-mono truncate ${addressColor}`}>
              {formatAddress(address)}
            </p>
          </div>
        </div>
      </div>

      {/* Risk / dangerous warning banners — shown directly below the card */}
      {checked && risk === "risky" && (
        <div className="flex items-start gap-2.5 px-3 py-2.5 mt-1.5 rounded-xl bg-[var(--color-warning-bg)] border border-[var(--color-warning)]/30">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-warning)]" />
          <div>
            <p className="text-xs font-semibold mb-0.5 text-[var(--color-warning)]">{t("send.riskyAddressTitle")}</p>
            <p className="text-xs leading-relaxed text-[var(--color-warning)]">{t("send.riskyAddressDesc")}</p>
          </div>
        </div>
      )}
      {checked && risk === "dangerous" && (
        <div className="flex items-start gap-2.5 px-3 py-2.5 mt-1.5 rounded-xl bg-[var(--error-container)] border border-[var(--color-error)]/30">
          <XCircle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-error)]" />
          <div>
            <p className="text-xs font-semibold mb-0.5 text-[var(--color-error)]">{t("send.dangerousAddressTitle")}</p>
            <p className="text-xs leading-relaxed text-[var(--color-error)]">{t("send.dangerousAddressDesc")}</p>
          </div>
        </div>
      )}
    </div>
  )
}
