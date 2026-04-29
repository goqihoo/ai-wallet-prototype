"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

// ─── Background Animation Canvas ───────────────────────────────────────────

function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animFrame: number
    let w = 0
    let h = 0
    let startTime = Date.now()

    // Orbit configuration
    interface Orbit {
      radius: number
      speed: number
      particles: { angle: number; size: number; opacity: number }[]
    }

    const orbits: Orbit[] = []
    const ORBIT_COUNT = 4

    // Pulse waves expanding from center
    interface PulseWave {
      radius: number
      opacity: number
      speed: number
    }
    const pulseWaves: PulseWave[] = []

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initOrbits()
    }

    function initOrbits() {
      orbits.length = 0
      const baseRadius = Math.min(w, h) * 0.12
      for (let i = 0; i < ORBIT_COUNT; i++) {
        const particleCount = 3 + i * 2
        const particles = []
        for (let j = 0; j < particleCount; j++) {
          particles.push({
            angle: (Math.PI * 2 * j) / particleCount + Math.random() * 0.3,
            size: 1.5 + Math.random() * 1.5,
            opacity: 0.4 + Math.random() * 0.4,
          })
        }
        orbits.push({
          radius: baseRadius * (1.2 + i * 0.7),
          speed: (0.0003 + i * 0.00015) * (i % 2 === 0 ? 1 : -1),
          particles,
        })
      }
    }

    function spawnPulse() {
      if (pulseWaves.length < 3) {
        pulseWaves.push({
          radius: 0,
          opacity: 0.35,
          speed: 0.4 + Math.random() * 0.2,
        })
      }
    }

    function tick() {
      const elapsed = Date.now() - startTime
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h * 0.5

      // Background ambient glow
      const ambientGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.6)
      ambientGlow.addColorStop(0, "rgba(120, 80, 220, 0.08)")
      ambientGlow.addColorStop(0.5, "rgba(80, 60, 160, 0.04)")
      ambientGlow.addColorStop(1, "rgba(21, 18, 27, 0)")
      ctx.fillStyle = ambientGlow
      ctx.fillRect(0, 0, w, h)

      // Draw expanding pulse waves
      for (let i = pulseWaves.length - 1; i >= 0; i--) {
        const wave = pulseWaves[i]
        wave.radius += wave.speed
        wave.opacity -= 0.002

        if (wave.opacity <= 0) {
          pulseWaves.splice(i, 1)
          continue
        }

        ctx.beginPath()
        ctx.arc(cx, cy, wave.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(140, 100, 255, ${wave.opacity})`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // Spawn new pulse periodically
      if (elapsed % 2500 < 16) {
        spawnPulse()
      }

      // Draw orbit rings and particles
      for (const orbit of orbits) {
        // Draw subtle orbit ring
        ctx.beginPath()
        ctx.arc(cx, cy, orbit.radius, 0, Math.PI * 2)
        ctx.strokeStyle = "rgba(100, 80, 160, 0.12)"
        ctx.lineWidth = 0.5
        ctx.stroke()

        // Update and draw particles
        for (const p of orbit.particles) {
          p.angle += orbit.speed * 16
          const px = cx + Math.cos(p.angle) * orbit.radius
          const py = cy + Math.sin(p.angle) * orbit.radius

          // Particle glow
          const particleGlow = ctx.createRadialGradient(px, py, 0, px, py, p.size * 4)
          particleGlow.addColorStop(0, `rgba(160, 120, 255, ${p.opacity * 0.5})`)
          particleGlow.addColorStop(1, "rgba(160, 120, 255, 0)")
          ctx.fillStyle = particleGlow
          ctx.beginPath()
          ctx.arc(px, py, p.size * 4, 0, Math.PI * 2)
          ctx.fill()

          // Particle core
          ctx.beginPath()
          ctx.arc(px, py, p.size, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(200, 170, 255, ${p.opacity})`
          ctx.fill()
        }
      }

      // Central core with breathing effect
      const breathe = Math.sin(elapsed * 0.002) * 0.15 + 1
      const coreRadius = Math.min(w, h) * 0.06 * breathe

      // Outer glow layers
      for (let i = 3; i >= 0; i--) {
        const glowRadius = coreRadius * (2.5 + i * 0.8)
        const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius)
        glowGrad.addColorStop(0, `rgba(140, 100, 255, ${0.08 - i * 0.015})`)
        glowGrad.addColorStop(1, "rgba(140, 100, 255, 0)")
        ctx.fillStyle = glowGrad
        ctx.beginPath()
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      // Core gradient
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius)
      coreGrad.addColorStop(0, "rgba(200, 170, 255, 0.9)")
      coreGrad.addColorStop(0.5, "rgba(140, 100, 255, 0.7)")
      coreGrad.addColorStop(1, "rgba(100, 70, 200, 0.4)")
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2)
      ctx.fill()

      // Inner bright spot
      const innerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius * 0.4)
      innerGrad.addColorStop(0, "rgba(255, 255, 255, 0.6)")
      innerGrad.addColorStop(1, "rgba(255, 255, 255, 0)")
      ctx.fillStyle = innerGrad
      ctx.beginPath()
      ctx.arc(cx, cy, coreRadius * 0.4, 0, Math.PI * 2)
      ctx.fill()

      animFrame = requestAnimationFrame(tick)
    }

    resize()
    tick()

    const ro = new ResizeObserver(() => {
      resize()
    })
    ro.observe(canvas)

    return () => {
      cancelAnimationFrame(animFrame)
      ro.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  )
}

