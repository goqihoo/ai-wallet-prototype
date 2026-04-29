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
// 按照 Guardian Flow Lottie 方案实现：
// - 深蓝紫渐变背景 + 星尘粒子
// - 3 条柔和光流围绕核心缓慢移动
// - 半透明守护罩，接近粒子时变亮
// - 3-5 个风险粒子从外部靠近，被柔和引导开或淡出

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

    // ── 星尘粒子（极轻微的背景）
    interface Star {
      x: number
      y: number
      size: number
      opacity: number
      twinkleSpeed: number
      twinklePhase: number
    }
    const stars: Star[] = []
    const STAR_COUNT = 25

    // ── 光流（3 条主光流 + 次级光流）
    interface FlowStream {
      angle: number        // 初始方向
      speed: number        // 旋转速度
      pathOffsetX: number  // 贝塞尔控制点 X
      pathOffsetY: number  // 贝塞尔控制点 Y
      colorStop: string    // 颜色（Cyan/Blue/Purple）
      opacity: number
      period: number       // 呼吸周期
      phase: number
    }
    const flows: FlowStream[] = []
    const FLOW_COUNT = 3

    // ── 风险粒子（从外部靠近核心）
    interface RiskParticle {
      x: number
      y: number
      targetAngle: number
      distance: number         // 距中心的距离
      speed: number
      opacity: number
      absorptionProgress: number // 0→1，被吸收的进度
      isDead: boolean
    }
    const particles: RiskParticle[] = []
    const PARTICLE_MAX = 4

    function initStars() {
      stars.length = 0
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.7,
          size: 0.3 + Math.random() * 0.8,
          opacity: 0.15 + Math.random() * 0.25,
          twinkleSpeed: 0.3 + Math.random() * 0.6,
          twinklePhase: Math.random() * Math.PI * 2,
        })
      }
    }

    function initFlows() {
      flows.length = 0
      const colors = [
        { stop: "#6DEBFF", hsl: "hsla(187, 100%, 75%, {op})" },  // Cyan
        { stop: "#6C8CFF", hsl: "hsla(226, 100%, 75%, {op})" },  // Blue
        { stop: "#A66CFF", hsl: "hsla(268, 100%, 75%, {op})" },  // Purple
      ]
      for (let i = 0; i < FLOW_COUNT; i++) {
        const c = colors[i]
        flows.push({
          angle: (i / FLOW_COUNT) * Math.PI * 2,
          speed: -0.08 - i * 0.02, // 缓慢逆时针旋转
          pathOffsetX: Math.cos((i / FLOW_COUNT) * Math.PI * 2) * 25,
          pathOffsetY: Math.sin((i / FLOW_COUNT) * Math.PI * 2) * 25,
          colorStop: c.stop,
          opacity: 0.25 + Math.random() * 0.1,
          period: 8 + i * 0.5, // 呼吸周期 8-10s
          phase: i * (Math.PI * 2 / FLOW_COUNT),
        })
      }
    }

    function spawnRiskParticle() {
      if (particles.length >= PARTICLE_MAX) return
      const angle = Math.random() * Math.PI * 2
      const dist = Math.min(w, h) * (0.35 + Math.random() * 0.15)
      particles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        targetAngle: angle,
        distance: dist,
        speed: 0.4 + Math.random() * 0.5,
        opacity: 0.6 + Math.random() * 0.3,
        absorptionProgress: 0,
        isDead: false,
      })
    }

    function resize() {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      cx = w / 2
      cy = 80 + (h * 0.45 - 80) * 0.5
      canvas.width = w * devicePixelRatio
      canvas.height = h * devicePixelRatio
      ctx.scale(devicePixelRatio, devicePixelRatio)
      initStars()
      initFlows()
    }

    let lastParticleSpawn = 0

    function tick(ts: number) {
      const time = ts * 0.001
      ctx.clearRect(0, 0, w, h)

      // ── 背景渐变（Guardian Flow 配色：#070B1F → #101A3D → #21134A）
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h)
      bgGrad.addColorStop(0, "#070B1F")    // 深蓝黑顶部
      bgGrad.addColorStop(0.35, "#101A3D") // 深蓝中部
      bgGrad.addColorStop(0.65, "#1a1432") // 紫蓝
      bgGrad.addColorStop(1, "#15121b")    // 底部页面背景
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // ── 中心柔和光晕
      const ambGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.5)
      ambGrad.addColorStop(0, "rgba(110, 80, 200, 0.08)")
      ambGrad.addColorStop(0.4, "rgba(80, 60, 150, 0.04)")
      ambGrad.addColorStop(1, "rgba(60, 40, 120, 0)")
      ctx.fillStyle = ambGrad
      ctx.fillRect(0, 0, w, h)

      // ── 绘制星尘（极轻微）
      for (const star of stars) {
        const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.25 + 0.75
        const alpha = star.opacity * twinkle
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(180, 160, 220, ${alpha})`
        ctx.fill()
      }

      // ── 守护罩基础层（静态底层）
      const shieldBaseR = 72
      const shieldGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, shieldBaseR)
      shieldGrad.addColorStop(0, "rgba(160, 120, 220, 0.08)")
      shieldGrad.addColorStop(0.6, "rgba(140, 100, 200, 0.04)")
      shieldGrad.addColorStop(1, "rgba(120, 90, 180, 0)")
      ctx.fillStyle = shieldGrad
      ctx.beginPath()
      ctx.arc(cx, cy, shieldBaseR, 0, Math.PI * 2)
      ctx.fill()

      // ── 光流层（3 条环绕流线）
      const flowRadius = 75 // 光流距中心的基础半径
      for (const flow of flows) {
        flow.angle += flow.speed * 0.016
        
        // 光流的呼吸效果
        const breatheFactor = Math.sin(time / flow.period * Math.PI * 2) * 0.2 + 1
        const flowOpacity = flow.opacity * breatheFactor

        // 绘制流线（贝塞尔曲线）
        const SEGMENTS = 60
        const radius0 = flowRadius * breatheFactor
        
        for (let seg = 0; seg < SEGMENTS; seg++) {
          const t0 = seg / SEGMENTS
          const t1 = (seg + 1) / SEGMENTS
          
          // 控制弧线走向和形状
          const a0 = flow.angle + t0 * Math.PI * 1.2
          const a1 = flow.angle + t1 * Math.PI * 1.2
          
          const x0 = cx + Math.cos(a0) * (radius0 + Math.sin(t0 * Math.PI) * 15)
          const y0 = cy + Math.sin(a0) * (radius0 + Math.sin(t0 * Math.PI) * 15)
          const x1 = cx + Math.cos(a1) * (radius0 + Math.sin(t1 * Math.PI) * 15)
          const y1 = cy + Math.sin(a1) * (radius0 + Math.sin(t1 * Math.PI) * 15)

          // 流线段渐变（头尾淡出）
          const segAlpha = flowOpacity * Math.sin(t0 * Math.PI)
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.strokeStyle = flow.colorStop.replace(/#[0-9a-f]{6}/i, 
            (m) => `rgba(${parseInt(m.slice(1,3),16)}, ${parseInt(m.slice(3,5),16)}, ${parseInt(m.slice(5,7),16)}, ${segAlpha})`
          )
          ctx.lineWidth = 8 + Math.sin(t0 * Math.PI) * 4
          ctx.lineCap = "round"
          ctx.stroke()

          // 外层辉光
          ctx.strokeStyle = flow.colorStop.replace(/#[0-9a-f]{6}/i, 
            (m) => `rgba(${parseInt(m.slice(1,3),16)}, ${parseInt(m.slice(3,5),16)}, ${parseInt(m.slice(5,7),16)}, ${segAlpha * 0.4})`
          )
          ctx.lineWidth = 16 + Math.sin(t0 * Math.PI) * 6
          ctx.stroke()
        }
      }

      // ── 风险粒子生成和更新
      if (ts - lastParticleSpawn > 3000 + Math.random() * 2000) {
        spawnRiskParticle()
        lastParticleSpawn = ts
      }

      const shieldRadius = 65
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        if (p.isDead) {
          particles.splice(i, 1)
          continue
        }

        // 粒子向中心靠近
        p.distance -= p.speed
        p.x = cx + Math.cos(p.targetAngle) * p.distance
        p.y = cy + Math.sin(p.targetAngle) * p.distance
        p.absorptionProgress += 0.004

        // 接近守护罩时的吸收效果
        if (p.distance < shieldRadius) {
          p.absorptionProgress = Math.min(1, p.absorptionProgress + 0.008)
        }

        // 粒子淡出和消失
        if (p.absorptionProgress > 0.8 || p.distance < 20) {
          p.isDead = true
          continue
        }

        const alpha = p.opacity * (1 - p.absorptionProgress * 0.6)

        // 粒子辉光
        const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 8)
        pg.addColorStop(0, `rgba(200, 150, 255, ${alpha * 0.5})`)
        pg.addColorStop(1, "rgba(180, 120, 240, 0)")
        ctx.fillStyle = pg
        ctx.beginPath()
        ctx.arc(p.x, p.y, 8, 0, Math.PI * 2)
        ctx.fill()

        // 粒子核心
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(220, 190, 255, ${alpha})`
        ctx.fill()
      }

      // ── 中心球体背景光晕（呼吸效果 8-12s 周期）
      const coreBreathe = Math.sin(time * (Math.PI * 2 / 10)) * 0.12 + 1
      const coreGlowR = 70
      for (let i = 3; i >= 0; i--) {
        const r = coreGlowR * (1 + i * 0.35) * coreBreathe
        const alpha = (0.07 - i * 0.015) * coreBreathe
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        coreGrad.addColorStop(0, `rgba(180, 150, 255, ${alpha})`)
        coreGrad.addColorStop(0.5, `rgba(140, 110, 240, ${alpha * 0.6})`)
        coreGrad.addColorStop(1, "rgba(120, 90, 220, 0)")
        ctx.fillStyle = coreGrad
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // ── 守护罩响应层（粒子靠近时变亮）
      let maxParticleProx = 0
      for (const p of particles) {
        if (!p.isDead) {
          const prox = Math.max(0, 1 - (p.distance - shieldRadius) / 80)
          maxParticleProx = Math.max(maxParticleProx, prox)
        }
      }
      const shieldActive = 0.08 + maxParticleProx * 0.25
      const shieldActiveGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, shieldRadius + 20)
      shieldActiveGrad.addColorStop(0, `rgba(170, 130, 240, ${shieldActive * 0.4})`)
      shieldActiveGrad.addColorStop(1, "rgba(150, 110, 220, 0)")
      ctx.fillStyle = shieldActiveGrad
      ctx.beginPath()
      ctx.arc(cx, cy, shieldRadius + 20, 0, Math.PI * 2)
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
