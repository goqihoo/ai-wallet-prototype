"use client"

import { useState } from "react"
import { X, Copy, Share2, Info, Check } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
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
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [copied, setCopied] = useState(false)
  const { isBackedUp, onboardingMethod } = useWallet()
  
  // Only require backup for newly created wallets, not imported ones
  const needsBackup = onboardingMethod === "new" && !isBackedUp
  const address = "0x742d...12B44e"
  const fullAddress = "0x742dF6e5e8A2B5B3C1D4E9F0A1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D612B44e"

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy address:", err)
    }
  }

  const handleShare = async () => {
    // Check if Web Share API is available
    if (navigator.share) {
      try {
        await navigator.share({
          title: t("receive.receiveToken"),
          text: `${t("receive.networkWarning")}\n\n${fullAddress}`,
        })
      } catch (err) {
        // User cancelled or share failed - fall back to copy
        if ((err as Error).name !== "AbortError") {
          handleCopy()
        }
      }
    } else {
      // Fallback: copy address to clipboard
      handleCopy()
    }
  }

  // If needs backup, show backup flow first
  if (needsBackup) {
    return (
      <>
        <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
          <SheetContent side="bottom" className="bg-background rounded-t-[28px] p-0 border-0 outline-none">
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
          </SheetContent>
        </Sheet>
        <BackupFlow 
          open={showBackupFlow} 
          onClose={() => setShowBackupFlow(false)}
          onComplete={() => setShowBackupFlow(false)}
        />
      </>
    )
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="bg-background rounded-t-[28px] p-0 border-0 outline-none">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("receive.receiveToken")}</h2>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-surface-container-high transition-colors">
              <svg className="w-5 h-5 text-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h6v6h-6z" />
              </svg>
            </button>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="px-5 pt-6 pb-8 flex flex-col items-center gap-6 overflow-y-auto">
          {/* QR Code - Large and prominent */}
          <div className="rounded-3xl bg-white p-6 shadow-lg w-full max-w-sm">
            <svg
              width="100%"
              viewBox="0 0 180 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="aspect-square"
            >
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
              {/* Data modules */}
              {[70,78,86,94,102,110].map((x) =>
                [10,18,26,34,42,50,58].map((y) => {
                  const hash = (x * 7 + y * 13) % 10
                  return hash > 4 ? <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" fill="#1a1721" /> : null
                })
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
          </div>

          {/* Address display with copy button */}
          <div className="flex items-center gap-2 justify-center">
            <span className="font-mono text-sm text-foreground">{address}</span>
            <button onClick={handleCopy} className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors">
              <Copy className="w-4 h-4 text-on-surface-variant" strokeWidth={1.5} />
            </button>
          </div>

          {/* Network warning */}
          <p className="text-xs text-on-surface-variant text-center leading-relaxed">
            {t("receive.networkWarning")}
          </p>

          {/* Action buttons - Side by side */}
          <div className="w-full flex gap-3">
            <button
              onClick={handleCopy}
              className="flex-1 py-3.5 rounded-2xl font-semibold text-sm bg-surface-container-high text-foreground hover:bg-surface-container-highest transition-colors active:scale-95 flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  {t("receive.copied")}
                </>
              ) : (
                t("receive.copyAddress")
              )}
            </button>
            <button
              onClick={handleShare}
              className="flex-1 py-3.5 rounded-2xl font-semibold text-sm bg-primary-container text-on-primary-container active:scale-95 transition-all"
            >
              {t("receive.shareQR")}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
