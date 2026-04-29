"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

// ─── Guardian Flow Canvas ─────────────────────────────────────────────────────
// 稳定的中心光球 + 有机流动光流 + 漂近被吸收的粒子
// 传达：平静、安全、AI 静默守护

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
    let cx = 0
    let cy = 0

    // ── 流动光带（用贝塞尔曲线模拟有机流场）
    interface Stream {
      // 控制点，随时间缓慢漂移
      p0x: number; p0y: number
      p1x: number; p1y: number
      p2x: number; p2y: number
      p3x: number; p3y: number
      // 漂移速度（非常缓慢）
      v0x: number; v0y: number
      v1x: number; v1y: number
      v2x: number; v2y: number
      v3x: number; v3y: number
      hue: number
      opacity: number
      width: number
      phase: number // 动画相位，用于 t 的时间偏移
    }

    // ── 漂移粒子（从外围漂向中心，在护场边缘被吸收）
    interface Mote {
      x: number
      y: number
      angle: number   // 整体运动方向（朝向中心偏转）
      speed: number
      size: number
      opacity: number
      life: number    // 0→1，接近 1 时淡出
      hue: number
    }

    const streams: Stream[] = []
    const motes: Mote[] = []
    const STREAM_COUNT = 7
    const MOTE_MAX = 18

    function randV(scale: number) {
      return (Math.random() - 0.5) * scale
    }

    function initStreams() {
      streams.length = 0
      const R = Math.min(w, h) * 0.55
      for (let i = 0; i < STREAM_COUNT; i++) {
        // 控制点分散在以中心为圆心的椭圆周围
        const a0 = Math.random() * Math.PI * 2
        const a3 = a0 + (Math.random() * 1.2 + 0.4) * (Math.random() > 0.5 ? 1 : -1)
        const r0 = R * (0.5 + Math.random() * 0.5)
        const r3 = R * (0.5 + Math.random() * 0.5)
        const r1 = R * (0.3 + Math.random() * 0.4)
        const r2 = R * (0.3 + Math.random() * 0.4)
        const a1 = a0 + (a3 - a0) * 0.33 + randV(0.6)
        const a2 = a0 + (a3 - a0) * 0.66 + randV(0.6)
        streams.push({
          p0x: cx + Math.cos(a0) * r0, p0y: cy + Math.sin(a0) * r0,
          p1x: cx + Math.cos(a1) * r1, p1y: cy + Math.sin(a1) * r1,
          p2x: cx + Math.cos(a2) * r2, p2y: cy + Math.sin(a2) * r2,
          p3x: cx + Math.cos(a3) * r3, p3y: cy + Math.sin(a3) * r3,
          v0x: randV(0.06), v0y: randV(0.06),
          v1x: randV(0.08), v1y: randV(0.08),
          v2x: randV(0.08), v2y: randV(0.08),
          v3x: randV(0.06), v3y: randV(0.06),
          hue: 240 + Math.random() * 50,
          opacity: 0.04 + Math.random() * 0.07,
          width: 18 + Math.random() * 28,
          phase: Math.random() * Math.PI * 2,
        })
      }
    }

    function spawnMote() {
      if (motes.length >= MOTE_MAX) return
      const angle = Math.random() * Math.PI * 2
      const dist = Math.min(w, h) * (0.38 + Math.random() * 0.18)
      motes.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        angle: angle + Math.PI + randV(0.6), // 大体朝向中心
        speed: 0.12 + Math.random() * 0.18,
        size: 1 + Math.random() * 1.5,
        opacity: 0.3 + Math.random() * 0.4,
        life: 0,
        hue: 250 + Math.random() * 40,
      })
    }

    // 三次贝塞尔插值
    function bezier(t: number, p0: number, p1: number, p2: number, p3: number) {
      const u = 1 - t
      return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3
    }

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      cx = w / 2
      cy = h * 0.46
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initStreams()
    }

    let lastMoteSpawn = 0

    function tick(ts: number) {
      const time = ts * 0.001
      ctx.clearRect(0, 0, w, h)

      // ── 背景深色渐变（深蓝偏紫）
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.9)
      bg.addColorStop(0,   "rgba(28, 22, 48, 0.85)")
      bg.addColorStop(0.5, "rgba(20, 17, 35, 0.5)")
      bg.addColorStop(1,   "rgba(21, 18, 27, 0)")
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // ── 流动光带：每帧让控制点缓慢漂移，重绘贝塞尔路径
      for (const s of streams) {
        // 缓慢漂移控制点，在一定范围内来回
        s.p0x += s.v0x; s.p0y += s.v0y
        s.p1x += s.v1x; s.p1y += s.v1y
        s.p2x += s.v2x; s.p2y += s.v2y
        s.p3x += s.v3x; s.p3y += s.v3y

        // 边界弹回（保持在画布内加一些余量）
        const margin = 60
        if (s.p0x < -margin || s.p0x > w + margin) s.v0x *= -1
        if (s.p0y < -margin || s.p0y > h + margin) s.v0y *= -1
        if (s.p1x < -margin || s.p1x > w + margin) s.v1x *= -1
        if (s.p1y < -margin || s.p1y > h + margin) s.v1y *= -1
        if (s.p2x < -margin || s.p2x > w + margin) s.v2x *= -1
        if (s.p2y < -margin || s.p2y > h + margin) s.v2y *= -1
        if (s.p3x < -margin || s.p3x > w + margin) s.v3x *= -1
        if (s.p3y < -margin || s.p3y > h + margin) s.v3y *= -1

        // 用多段采样模拟有宽度的渐变光带
        const STEPS = 40
        for (let step = 0; step <= STEPS; step++) {
          const t = step / STEPS
          const px = bezier(t, s.p0x, s.p1x, s.p2x, s.p3x)
          const py = bezier(t, s.p0y, s.p1y, s.p2y, s.p3y)

          // 沿曲线的动态亮度（用 sin 制造流动感）
          const flow = Math.sin(t * Math.PI * 3 - time * 0.6 + s.phase) * 0.5 + 0.5
          const alpha = s.opacity * flow

          const grd = ctx.createRadialGradient(px, py, 0, px, py, s.width * 0.5)
          grd.addColorStop(0, `hsla(${s.hue}, 65%, 72%, ${alpha})`)
          grd.addColorStop(1, `hsla(${s.hue}, 65%, 72%, 0)`)
          ctx.fillStyle = grd
          ctx.beginPath()
          ctx.arc(px, py, s.width * 0.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ── 护场光晕（中心向外扩散，非常柔和）
      const breathe = Math.sin(time * 0.9) * 0.08 + 1
      const shieldR = Math.min(w, h) * 0.22 * breathe
      for (let i = 5; i >= 0; i--) {
        const r = shieldR * (1 + i * 0.35)
        const alpha = (0.055 - i * 0.008) * breathe
        const g = ctx.createRadialGradient(cx, cy, shieldR * 0.3, cx, cy, r)
        g.addColorStop(0, `rgba(160, 120, 255, ${alpha * 1.4})`)
        g.addColorStop(0.5, `rgba(110, 80, 220, ${alpha})`)
        g.addColorStop(1, `rgba(80, 60, 180, 0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // ── 漂移粒子：生成 + 更新 + 绘制
      if (ts - lastMoteSpawn > 900 + Math.random() * 600) {
        spawnMote()
        lastMoteSpawn = ts
      }

      const absorbRadius = Math.min(w, h) * 0.11
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i]
        // 朝中心方向偏转（模拟护场引力）
        const toCx = cx - m.x
        const toCy = cy - m.y
        const toDist = Math.sqrt(toCx * toCx + toCy * toCy)
        const pull = Math.max(0, 1 - toDist / (Math.min(w, h) * 0.4)) * 0.018
        m.angle += pull * (Math.atan2(toCy, toCx) - m.angle) * 0.1
        m.x += Math.cos(m.angle) * m.speed
        m.y += Math.sin(m.angle) * m.speed
        m.life += 0.004

        // 接近中心时淡出（被吸收）
        const fadeByDist = Math.min(1, toDist / absorbRadius)
        const fadeByLife = m.life > 0.8 ? 1 - (m.life - 0.8) / 0.2 : 1
        const alpha = m.opacity * fadeByDist * fadeByLife

        if (alpha < 0.01 || m.life >= 1 || toDist < absorbRadius * 0.4) {
          motes.splice(i, 1)
          continue
        }

        const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.size * 5)
        mg.addColorStop(0, `hsla(${m.hue}, 70%, 85%, ${alpha * 0.5})`)
        mg.addColorStop(1, `hsla(${m.hue}, 70%, 85%, 0)`)
        ctx.fillStyle = mg
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.size * 5, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${m.hue}, 60%, 88%, ${alpha})`
        ctx.fill()
      }

      // ── 中心稳定光球
      const sphereR = Math.min(w, h) * 0.055
      const sphereGrad = ctx.createRadialGradient(
        cx - sphereR * 0.25, cy - sphereR * 0.25, 0,
        cx, cy, sphereR
      )
      sphereGrad.addColorStop(0, `rgba(230, 215, 255, ${0.88 * breathe})`)
      sphereGrad.addColorStop(0.4, `rgba(170, 130, 255, ${0.6 * breathe})`)
      sphereGrad.addColorStop(0.8, `rgba(120, 90, 220, ${0.35 * breathe})`)
      sphereGrad.addColorStop(1,   "rgba(100, 70, 200, 0)")
      ctx.fillStyle = sphereGrad
      ctx.beginPath()
      ctx.arc(cx, cy, sphereR, 0, Math.PI * 2)
      ctx.fill()

      animFrame = requestAnimationFrame(tick)
    }

    resize()
    animFrame = requestAnimationFrame(tick)

    const ro = new ResizeObserver(() => { resize() })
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
    <div className="h-screen flex flex-col bg-[#15121b] relative overflow-hidden">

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
