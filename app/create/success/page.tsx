"use client"

import { useState } from "react"
import { Check, Sparkles, Key } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

function SuccessContent() {
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const fromExchange = searchParams.get("from") === "exchange"
  const homeUrl = fromExchange ? "/home?from=exchange" : "/home?from=new"
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const { isBackedUp } = useWallet()

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 min-h-0">
        {/* Success Icon */}
        <div className="relative mb-8">
          {/* Glow effect */}
          <div className="absolute inset-0 w-28 h-28 rounded-full bg-[#10B981] opacity-20 blur-2xl" />
          
          {/* Main icon container */}
          <div className="relative flex items-center justify-center w-28 h-28 rounded-full bg-[rgba(16,185,129,0.10)] border border-[rgba(16,185,129,0.25)]">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#10B981]">
              <Check className="w-8 h-8 text-[#0d1117]" strokeWidth={3} />
            </div>
          </div>

          {/* Decorative sparkles */}
          <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-[#d0bcff] animate-pulse" />
          <Sparkles className="absolute -bottom-1 -left-3 w-4 h-4 text-[#ffb869] animate-pulse" style={{ animationDelay: '0.3s' }} />
        </div>

        {/* Title and description */}
        <div className="text-center mb-10">
          <h1 
            className="text-[32px] font-semibold text-[#e7e0ed] mb-3 leading-10 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            {t("success.title")}
          </h1>
          <p className="text-[16px] text-[#cbc3d7] leading-6 px-2">
            {t("success.subtitle")}
          </p>
        </div>

      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0 flex flex-col gap-3">
        <Link
          href={homeUrl}
          className="flex items-center justify-center w-full h-14 rounded-[8px] bg-[#a078ff] hover:bg-[#b090ff] text-[#340080] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
        >
          {t("success.enterWallet")}
        </Link>

        {/* Backup entry — subtle ghost button below */}
        {!isBackedUp && (
          <button
            onClick={() => setShowBackupFlow(true)}
            className="flex items-center justify-center gap-2 w-full h-12 rounded-[8px] bg-transparent border border-[#2c2832] text-[#958ea0] text-[14px] font-medium hover:border-[#494454] hover:text-[#cbc3d7] transition-all"
          >
            <Key className="w-4 h-4" strokeWidth={1.8} />
            {t("success.backupMnemonic")}
          </button>
        )}
      </footer>

      {/* Backup Flow */}
      <BackupFlow open={showBackupFlow} onClose={() => setShowBackupFlow(false)} />
    </div>
  )
}

export default function WalletSuccessPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#15121b]" />}>
      <SuccessContent />
    </Suspense>
  )
}
