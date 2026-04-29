"use client"

import { useState } from "react"
import { Check, Wallet, Shield, Sparkles, Key, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"

function SuccessContent() {
  const searchParams = useSearchParams()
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
            你有自己的钱包了
          </h1>
          <p className="text-[16px] text-[#cbc3d7] leading-6 px-2">
            你的资产现在由你完全掌控，AI 将帮你安全管理
          </p>
        </div>

        {/* Feature cards */}
        <div className="w-full max-w-sm flex flex-col gap-3">
          <div className="flex items-center gap-4 p-4 bg-[#211e27] border border-[#494454] rounded-[16px]">
            <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(16,185,129,0.10)]">
              <Shield className="w-6 h-6 text-[#10B981]" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-[15px] font-medium text-[#e7e0ed] leading-5">生物识别已开启</h3>
              <p className="text-[13px] text-[#cbc3d7] mt-0.5">每笔交易都需要你的确认</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-[#211e27] border border-[#494454] rounded-[16px]">
            <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(208,188,255,0.08)]">
              <Wallet className="w-6 h-6 text-[#d0bcff]" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-[15px] font-medium text-[#e7e0ed] leading-5">自托管钱包</h3>
              <p className="text-[13px] text-[#cbc3d7] mt-0.5">私钥只存在你的设备上</p>
            </div>
          </div>

          {/* Backup wallet entry - subtle style */}
          {!isBackedUp && (
            <button
              onClick={() => setShowBackupFlow(true)}
              className="flex items-center gap-4 p-4 bg-[#211e27]/60 border border-dashed border-[#494454]/60 rounded-[16px] hover:bg-[#211e27] hover:border-[#494454] transition-all"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(249,115,22,0.08)]">
                <Key className="w-6 h-6 text-[#f97316]/70" strokeWidth={1.5} />
              </div>
              <div className="flex-1 text-left">
                <h3 className="text-[15px] font-medium text-[#958ea0] leading-5">备份助记词</h3>
                <p className="text-[13px] text-[#958ea0]/70 mt-0.5">建议立即备份以防丢失</p>
              </div>
              <ChevronRight className="w-5 h-5 text-[#958ea0]/50" />
            </button>
          )}
        </div>
      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0">
        <Link
          href={homeUrl}
          className="flex items-center justify-center w-full h-14 rounded-[8px] bg-[#a078ff] hover:bg-[#b090ff] text-[#340080] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
        >
          进入钱包
        </Link>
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
