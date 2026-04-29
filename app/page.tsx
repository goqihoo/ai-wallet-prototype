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
// AI 守护感：柔和的护盾层 + 智能粒子流动 + 呼吸光晕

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

    // 流动粒子 - 代表数据在被 AI 保护下安全流动
    interface Particle {
      x: number
      y: number
      targetX: number
      targetY: number
      size: number
      speed: number
      opacity: number
      hue: number
    }
    const particles: Particle[] = []
    const PARTICLE_COUNT = 35

    // 护盾弧线 - 代表保护层
    interface ShieldArc {
      startAngle: number
      length: number
      radius: number
      speed: number
      opacity: number
      width: number
    }
    const shieldArcs: ShieldArc[] = []

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initParticles()
      initShieldArcs()
    }

    function initParticles() {
      particles.length = 0
      const cx = w / 2
      const cy = h * 0.48
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const angle = Math.random() * Math.PI * 2
        const dist = 30 + Math.random() * Math.min(w, h) * 0.35
        particles.push({
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          targetX: cx + Math.cos(angle + 0.5) * (dist * 0.8),
          targetY: cy + Math.sin(angle + 0.5) * (dist * 0.8),
          size: 1 + Math.random() * 2,
          speed: 0.003 + Math.random() * 0.004,
          opacity: 0.2 + Math.random() * 0.5,
          hue: 250 + Math.random() * 30, // 紫色系
        })
      }
    }

    function initShieldArcs() {
      shieldArcs.length = 0
      const baseRadius = Math.min(w, h) * 0.28
      // 多层护盾弧线
      const configs = [
        { r: baseRadius * 0.6, count: 2, speed: 0.003 },
        { r: baseRadius * 0.85, count: 3, speed: -0.002 },
        { r: baseRadius * 1.1, count: 2, speed: 0.0015 },
      ]
      for (const cfg of configs) {
        for (let i = 0; i < cfg.count; i++) {
          shieldArcs.push({
            startAngle: (Math.PI * 2 * i) / cfg.count + Math.random() * 0.5,
            length: 0.4 + Math.random() * 0.8, // 弧长（弧度）
            radius: cfg.r,
            speed: cfg.speed * (Math.random() > 0.5 ? 1 : -1),
            opacity: 0.15 + Math.random() * 0.2,
            width: 1.5 + Math.random() * 1.5,
          })
        }
      }
    }

    function tick() {
      const time = Date.now() * 0.001
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h * 0.48

      // 背景渐变 - 柔和的紫色光晕
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.7)
      bgGrad.addColorStop(0, "rgba(100, 70, 180, 0.06)")
      bgGrad.addColorStop(0.4, "rgba(80, 50, 150, 0.03)")
      bgGrad.addColorStop(1, "rgba(21, 18, 27, 0)")
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // 中心呼吸光晕 - AI 核心
      const breathe = Math.sin(time * 1.5) * 0.2 + 1
      const coreSize = Math.min(w, h) * 0.12 * breathe

      // 多层柔和光晕
      for (let i = 4; i >= 0; i--) {
        const layerSize = coreSize * (1.8 + i * 0.6)
        const layerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, layerSize)
        const alpha = (0.04 - i * 0.006) * breathe
        layerGrad.addColorStop(0, `rgba(140, 100, 220, ${alpha})`)
        layerGrad.addColorStop(0.6, `rgba(120, 80, 200, ${alpha * 0.5})`)
        layerGrad.addColorStop(1, "rgba(120, 80, 200, 0)")
        ctx.fillStyle = layerGrad
        ctx.beginPath()
        ctx.arc(cx, cy, layerSize, 0, Math.PI * 2)
        ctx.fill()
      }

      // 护盾弧线动画
      for (const arc of shieldArcs) {
        arc.startAngle += arc.speed
        
        ctx.beginPath()
        ctx.arc(cx, cy, arc.radius, arc.startAngle, arc.startAngle + arc.length)
        
        // 弧线渐变
        const gradient = ctx.createLinearGradient(
          cx + Math.cos(arc.startAngle) * arc.radius,
          cy + Math.sin(arc.startAngle) * arc.radius,
          cx + Math.cos(arc.startAngle + arc.length) * arc.radius,
          cy + Math.sin(arc.startAngle + arc.length) * arc.radius
        )
        gradient.addColorStop(0, `rgba(160, 120, 255, 0)`)
        gradient.addColorStop(0.3, `rgba(160, 120, 255, ${arc.opacity})`)
        gradient.addColorStop(0.7, `rgba(140, 200, 255, ${arc.opacity})`)
        gradient.addColorStop(1, `rgba(160, 120, 255, 0)`)
        
        ctx.strokeStyle = gradient
        ctx.lineWidth = arc.width
        ctx.lineCap = "round"
        ctx.stroke()
      }

      // 粒子流动动画
      for (const p of particles) {
        // 粒子向目标点缓慢移动，到达后重新设置目标
        const dx = p.targetX - p.x
        const dy = p.targetY - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        if (dist < 5) {
          // 到达目标，设置新目标（围绕中心）
          const angle = Math.random() * Math.PI * 2
          const newDist = 30 + Math.random() * Math.min(w, h) * 0.35
          p.targetX = cx + Math.cos(angle) * newDist
          p.targetY = cy + Math.sin(angle) * newDist
        } else {
          p.x += dx * p.speed
          p.y += dy * p.speed
        }

        // 粒子光点
        const particleGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 6)
        particleGlow.addColorStop(0, `hsla(${p.hue}, 70%, 75%, ${p.opacity * 0.4})`)
        particleGlow.addColorStop(1, `hsla(${p.hue}, 70%, 75%, 0)`)
        ctx.fillStyle = particleGlow
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 6, 0, Math.PI * 2)
        ctx.fill()

        // 粒子核心
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${p.hue}, 60%, 80%, ${p.opacity})`
        ctx.fill()
      }

      // 中心核心点
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 0.25)
      coreGrad.addColorStop(0, `rgba(220, 200, 255, ${0.5 * breathe})`)
      coreGrad.addColorStop(0.5, `rgba(160, 120, 255, ${0.3 * breathe})`)
      coreGrad.addColorStop(1, "rgba(140, 100, 220, 0)")
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, coreSize * 0.25, 0, Math.PI * 2)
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
    <div className="min-h-screen flex flex-col bg-[#15121b] relative">

      {/* ── Full-height animation canvas ── */}
      <div className="absolute inset-0 z-0">
        <HeroCanvas />
      </div>

      {/* ── Header floating above canvas ── */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-12 pb-4">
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
      </header>

      {/* ── Spacer for animation area ── */}
      <div className="flex-1 min-h-[28vh] relative z-0" />

      {/* ── Bottom content zone with subtle background ── */}
      <div className="relative z-10">
        {/* Gradient fade from transparent to solid */}
        <div className="absolute -top-20 left-0 right-0 h-20 bg-gradient-to-b from-transparent to-[#15121b]/95 pointer-events-none" />
        
        <div className="bg-[#15121b]/95 backdrop-blur-sm">
          <div className="flex flex-col px-5 pb-4 max-w-sm mx-auto w-full">

            {/* Hero text */}
            <div className="text-center mb-6 pt-2">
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
      </div>
    </div>
  )
}
