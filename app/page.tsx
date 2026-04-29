"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

// ─── Flowing Waves Canvas ─────────────────────────────────────────────────────
// 参考图风格：深蓝紫背景 + 水平流动丝绸光带 + 星点粒子 + 中心发光球体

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

    // ── 星点粒子
    interface Star {
      x: number
      y: number
      size: number
      opacity: number
      twinkleSpeed: number
      twinklePhase: number
    }
    const stars: Star[] = []
    const STAR_COUNT = 45

    // ── 流动光带（水平波浪形，多层叠加）
    interface Wave {
      baseY: number        // 基础 Y 位置（相对于中心）
      amplitude: number    // 振幅
      frequency: number    // 频率
      speed: number        // 流动速度
      phase: number        // 相位
      thickness: number    // 厚度
      opacity: number      // 透明度
      hue: number          // 色相
      saturation: number   // 饱和度
    }
    const waves: Wave[] = []
    const WAVE_COUNT = 8

    function initStars() {
      stars.length = 0
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.8, // 主要分布在上方
          size: 0.5 + Math.random() * 1.5,
          opacity: 0.3 + Math.random() * 0.5,
          twinkleSpeed: 0.5 + Math.random() * 1.5,
          twinklePhase: Math.random() * Math.PI * 2,
        })
      }
    }

    function initWaves() {
      waves.length = 0
      // 波浪集中在空白区域，上下范围约 ±60px
      const waveSpread = 80
      for (let i = 0; i < WAVE_COUNT; i++) {
        const layer = i / WAVE_COUNT
        waves.push({
          baseY: (layer - 0.5) * waveSpread, // 围绕中心紧凑分布
          amplitude: 12 + Math.random() * 18,
          frequency: 0.004 + Math.random() * 0.003,
          speed: (0.15 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1),
          phase: Math.random() * Math.PI * 2,
          thickness: 25 + Math.random() * 40,
          opacity: 0.08 + Math.random() * 0.12, // 提高可见度
          hue: 240 + Math.random() * 40,
          saturation: 65 + Math.random() * 20,
        })
      }
    }

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      cx = w / 2
      // 动画中心位于空白区域中央（header ~80px，底部内容区 ~55%屏幕高度）
      // 空白区域大约在 80px 到 45% 屏幕高度之间
      cy = 80 + (h * 0.45 - 80) * 0.5 // 空白区域的垂直中心
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initStars()
      initWaves()
    }

    function tick(ts: number) {
      const time = ts * 0.001
      ctx.clearRect(0, 0, w, h)

      // ── 背景渐变（深蓝紫，上深下浅）
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h)
      bgGrad.addColorStop(0, "#0d0a1a")    // 深蓝黑
      bgGrad.addColorStop(0.4, "#1a1432")  // 深紫蓝
      bgGrad.addColorStop(0.7, "#2a1f4a")  // 紫色
      bgGrad.addColorStop(1, "#15121b")    // 回到页面背景色
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // ── 中心光晕（大范围柔和光）
      const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.6)
      glowGrad.addColorStop(0, "rgba(120, 80, 200, 0.15)")
      glowGrad.addColorStop(0.3, "rgba(100, 60, 180, 0.08)")
      glowGrad.addColorStop(0.6, "rgba(80, 50, 160, 0.03)")
      glowGrad.addColorStop(1, "rgba(60, 40, 140, 0)")
      ctx.fillStyle = glowGrad
      ctx.fillRect(0, 0, w, h)

      // ── 绘制星点
      for (const star of stars) {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7
        const alpha = star.opacity * twinkle
        
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200, 180, 255, ${alpha})`
        ctx.fill()
      }

      // ── 绘制流动光带（从左到右的波浪）
      for (const wave of waves) {
        wave.phase += wave.speed * 0.016 // 基于时间流动
        
        ctx.beginPath()
        
        // 绘制波浪路径
        for (let x = -50; x <= w + 50; x += 3) {
          const waveY = cy + wave.baseY + 
            Math.sin(x * wave.frequency + wave.phase) * wave.amplitude +
            Math.sin(x * wave.frequency * 0.5 + wave.phase * 0.7) * wave.amplitude * 0.5
          
          if (x === -50) {
            ctx.moveTo(x, waveY)
          } else {
            ctx.lineTo(x, waveY)
          }
        }
        
        // 创建渐变描边
        const gradient = ctx.createLinearGradient(0, cy + wave.baseY - wave.thickness, 0, cy + wave.baseY + wave.thickness)
        gradient.addColorStop(0, `hsla(${wave.hue}, ${wave.saturation}%, 75%, 0)`)
        gradient.addColorStop(0.3, `hsla(${wave.hue}, ${wave.saturation}%, 75%, ${wave.opacity})`)
        gradient.addColorStop(0.5, `hsla(${wave.hue}, ${wave.saturation}%, 85%, ${wave.opacity * 1.5})`)
        gradient.addColorStop(0.7, `hsla(${wave.hue}, ${wave.saturation}%, 75%, ${wave.opacity})`)
        gradient.addColorStop(1, `hsla(${wave.hue}, ${wave.saturation}%, 75%, 0)`)
        
        ctx.strokeStyle = gradient
        ctx.lineWidth = wave.thickness
        ctx.lineCap = "round"
        ctx.stroke()

        // 添加光晕效果
        ctx.strokeStyle = `hsla(${wave.hue}, ${wave.saturation}%, 90%, ${wave.opacity * 0.3})`
        ctx.lineWidth = wave.thickness * 1.8
        ctx.stroke()
      }

      // ── 中心光晕（为 CSS 球体提供背景辉光）
      const breathe = Math.sin(time * 0.8) * 0.1 + 1
      const glowR = Math.min(w, h) * 0.15

      for (let i = 3; i >= 0; i--) {
        const r = glowR * (1 + i * 0.4) * breathe
        const alpha = (0.06 - i * 0.012) * breathe
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        grad.addColorStop(0, `rgba(180, 150, 255, ${alpha * 1.5})`)
        grad.addColorStop(0.5, `rgba(140, 110, 240, ${alpha})`)
        grad.addColorStop(1, "rgba(120, 90, 220, 0)")
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // ── 球体周围环绕弧光（多条旋转弧线，模拟流动保护层）
      const orbR = 52 // 与 CSS 球体半径对应
      const arcConfigs = [
        { radius: orbR + 14, arcLen: 1.1, speed: 0.55, hue: 260, opacity: 0.55, width: 2.5 },
        { radius: orbR + 22, arcLen: 0.8, speed: -0.35, hue: 240, opacity: 0.4, width: 1.8 },
        { radius: orbR + 32, arcLen: 1.4, speed: 0.22, hue: 280, opacity: 0.3, width: 1.5 },
        { radius: orbR + 44, arcLen: 0.6, speed: -0.18, hue: 250, opacity: 0.22, width: 1.2 },
      ]
      for (const cfg of arcConfigs) {
        const startAngle = time * cfg.speed
        const endAngle = startAngle + cfg.arcLen

        // 弧线头尾渐隐：用多段短弧叠加实现
        const SEGS = 24
        for (let s = 0; s < SEGS; s++) {
          const t0 = s / SEGS
          const t1 = (s + 1) / SEGS
          const a0 = startAngle + t0 * cfg.arcLen
          const a1 = startAngle + t1 * cfg.arcLen
          // 头尾淡出
          const fade = Math.sin(t0 * Math.PI)
          const segAlpha = cfg.opacity * fade
          ctx.beginPath()
          ctx.arc(cx, cy, cfg.radius, a0, a1)
          ctx.strokeStyle = `hsla(${cfg.hue}, 80%, 80%, ${segAlpha})`
          ctx.lineWidth = cfg.width
          ctx.lineCap = "round"
          ctx.stroke()
        }

        // 弧线起始端的亮点
        const dotX = cx + Math.cos(endAngle) * cfg.radius
        const dotY = cy + Math.sin(endAngle) * cfg.radius
        const dotG = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, cfg.width * 3)
        dotG.addColorStop(0, `hsla(${cfg.hue}, 80%, 95%, ${cfg.opacity * 0.9})`)
        dotG.addColorStop(1, `hsla(${cfg.hue}, 80%, 80%, 0)`)
        ctx.fillStyle = dotG
        ctx.beginPath()
        ctx.arc(dotX, dotY, cfg.width * 3, 0, Math.PI * 2)
        ctx.fill()
      }

      // ── 球体周围漂浮小粒子（缓慢环绕）
      const ORBITERS = 6
      for (let i = 0; i < ORBITERS; i++) {
        const baseAngle = (i / ORBITERS) * Math.PI * 2
        const orbitR = orbR + 18 + Math.sin(time * 0.4 + i * 1.3) * 12
        const angle = baseAngle + time * (0.2 + i * 0.04)
        const px = cx + Math.cos(angle) * orbitR
        const py = cy + Math.sin(angle) * orbitR
        const pAlpha = (Math.sin(time * 0.6 + i * 2.1) * 0.3 + 0.5)
        const pg = ctx.createRadialGradient(px, py, 0, px, py, 5)
        pg.addColorStop(0, `rgba(210, 185, 255, ${pAlpha})`)
        pg.addColorStop(1, "rgba(180, 150, 255, 0)")
        ctx.fillStyle = pg
        ctx.beginPath()
        ctx.arc(px, py, 5, 0, Math.PI * 2)
        ctx.fill()
        // 核心亮点
        ctx.beginPath()
        ctx.arc(px, py, 1.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(240, 225, 255, ${pAlpha})`
        ctx.fill()
      }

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

