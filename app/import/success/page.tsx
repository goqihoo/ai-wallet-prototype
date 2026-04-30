"use client"

import { Check, Wallet, Shield, Sparkles } from "lucide-react"
import Link from "next/link"

export default function ImportSuccessPage() {
  return (
    <div className="h-screen overflow-hidden flex flex-col bg-surface-container">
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
            className="text-[32px] font-semibold text-foreground mb-3 leading-10 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            你的钱包回来了
          </h1>
          <p className="text-base text-[#cbc3d7] leading-6 px-2">
            你的资产现在由你完全掌控，AI 将帮你安全管理
          </p>
        </div>

        {/* Feature cards */}
        <div className="w-full max-w-sm flex flex-col gap-3">
          <div className="flex items-center gap-4 p-4 bg-surface-container-high border border-outline rounded-xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(16,185,129,0.10)]">
              <Shield className="w-6 h-6 text-[#10B981]" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-foreground leading-5">生物识别已开启</h3>
              <p className="text-xs text-[#cbc3d7] mt-0.5">每笔交易都需要你的确认</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-surface-container-high border border-outline rounded-xl">
            <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(208,188,255,0.08)]">
              <Wallet className="w-6 h-6 text-[#d0bcff]" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-foreground leading-5">自托管钱包</h3>
              <p className="text-xs text-[#cbc3d7] mt-0.5">私钥只存在你的设备上</p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0">
        <Link
          href="/home?from=import"
          className="flex items-center justify-center w-full h-14 rounded-lg bg-[#a078ff] hover:bg-[#b090ff] text-[#340080] text-base font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
        >
          进入钱包
        </Link>
      </footer>
    </div>
  )
}
