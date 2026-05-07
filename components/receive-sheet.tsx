"use client"

import { useState } from "react"
import Image from "next/image"
import { X, Copy, Share2, Info, Check } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { NETWORKS } from "@/lib/networks"

interface ReceiveSheetProps {
  open: boolean
  onClose: () => void
}

export function ReceiveSheet({ open, onClose }: ReceiveSheetProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const { isBackedUp, onboardingMethod, currentChain } = useWallet()
  const isLightMode = currentDef?.mode === 'light'
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [copied, setCopied] = useState(false)
  
  // Get current network
  const chain = NETWORKS.find(n => n.id === currentChain) || NETWORKS[0]
  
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
      <SheetContent side="bottom" className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">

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
      <SheetContent side="bottom" className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("receive.receiveToken")}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-foreground" />
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 px-5 pt-6 pb-8 flex flex-col items-center gap-5 overflow-hidden">
          {/* QR Code - Large and prominent */}
          {(() => {
            // Light theme: classic white bg + dark modules
            // Dark theme: surface-container-highest bg + theme primary-container colored modules
            const qrBg = isLightMode ? "#ffffff" : "var(--surface-container-highest)"
            const qrFg = isLightMode ? "#1a1721" : "var(--primary-container)"
            const cardStyle: React.CSSProperties = isLightMode
              ? { background: "#ffffff", boxShadow: "0 4px 20px rgba(0,0,0,0.10)" }
              : { background: "var(--surface-container-highest)", boxShadow: "0 4px 24px rgba(0,0,0,0.5)", border: "1px solid var(--outline-variant)" }

            const BgRect = () => <rect width="180" height="180" style={{ fill: qrBg }} />
            const M = ({ x, y, w = 6, h = 6, rx = 0 }: { x: number; y: number; w?: number; h?: number; rx?: number }) => (
              <rect x={x} y={y} width={w} height={h} rx={rx} style={{ fill: qrFg }} />
            )
            const Hole = ({ x, y, w = 34, h = 34, rx = 2 }: { x: number; y: number; w?: number; h?: number; rx?: number }) => (
              <rect x={x} y={y} width={w} height={h} rx={rx} style={{ fill: qrBg }} />
            )

            return (
              <div className="rounded-3xl p-5 w-full max-w-xs shrink-0 relative" style={cardStyle}>
                <svg width="100%" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="aspect-square">
                  <BgRect />
                  {/* Top-left finder */}
                  <M x={10} y={10} w={50} h={50} rx={4} />
                  <Hole x={18} y={18} />
                  <M x={24} y={24} w={22} h={22} rx={1} />
                  {/* Top-right finder */}
                  <M x={120} y={10} w={50} h={50} rx={4} />
                  <Hole x={128} y={18} />
                  <M x={134} y={24} w={22} h={22} rx={1} />
                  {/* Bottom-left finder */}
                  <M x={10} y={120} w={50} h={50} rx={4} />
                  <Hole x={18} y={128} />
                  <M x={24} y={134} w={22} h={22} rx={1} />
                  {/* Data modules - right column */}
                  {[70,78,86,94,102,110].map((x) =>
                    [10,18,26,34,42,50,58].map((y) => {
                      const hash = (x * 7 + y * 13) % 10
                      return hash > 4 ? <M key={`${x}-${y}`} x={x} y={y} /> : null
                    })
                  )}
                  {/* Data modules - bottom area */}
                  {[10,18,26,34,42,50,58,66,74,82,90,98,106,114,122,130,138,146,154,162].map((x) =>
                    [70,78,86,94,102,110,118,126,134,142,150,158,166].map((y) => {
                      const hash = (x * 13 + y * 7) % 10
                      return hash > 4 ? <M key={`d-${x}-${y}`} x={x} y={y} /> : null
                    })
                  )}
                  {/* Timing patterns */}
                  {[68,76,84,92,100,108,116].map((x, i) =>
                    i % 2 === 0 ? <M key={`t-${x}`} x={x} y={62} /> : null
                  )}
                  {[68,76,84,92,100,108,116].map((y, i) =>
                    i % 2 === 0 ? <M key={`tv-${y}`} x={62} y={y} /> : null
                  )}
                </svg>
                
                {/* Network icon overlay in center */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="rounded-full w-14 h-14 flex items-center justify-center" style={cardStyle}>
                    <Image 
                      src={chain.logo} 
                      alt={chain.name} 
                      width={48} 
                      height={48} 
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )
          })()}

          {/* Address display with copy button */}
          <div className="flex items-center gap-2 justify-center">
            <span className="font-mono text-sm text-foreground">{address}</span>
            <button onClick={handleCopy} className="p-1.5 hover:bg-surface-container-high rounded-lg transition-colors">
              <Copy className="w-4 h-4 text-on-surface-variant" strokeWidth={1.5} />
            </button>
          </div>

          {/* Network warning */}
          <p className="text-xs text-on-surface-variant text-center leading-relaxed">
            {t("receive.networkWarning", { network: chain.name })}
          </p>

          {/* Spacer to push buttons down */}
          <div className="flex-1" />

          {/* Action buttons - Side by side */}
          <div className="w-full flex gap-3 mt-auto">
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
