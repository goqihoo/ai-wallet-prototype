"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import Link from "next/link"
import { Logo } from "@/components/logo"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

// ─── Scene Canvas ──────────────────────────────────────────────────────────────
// 具象风格：深蓝紫背景 + 散落星点 + 多层水平绸带波浪 + 中央无logo纯光球

function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animFrame: number
    let w = 0, h = 0, cx = 0, cy = 0

    interface Star { x: number; y: number; r: number; op: number; sp: number; ph: number }
    interface Band {
      yOff: number        // cy 偏移
      amp1: number; freq1: number; speed1: number; phase1: number
      amp2: number; freq2: number; speed2: number; phase2: number
      thick: number       // 描边粗细（光带宽度）
      hue: number; sat: number; lit: number
      alpha: number
    }

    const stars: Star[] = []
    const bands: Band[] = []

    function initStars() {
      stars.length = 0
      for (let i = 0; i < 55; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.1,
          op: 0.2 + Math.random() * 0.55,
          sp: 0.4 + Math.random() * 0.9,
          ph: Math.random() * Math.PI * 2,
        })
      }
    }

    function initBands() {
      bands.length = 0
      // 参考图：上层偏蓝、中层亮白蓝、下层偏紫，左右对称展开，中段鼓起绕过球体
      const defs: Omit<Band, "phase1" | "phase2">[] = [
        // 最远背景层 - 偏蓝，细
        { yOff: -55, amp1: 10, freq1: 0.012, speed1:  0.18, amp2: 5,  freq2: 0.022, speed2: -0.12, thick: 18, hue: 222, sat: 75, lit: 70, alpha: 0.13 },
        { yOff:  55, amp1: 10, freq1: 0.012, speed1: -0.18, amp2: 5,  freq2: 0.022, speed2:  0.12, thick: 18, hue: 222, sat: 75, lit: 70, alpha: 0.13 },
        // 中远层 - 蓝紫
        { yOff: -32, amp1: 14, freq1: 0.010, speed1:  0.14, amp2: 7,  freq2: 0.018, speed2: -0.09, thick: 28, hue: 235, sat: 80, lit: 72, alpha: 0.20 },
        { yOff:  32, amp1: 14, freq1: 0.010, speed1: -0.14, amp2: 7,  freq2: 0.018, speed2:  0.09, thick: 28, hue: 235, sat: 80, lit: 72, alpha: 0.20 },
        // 中层主带 - 亮蓝白，绕球最明显
        { yOff: -14, amp1: 18, freq1: 0.009, speed1:  0.10, amp2: 9,  freq2: 0.016, speed2: -0.07, thick: 42, hue: 218, sat: 85, lit: 80, alpha: 0.28 },
        { yOff:  14, amp1: 18, freq1: 0.009, speed1: -0.10, amp2: 9,  freq2: 0.016, speed2:  0.07, thick: 42, hue: 218, sat: 85, lit: 80, alpha: 0.28 },
        // 最近层 - 偏紫，宽
        { yOff:   0, amp1: 22, freq1: 0.008, speed1:  0.07, amp2: 11, freq2: 0.014, speed2: -0.05, thick: 55, hue: 255, sat: 70, lit: 75, alpha: 0.18 },
      ]
      for (const d of defs) {
        bands.push({ ...d, phase1: Math.random() * Math.PI * 2, phase2: Math.random() * Math.PI * 2 })
      }
    }

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      cx = w / 2
      cy = 80 + (h * 0.45 - 80) * 0.5
      canvas.width  = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initStars()
      initBands()
    }

    // 采样波浪 Y 值（双频叠加）
    function waveY(band: Band, x: number): number {
      // 使球体区域波浪向上/下绕开（中央鼓起）
      const distFromCenter = Math.abs(x - cx)
      const orbR = 48
      const bypass = Math.max(0, 1 - distFromCenter / (orbR * 2.5))
      const bypassShift = bypass * (band.yOff < 0 ? -26 : band.yOff > 0 ? 26 : 0)
      return (
        cy + band.yOff + bypassShift
        + Math.sin(x * band.freq1 + band.phase1) * band.amp1
        + Math.sin(x * band.freq2 + band.phase2) * band.amp2
      )
    }

    function drawBand(band: Band) {
      // 描一条完整路径
      ctx.beginPath()
      for (let x = 0; x <= w; x += 2) {
        const y = waveY(band, x)
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }

      // 横向渐变：两端淡入淡出，中央亮
      const grad = ctx.createLinearGradient(0, 0, w, 0)
      const { hue: h2, sat, lit, alpha } = band
      grad.addColorStop(0,    `hsla(${h2},${sat}%,${lit}%,0)`)
      grad.addColorStop(0.08, `hsla(${h2},${sat}%,${lit}%,${alpha * 0.6})`)
      grad.addColorStop(0.3,  `hsla(${h2},${sat}%,${lit}%,${alpha})`)
      grad.addColorStop(0.5,  `hsla(${h2},${sat}%,${Math.min(lit + 12, 95)}%,${alpha * 1.15})`)
      grad.addColorStop(0.7,  `hsla(${h2},${sat}%,${lit}%,${alpha})`)
      grad.addColorStop(0.92, `hsla(${h2},${sat}%,${lit}%,${alpha * 0.6})`)
      grad.addColorStop(1,    `hsla(${h2},${sat}%,${lit}%,0)`)

      // 外层辉光（更宽更透明）
      ctx.strokeStyle = `hsla(${h2},${sat}%,${lit}%,${alpha * 0.35})`
      ctx.lineWidth = band.thick * 2.2
      ctx.lineCap = "round"
      ctx.stroke()

      // 主带
      ctx.strokeStyle = grad
      ctx.lineWidth = band.thick
      ctx.stroke()

      // 高亮内芯（细亮线）
      ctx.strokeStyle = `hsla(${h2},${sat}%,${Math.min(lit + 20, 98)}%,${alpha * 0.55})`
      ctx.lineWidth = band.thick * 0.18
      ctx.stroke()
    }

    function tick(ts: number) {
      const dt = 0.016 // ~60fps
      ctx.clearRect(0, 0, w, h)

      // ── 背景渐变
      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0,   "#080c1e")
      bg.addColorStop(0.4, "#0f1535")
      bg.addColorStop(0.7, "#1a1240")
      bg.addColorStop(1,   "#15121b")
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // ── 中央大面积漫反射光（球体后方）
      const t = ts * 0.001
      const bounce = Math.sin(t * 0.6) * 0.06 + 1
      const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.55 * bounce)
      bgGlow.addColorStop(0,   "rgba(100, 120, 240, 0.13)")
      bgGlow.addColorStop(0.35,"rgba(80,  90,  200, 0.07)")
      bgGlow.addColorStop(1,   "rgba(60,  70,  160, 0)")
      ctx.fillStyle = bgGlow
      ctx.fillRect(0, 0, w, h)

      // ── 星点
      for (const s of stars) {
        const tw = Math.sin(t * s.sp + s.ph) * 0.28 + 0.72
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(190, 175, 240, ${s.op * tw})`
        ctx.fill()
      }

      // ── 波浪绸带（推进相位）
      for (const band of bands) {
        band.phase1 += band.speed1 * dt
        band.phase2 += band.speed2 * dt
        drawBand(band)
      }

      // ── 球体下方涟漪（椭圆同心圈，模拟水面反射）
      const orbR = 46
      for (let i = 3; i >= 1; i--) {
        const rx = orbR * (1 + i * 0.55)
        const ry = orbR * (0.18 + i * 0.06)
        const alpha = (0.18 - i * 0.04) * bounce
        ctx.beginPath()
        ctx.ellipse(cx, cy + orbR - 4, rx, ry, 0, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(160, 140, 230, ${alpha})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }

      // ── 球体光晕（多层径向，给实体感）
      for (let i = 4; i >= 0; i--) {
        const r = (orbR + 10) * (1 + i * 0.4) * bounce
        const a = (0.10 - i * 0.018) * bounce
        const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        gl.addColorStop(0, `rgba(190, 160, 255, ${a})`)
        gl.addColorStop(0.5, `rgba(150, 120, 235, ${a * 0.55})`)
        gl.addColorStop(1, "rgba(120, 90, 210, 0)")
        ctx.fillStyle = gl
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // ── 球体本体（径向渐变模拟立体感，左上高亮）
      const sphere = ctx.createRadialGradient(
        cx - orbR * 0.32, cy - orbR * 0.32, orbR * 0.05,
        cx, cy, orbR
      )
      sphere.addColorStop(0,    "rgba(255, 252, 255, 0.98)")
      sphere.addColorStop(0.25, "rgba(220, 210, 255, 0.92)")
      sphere.addColorStop(0.55, "rgba(170, 150, 245, 0.82)")
      sphere.addColorStop(0.8,  "rgba(130, 110, 225, 0.65)")
      sphere.addColorStop(1,    "rgba(100,  80, 200, 0.40)")
      ctx.fillStyle = sphere
      ctx.beginPath()
      ctx.arc(cx, cy, orbR, 0, Math.PI * 2)
      ctx.fill()

      // 球体边缘描边（增加立体轮廓）
      ctx.beginPath()
      ctx.arc(cx, cy, orbR, 0, Math.PI * 2)
      ctx.strokeStyle = "rgba(200, 185, 255, 0.35)"
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 球体左上小高光点
      const hl = ctx.createRadialGradient(
        cx - orbR * 0.3, cy - orbR * 0.3, 0,
        cx - orbR * 0.3, cy - orbR * 0.3, orbR * 0.38
      )
      hl.addColorStop(0, "rgba(255, 255, 255, 0.65)")
      hl.addColorStop(1, "rgba(255, 255, 255, 0)")
      ctx.fillStyle = hl
      ctx.beginPath()
      ctx.arc(cx - orbR * 0.3, cy - orbR * 0.3, orbR * 0.38, 0, Math.PI * 2)
      ctx.fill()

      animFrame = requestAnimationFrame(tick)
    }

    resize()
    animFrame = requestAnimationFrame(tick)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    return () => { cancelAnimationFrame(animFrame); ro.disconnect() }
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
