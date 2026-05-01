"use client"

import { useState, useEffect } from "react"
import { Check, Sparkles, Key } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

// Confetti particle component
function Confetti() {
  const [particles, setParticles] = useState<Array<{
    id: number
    left: number
    delay: number
    duration: number
    color: string
    size: number
    rotation: number
  }>>([])

  useEffect(() => {
    const colors = ["#a78bfa", "#34d399", "#60a5fa", "#f472b6", "#fbbf24", "#f87171", "#4ade80", "#fb923c"]
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 4 + Math.random() * 8,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti-fall"
          style={{
            left: `${p.left}%`,
            top: -20,
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: 2,
            transform: `rotate(${p.rotation}deg)`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  )
}

// Expanding ring effect
function ExpandingRings() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="absolute w-32 h-32 rounded-full border-2 border-primary-accent/40 animate-ring-expand-1" />
      <div className="absolute w-32 h-32 rounded-full border-2 border-primary-accent/30 animate-ring-expand-2" />
      <div className="absolute w-32 h-32 rounded-full border border-primary-accent/20 animate-ring-expand-3" />
    </div>
  )
}

function SuccessContent() {
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const fromExchange = searchParams.get("from") === "exchange"
  const homeUrl = fromExchange ? "/home?from=exchange" : "/home?from=new"
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const { isBackedUp } = useWallet()
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    // Hide confetti after animation
    const timer = setTimeout(() => setShowConfetti(false), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-surface-container relative">
      {/* Confetti celebration */}
      {showConfetti && <Confetti />}

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 min-h-0">
        {/* Success Icon with enhanced animations */}
        <div className="relative mb-8 animate-success-bounce">
          {/* Expanding rings */}
          <ExpandingRings />

          {/* Glow effect - enhanced pulsing */}
          <div className="absolute inset-0 w-32 h-32 -m-2 rounded-full bg-primary-accent opacity-25 blur-3xl animate-glow-pulse" style={{ boxShadow: '0 0 60px var(--primary-accent)' }} />
          
          {/* Main icon container with scale-in animation */}
          <div className="relative flex items-center justify-center w-28 h-28 rounded-full border-2 animate-scale-in" style={{ backgroundColor: 'var(--primary-weak)', borderColor: 'var(--primary-accent)', boxShadow: '0 0 60px var(--primary-accent)' }}>
            <div className="flex items-center justify-center w-16 h-16 rounded-full shadow-lg" style={{ backgroundColor: 'var(--primary-container)' }}>
              <Check className="w-8 h-8 text-white animate-check-draw" strokeWidth={3} />
            </div>
          </div>

          {/* Decorative sparkles - more dynamic */}
          <Sparkles className="absolute -top-3 -right-3 w-7 h-7 text-secondary animate-sparkle-1" />
          <Sparkles className="absolute -bottom-2 -left-4 w-5 h-5 text-tertiary animate-sparkle-2" />
          <Sparkles className="absolute top-1/2 -right-6 w-4 h-4 text-primary-container animate-sparkle-3" />
          <Sparkles className="absolute -top-1 -left-5 w-5 h-5 text-primary-accent animate-sparkle-4" />
        </div>

        {/* Title and description with fade-in */}
        <div className="text-center mt-12 mb-10 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <h1 
            className="text-[32px] font-semibold text-foreground mb-3 leading-10 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            {t("success.title")}
          </h1>
          <p className="text-base text-on-surface-variant leading-6 px-2">
            {t("success.subtitle")}
          </p>
        </div>

      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-2 shrink-0 flex flex-col gap-3">
        {/* Backup entry — prominent card above enter button */}
        {!isBackedUp && (
          <button
            onClick={() => setShowBackupFlow(true)}
            className="flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl bg-surface-container-high border border-primary-container/30 text-left transition-all active:scale-[0.98] hover:border-primary-container/60"
          >
            <div className="w-9 h-9 rounded-full bg-primary-container/15 flex items-center justify-center shrink-0">
              <Key className="w-4 h-4 text-primary-container" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{t("success.backupMnemonic")}</p>
              <p className="text-xs text-on-surface-variant">{t("success.backupDesc")}</p>
            </div>
            <span className="text-xs font-medium text-primary-container shrink-0">{t("common.recommended")}</span>
          </button>
        )}

        <Link
          href={homeUrl}
          className="flex items-center justify-center w-full h-14 rounded-2xl bg-primary-container hover:opacity-90 text-white text-base font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px var(--primary-accent)' }}
        >
          {t("success.enterWallet")}
        </Link>
      </footer>

      {/* Backup Flow */}
      <BackupFlow open={showBackupFlow} onClose={() => setShowBackupFlow(false)} />
    </div>
  )
}

export default function WalletSuccessPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-surface-container" />}>
      <SuccessContent />
    </Suspense>
  )
}
