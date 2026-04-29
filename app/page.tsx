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

    // Node type for network mesh
    interface Node {
      x: number
      y: number
      vx: number
      vy: number
      radius: number
      pulse: number
      pulseSpeed: number
      type: "normal" | "ai" | "shield"
    }

    const nodes: Node[] = []
    const NODE_COUNT = 28

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
    }

    function initNodes() {
      nodes.length = 0
      for (let i = 0; i < NODE_COUNT; i++) {
        const type =
          i === 0 ? "ai" : i < 4 ? "shield" : "normal"
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: type === "ai" ? 7 : type === "shield" ? 5 : 2.5,
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.02,
          type,
        })
      }
    }

    function drawHexagon(cx: number, cy: number, r: number) {
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6
        const x = cx + r * Math.cos(angle)
        const y = cy + r * Math.sin(angle)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
    }

    function tick() {
      ctx.clearRect(0, 0, w, h)

      // Faint radial gradient glow in the upper-center
      const grd = ctx.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.55)
      grd.addColorStop(0, "rgba(130, 80, 255, 0.12)")
      grd.addColorStop(1, "rgba(21, 18, 27, 0)")
      ctx.fillStyle = grd
      ctx.fillRect(0, 0, w, h)

      // Move nodes
      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        n.pulse += n.pulseSpeed
        if (n.x < 0 || n.x > w) n.vx *= -1
        if (n.y < 0 || n.y > h) n.vy *= -1
      }

      // Draw edges
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const maxDist = 130
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22
            // Special edge colour for AI node connections
            const isSpecial = a.type !== "normal" || b.type !== "normal"
            ctx.strokeStyle = isSpecial
              ? `rgba(160, 120, 255, ${alpha * 1.8})`
              : `rgba(120, 100, 180, ${alpha})`
            ctx.lineWidth = isSpecial ? 0.8 : 0.5
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()

            // Tiny data-packet traveling along special edges
            if (isSpecial && dist < 90) {
              const t = ((Date.now() / 1200) % 1)
              const px = a.x + (b.x - a.x) * t
              const py = a.y + (b.y - a.y) * t
              ctx.beginPath()
              ctx.arc(px, py, 1.2, 0, Math.PI * 2)
              ctx.fillStyle = `rgba(200, 170, 255, ${alpha * 3})`
              ctx.fill()
            }
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const pulseFactor = 1 + Math.sin(n.pulse) * 0.25

        if (n.type === "ai") {
          // Central AI node – hexagonal ring
          const r = n.radius * pulseFactor
          const glowR = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 5)
          glowR.addColorStop(0, "rgba(160, 120, 255, 0.35)")
          glowR.addColorStop(1, "rgba(160, 120, 255, 0)")
          ctx.fillStyle = glowR
          ctx.beginPath()
          ctx.arc(n.x, n.y, r * 5, 0, Math.PI * 2)
          ctx.fill()

          drawHexagon(n.x, n.y, r * 2.2)
          ctx.strokeStyle = `rgba(180, 140, 255, 0.9)`
          ctx.lineWidth = 1.2
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
          ctx.fillStyle = "rgba(160, 120, 255, 0.95)"
          ctx.fill()
        } else if (n.type === "shield") {
          // Shield nodes – small diamond
          const r = n.radius * pulseFactor
          ctx.save()
          ctx.translate(n.x, n.y)
          ctx.rotate(Math.PI / 4)
          ctx.beginPath()
          ctx.rect(-r, -r, r * 2, r * 2)
          ctx.fillStyle = "rgba(100, 220, 200, 0.7)"
          ctx.fill()
          ctx.strokeStyle = "rgba(100, 220, 200, 0.4)"
          ctx.lineWidth = 0.6
          ctx.stroke()
          ctx.restore()
        } else {
          // Normal nodes
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.radius * pulseFactor, 0, Math.PI * 2)
          ctx.fillStyle = "rgba(140, 110, 210, 0.55)"
          ctx.fill()
        }
      }

      // Scan line sweep – mimics AI scanning
      const scanY = ((Date.now() / 3000) % 1) * h
      const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30)
      scanGrad.addColorStop(0, "rgba(120, 80, 255, 0)")
      scanGrad.addColorStop(0.5, "rgba(120, 80, 255, 0.07)")
      scanGrad.addColorStop(1, "rgba(120, 80, 255, 0)")
      ctx.fillStyle = scanGrad
      ctx.fillRect(0, scanY - 30, w, 60)

      animFrame = requestAnimationFrame(tick)
    }

    resize()
    initNodes()
    tick()

    const ro = new ResizeObserver(() => {
      resize()
      initNodes()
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

// ─── Trust Badges ────────────────────────────────────────────────────────────

function TrustBadges() {
  const badges = [
    { label: "AI 守护", icon: "⬡" },
    { label: "零知识验证", icon: "◈" },
    { label: "多链安全", icon: "◎" },
  ]
  return (
    <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-3 px-5">
      {badges.map((b) => (
        <div
          key={b.label}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#211e27]/70 border border-[#2c2832] backdrop-blur-sm"
        >
          <span className="text-[11px] text-[#a078ff] font-mono leading-none">{b.icon}</span>
          <span className="text-[11px] text-[#958ea0] font-medium leading-none">{b.label}</span>
        </div>
      ))}
    </div>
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

        {/* Trust badges anchored to bottom of canvas zone */}
        <TrustBadges />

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
