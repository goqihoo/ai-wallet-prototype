"use client"

import { useState } from "react"
import { X, Copy, Share2, Info } from "lucide-react"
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
        <header className="flex items-center justify-between px-4 py-4">
          <div className="w-8" />
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">{t("receive.receiveToken")}</h1>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Content */}
        <div className="px-5 pb-8 flex flex-col items-center">
          {/* Network badge */}
          <div className="flex items-center gap-1.5 mb-6">
            <div className="w-2 h-2 rounded-full bg-safe" />
            <span className="text-xs text-on-surface-variant">{t("receive.baseAddress")}</span>
          </div>

          {/* QR Code */}
          <div className="relative mb-6">
            <div className="rounded-2xl bg-white p-4">
              <svg
                width="180"
                height="180"
                viewBox="0 0 180 180"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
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
          </div>

          {/* Address display */}
          <p className="font-mono text-sm text-foreground text-center mb-2 px-4 break-all">{fullAddress}</p>
          
          {/* Copy feedback */}
          {copied && (
            <p className="text-xs text-safe mb-2">{t("receive.copied")}</p>
          )}

          {/* Warning text */}
          <p className="text-xs text-on-surface-variant/60 text-center mb-8 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#f5a836]" strokeWidth={1.5} />
            {t("receive.networkWarning")}
          </p>

          {/* Action buttons */}
          <div className="w-full grid grid-cols-2 gap-3">
            <button
              onClick={handleCopy}
              className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all active:scale-95 ${isLightMode ? 'bg-surface-container border border-outline-variant/50 text-foreground' : 'bg-surface-container-high text-foreground'}`}
            >
              <Copy className="w-4 h-4" strokeWidth={1.5} />
              {t("receive.copyAddress")}
            </button>
            <button
              onClick={() => {}}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm bg-primary-container text-on-primary-container active:scale-95 transition-all"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
              {t("receive.shareQR")}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
