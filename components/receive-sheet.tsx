"use client"

import { useState } from "react"
import { X, Copy, Share2, Eye, Info } from "lucide-react"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

interface ReceiveSheetProps {
  open: boolean
  onClose: () => void
}

export function ReceiveSheet({ open, onClose }: ReceiveSheetProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const [copied, setCopied] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const { isBackedUp, onboardingMethod } = useWallet()
  
  // Only require backup for newly created wallets, not imported ones
  const needsBackup = onboardingMethod === "new" && !isBackedUp
  const address = "0x742d...12B44e"
  const fullAddress = "0x742dF6e5e8A2B5B3C1D4E9F0A1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D612B44e"

  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!open) return null

  // If needs backup, show backup flow first
  if (needsBackup) {
    return (
      <>
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Backup prompt sheet */}
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>

            {/* Content */}
            <div className="px-5 py-8 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[#f97316]/10 flex items-center justify-center mb-4">
                <Info className="w-8 h-8 text-[#f97316]" />
              </div>
              <h2 className="text-[20px] font-semibold text-foreground mb-2 text-center">{t("receive.backupFirst")}</h2>
              <p className="text-sm text-on-surface-variant text-center mb-6 leading-relaxed">
                {t("receive.backupFirstDesc")}
              </p>
              <button
                onClick={() => setShowBackupFlow(true)}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container mb-3"
              >
                {t("receive.backupNow")}
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-medium bg-surface-container-high text-on-surface-variant"
              >
                {t("receive.later")}
              </button>
            </div>
          </div>
        </div>
        <BackupFlow 
          open={showBackupFlow} 
          onClose={() => setShowBackupFlow(false)}
          onComplete={() => setShowBackupFlow(false)}
        />
      </>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative bg-background rounded-t-3xl w-full max-w-[430px] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Drag handle + Header */}
        <div className="shrink-0 pt-3 pb-4 px-5">
          <div className="flex justify-center mb-4">
            <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
          </div>
          <div className="flex items-center justify-between">
            <div className="w-9" />
            <h1 className="text-lg font-semibold text-foreground">{t("receive.receiveToken")}</h1>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
            >
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-5 pb-6">
            {/* Network info - compact */}
            <div className="flex items-center gap-2 mb-6 px-3 py-2 rounded-xl bg-surface-container-high/50">
              <div className="w-2 h-2 rounded-full bg-safe" />
              <p className="text-xs text-on-surface-variant font-medium">{t("receive.baseAddress")}</p>
            </div>

            {/* QR Code Section */}
            <div className="mb-8">
              <div className={`rounded-2xl p-6 flex flex-col items-center gap-4 ${isLightMode ? 'bg-surface-container border border-outline-variant/50' : 'phantom-card'}`}>
                {/* QR Code */}
                <svg
                  width="160"
                  height="160"
                  viewBox="0 0 180 180"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="drop-shadow-lg"
                >
                  {/* QR pattern - simplified realistic QR */}
                  <rect width="180" height="180" fill="white" />
                  {/* Top-left finder */}
                  <rect x="10" y="10" width="50" height="50" rx="4" fill="#1a1721" />
                  <rect x="18" y="18" width="34" height="34" rx="2" fill="white" />
                  <rect x="24" y="24" width="22" height="22" rx="1" fill="#1a1721" />
                  {/* Top-right finder */}
                  <rect x="120" y="10" width="50" height="50" rx="4" fill="#1a1721" />
                  <rect x="128" y="18" width="34" height="34" rx="2" fill="white" />
                  <rect x="134" y="24" width="22" height="22" rx="1" fill="#1a1721" />
                  {/* Bottom-left finder */}
                  <rect x="10" y="120" width="50" height="50" rx="4" fill="#1a1721" />
                  <rect x="18" y="128" width="34" height="34" rx="2" fill="white" />
                  <rect x="24" y="134" width="22" height="22" rx="1" fill="#1a1721" />
                  {/* Data modules (simplified pattern) */}
                  {[70,78,86,94,102,110].map((x) =>
                    [10,18,26,34,42,50,58].map((y) =>
                      Math.random() > 0.5 ? <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" fill="#1a1721" /> : null
                    )
                  )}
                  {[10,18,26,34,42,50,58,66,74,82,90,98,106,114,122,130,138,146,154,162].map((x) =>
                    [70,78,86,94,102,110,118,126,134,142,150,158,166].map((y) => {
                      const hash = (x * 13 + y * 7) % 10
                      return hash > 4 ? <rect key={`d-${x}-${y}`} x={x} y={y} width="6" height="6" fill="#1a1721" /> : null
                    })
                  )}
                  {/* Timing patterns */}
                  {[68,76,84,92,100,108,116].map((x, i) =>
                    i % 2 === 0 ? <rect key={`t-${x}`} x={x} y="62" width="6" height="6" fill="#1a1721" /> : null
                  )}
                  {[68,76,84,92,100,108,116].map((y, i) =>
                    i % 2 === 0 ? <rect key={`tv-${y}`} x="62" y={y} width="6" height="6" fill="#1a1721" /> : null
                  )}
                </svg>

                {/* Center logo overlay */}
                <div className="absolute">
                  <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shadow-lg border-2 border-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2.5" />
                      <path d="M8 12h8M12 8v8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Address Section */}
            <div className="mb-8">
              <p className="text-xs text-on-surface-variant font-medium mb-2.5 uppercase tracking-wide">{t("receive.walletAddress")}</p>
              <button
                onClick={handleCopy}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl active:scale-95 transition-all ${isLightMode ? 'bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high' : 'phantom-row'}`}
              >
                <span className="flex-1 text-left font-mono text-sm text-foreground break-all">{address}</span>
                <Copy className="w-4 h-4 text-primary-container shrink-0" strokeWidth={1.5} />
              </button>
              {copied && (
                <p className="text-xs text-positive mt-2">{t("receive.copied")}</p>
              )}
            </div>

            {/* Network Warning */}
            <div className={`flex items-start gap-3 px-4 py-3 rounded-xl ${isLightMode ? 'bg-[#f5a83620] border border-[#f5a836]/30' : 'bg-[#f5a83620]'}`}>
              <Info className="w-4 h-4 text-[#f5a836] shrink-0 mt-0.5" strokeWidth={1.5} />
              <p className="text-xs text-[#f5a836] leading-relaxed">{t("receive.networkWarning")}</p>
            </div>
          </div>
        </div>

        {/* Action buttons - sticky bottom */}
        <div className="shrink-0 px-5 py-4 bg-background/80 backdrop-blur-sm border-t border-outline-variant/20">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all active:scale-95 ${isLightMode ? 'bg-surface-container border border-outline-variant/50 text-foreground hover:bg-surface-container-high' : 'phantom-row text-foreground'}`}
            >
              <Copy className="w-4 h-4" strokeWidth={1.5} />
              {t("receive.copyAddress")}
            </button>
            <button
              onClick={() => {}}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm bg-primary-container text-on-primary-container hover:brightness-110 active:scale-95 transition-all glow-primary"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
              {t("receive.shareQR")}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