// ─── Language Picker ─────────────────────────────────────────────────────────

function LanguagePicker() {
  const { language, setLanguage, languageFlags: flags, languageNames: names } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] bg-[#211e27]/70 hover:bg-[#2c2832] border border-[#2c2832] hover:border-[#494454] transition-all"
        aria-label="Select language"
      >
        <span className="text-[15px] leading-none">{flags[language]}</span>
        <ChevronDown className={`w-3 h-3 text-[#958ea0] transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-44 bg-[#1e1b24] border border-[#2c2832] rounded-[14px] overflow-hidden shadow-xl z-50">
          {LANGUAGES.map(lang => (
            <button
              key={lang}
              onClick={() => { setLanguage(lang); setOpen(false) }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                lang === language ? "bg-[#a078ff]/10" : "hover:bg-[#2c2832]"
              }`}
            >
              <span className="text-[17px] leading-none">{flags[lang]}</span>
              <span className={`text-[13px] ${lang === language ? "text-[#a078ff] font-medium" : "text-[#cbc3d7]"}`}>
                {names[lang]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Onboarding Card ─────────────────────────────────────────────────────────

interface OnboardingOption {
  icon: React.ReactNode
  titleKey: string
  descKey: string
  href?: string
  isDrawer?: boolean
}

function OnboardingCard({ option }: { option: OnboardingOption }) {
  const { t } = useTranslation()
  const content = (
    <>
      <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(208,188,255,0.08)] text-[#d0bcff]">
        {option.icon}
      </div>
      <div className="flex-1 text-left">
        <h3 className="text-[16px] font-medium text-[#e7e0ed] leading-6">{t(option.titleKey)}</h3>
        <p className="text-[14px] text-[#cbc3d7] mt-0.5 leading-5">{t(option.descKey)}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-[#958ea0] group-hover:text-[#e7e0ed] transition-colors" />
    </>
  )

  if (option.isDrawer) {
    return (
      <ImportDrawer>
        <button className="w-full flex items-center gap-4 p-4 bg-[#211e27] hover:bg-[#2c2832] border border-[#494454] rounded-[16px] transition-all duration-200 active:scale-[0.98] group">
          {content}
        </button>
      </ImportDrawer>
    )
  }

  return (
    <Link
      href={option.href || "/"}
      className="w-full flex items-center gap-4 p-4 bg-[#211e27] hover:bg-[#2c2832] border border-[#494454] rounded-[16px] transition-all duration-200 active:scale-[0.98] group"
    >
      {content}
    </Link>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const { t } = useTranslation()

  const options: OnboardingOption[] = [
    {
      icon: <Grid2x2 className="w-6 h-6" strokeWidth={1.5} />,
      titleKey: "onboarding.fromExchange",
      descKey: "onboarding.fromExchangeDesc",
      href: "/create/biometric?from=exchange",
    },
    {
      icon: <Download className="w-6 h-6" strokeWidth={1.5} />,
      titleKey: "onboarding.importWallet",
      descKey: "onboarding.importWalletDesc",
      isDrawer: true,
    },
    {
      icon: <Plus className="w-6 h-6" strokeWidth={1.5} />,
      titleKey: "onboarding.createWallet",
      descKey: "onboarding.createWalletDesc",
      href: "/create/biometric",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-[#15121b]">

      {/* ── Top animation zone ── */}
      <div className="relative flex-1 min-h-0" style={{ minHeight: "45vh" }}>
        <HeroCanvas />

        {/* Logo top-left, language top-right – float above canvas */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 pt-12 z-10">
          <div className="flex items-center gap-3">
            <Logo className="w-8 h-8" />
            <span
              className="text-[20px] font-semibold text-[#e7e0ed] tracking-tight"
              style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
            >
              Omniporta
            </span>
          </div>
          <LanguagePicker />
        </div>

        {/* Fade out to dark at the bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-b from-transparent to-[#15121b] pointer-events-none" />
      </div>

      {/* ── Bottom content zone ── */}
      <div className="flex flex-col px-5 pb-4 max-w-sm mx-auto w-full">

        {/* Hero text */}
        <div className="text-center mb-6">
          <h1
            className="text-[28px] font-semibold text-[#e7e0ed] mb-2 leading-[1.25] tracking-[-0.01em]"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
          >
            {t("onboarding.heroTitle")}
          </h1>
          <p className="text-[14px] text-[#958ea0] leading-6">
            {t("onboarding.heroSubtitle")}
          </p>
        </div>

        {/* Option cards */}
        <div className="flex flex-col gap-3">
          {options.map((option, index) => (
            <OnboardingCard key={index} option={option} />
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="px-5 pb-10 pt-3">
        <p className="text-center text-[12px] text-[#958ea0] leading-4">
          {t("onboarding.termsPrefix")}
          <button className="text-[#d0bcff] hover:underline mx-1">{t("onboarding.termsLink")}</button>
          {t("onboarding.termsAnd")}
          <button className="text-[#d0bcff] hover:underline mx-1">{t("onboarding.privacyLink")}</button>
        </p>
      </footer>
    </div>
  )
}