// ── 中心 Logo 球体（叠加在 Canvas 之上，定位在空白区域中央）
function CenterOrb() {
  return (
    <div 
      className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
      style={{ top: "calc(80px + (45vh - 80px) * 0.5 - 44px)" }} // 匹配 canvas cy 计算，减去球体半径
    >
      <div className="relative">
        {/* 外层辉光 */}
        <div className="absolute inset-0 -m-10 rounded-full bg-gradient-to-b from-purple-400/30 to-purple-600/15 blur-2xl" />
        <div className="absolute inset-0 -m-6 rounded-full bg-purple-500/20 blur-xl animate-pulse" />
        {/* 球体 */}
        <div className="relative w-[88px] h-[88px] rounded-full bg-gradient-to-br from-white/95 via-purple-100/90 to-purple-300/70 shadow-[0_0_80px_rgba(160,120,255,0.5),0_0_40px_rgba(180,150,255,0.3)] flex items-center justify-center border border-white/30">
          <Logo className="w-11 h-11" />
        </div>
      </div>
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
    <div className="h-screen flex flex-col bg-[#15121b] relative overflow-hidden">

      {/* ── Full-height animation canvas ── */}
      <div className="absolute inset-0 z-0">
        <HeroCanvas />
        <CenterOrb />
      </div>

      {/* ── Header floating above canvas ── */}
      <header className="relative z-10 flex items-center justify-end px-5 pt-12 pb-4">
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
