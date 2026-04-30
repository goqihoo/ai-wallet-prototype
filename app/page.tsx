"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Logo } from "@/components/logo"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

// ─── Animated particles and cubes ─────────────────────────────────────────────

interface StarDot {
  left: string
  top: string
  size: number
  duration: number
  delay: number
}

interface FloatingCube {
  left: string
  top: string
  size: number
  duration: number
  delay: number
}

function useStars(count: number): StarDot[] {
  const [stars] = useState<StarDot[]>(() =>
    Array.from({ length: count }, () => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 70}%`,
      size: 1 + Math.random() * 2,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 4,
    }))
  )
  return stars
}

function useCubes(count: number): FloatingCube[] {
  const [cubes] = useState<FloatingCube[]>(() =>
    Array.from({ length: count }, () => ({
      left: `${10 + Math.random() * 80}%`,
      top: `${15 + Math.random() * 50}%`,
      size: 8 + Math.random() * 12,
      duration: 4 + Math.random() * 4,
      delay: Math.random() * 3,
    }))
  )
  return cubes
}

// ─── Hero background with animations ──────────────────────────────────────────

function HeroBg() {
  const stars = useStars(35)
  const cubes = useCubes(6)

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* 背景图 */}
      <Image
        src="/onboarding-bg.png"
        alt=""
        fill
        className="object-cover"
        style={{ objectPosition: "center center" }}
        priority
      />

      {/* 背景渐变遮罩 - 上面透明，下面深色，让文字更清晰 */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--background) 20%, transparent) 40%, color-mix(in srgb, var(--background) 85%, transparent) 70%, var(--background) 100%)" }} />

      {/* 球体呼吸光晕 —— 更强烈的紫色光晕 */}
      <div
        className="absolute left-1/2 rounded-full animate-orb-pulse pointer-events-none"
        style={{
          top: "10%",
          width: 320,
          height: 320,
          transform: "translateX(-50%)",
          background: `radial-gradient(circle, var(--onboarding-glow-light) 0%, var(--onboarding-glow-dark) 40%, transparent 70%)`,
        }}
      />
      {/* 内层更亮的核心光晕 */}
      <div
        className="absolute left-1/2 rounded-full animate-orb-pulse pointer-events-none"
        style={{
          top: "16%",
          width: 140,
          height: 140,
          transform: "translateX(-50%)",
          animationDelay: "0.4s",
          background: `radial-gradient(circle, var(--onboarding-glow-bright) 0%, var(--onboarding-glow-dark) 50%, transparent 75%)`,
        }}
      />

      {/* 涟漪扩散效果 - 三层更明显 */}
      <div
        className="absolute left-1/2 animate-ripple-1 pointer-events-none"
        style={{
          top: "30%",
          width: 220,
          height: 44,
          transform: "translateX(-50%)",
          border: "1.5px solid var(--onboarding-ripple-1)",
          borderRadius: "50%",
        }}
      />
      <div
        className="absolute left-1/2 animate-ripple-2 pointer-events-none"
        style={{
          top: "30%",
          width: 300,
          height: 60,
          transform: "translateX(-50%)",
          border: "1px solid var(--onboarding-ripple-2)",
          borderRadius: "50%",
        }}
      />
      <div
        className="absolute left-1/2 animate-ripple-3 pointer-events-none"
        style={{
          top: "30%",
          width: 380,
          height: 76,
          transform: "translateX(-50%)",
          border: "1px solid var(--onboarding-ripple-3)",
          borderRadius: "50%",
        }}
      />

      {/* 浮动方块 - 更高对比度 */}
      {cubes.map((c, i) => (
        <div
          key={`cube-${i}`}
          className="absolute animate-float-cube pointer-events-none"
          style={{
            left: c.left,
            top: c.top,
            width: c.size,
            height: c.size,
            ["--float-duration" as string]: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
            border: "1.5px solid var(--onboarding-cube-border)",
            background: "var(--onboarding-cube-bg)",
            transform: "rotate(45deg)",
            boxShadow: "0 0 6px var(--onboarding-cube-shadow)",
          }}
        />
      ))}

      {/* 闪烁星点 - 更亮 */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-star-twinkle pointer-events-none"
          style={{
            left: s.left,
            top: s.top,
            width: s.size + 0.5,
            height: s.size + 0.5,
            background: i % 3 === 0 ? "rgba(180,200,255,1)" : "rgba(255,255,255,0.95)",
            ["--duration" as string]: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            opacity: 0,
            boxShadow: i % 4 === 0 ? `0 0 4px 1px var(--onboarding-star-shadow)` : "none",
          }}
        />
      ))}

      {/* 底部渐变遮罩 */}
      <div className="absolute inset-x-0 bottom-0 h-[60%] pointer-events-none" style={{ background: "linear-gradient(to top, var(--background) 0%, color-mix(in srgb, var(--background) 80%, transparent) 40%, transparent 100%)" }} />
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
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-[10px] hover:bg-white/5 transition-all"
        aria-label="Select language"
      >
        <span className="text-[18px] leading-none">{flags[language]}</span>
        <span className="text-xs text-on-surface-variant font-medium">{names[language]}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-on-surface-variant transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-44 bg-surface-container border border-outline-variant rounded-[14px] overflow-hidden shadow-xl z-50">
          {LANGUAGES.map(lang => (
            <button
              key={lang}
              onClick={() => { setLanguage(lang); setOpen(false) }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                lang === language ? "bg-primary-weak" : "hover:bg-surface-container-highest"
              }`}
            >
              <span className="text-base leading-none">{flags[lang]}</span>
              <span className={`text-xs ${lang === language ? "text-primary-container font-medium" : "text-on-surface-variant"}`}>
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
  isPrimary?: boolean
}

function OnboardingCard({ option }: { option: OnboardingOption }) {
  const { t } = useTranslation()

  // 主选项 — 大突出按钮
  if (option.isPrimary) {
    const primaryContent = (
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-[14px] bg-primary-container text-on-primary-container shrink-0 shadow-lg" style={{ boxShadow: "0 4px 20px var(--primary-accent)" }}>
          {option.icon}
        </div>
        <div className="flex-1 text-left">
          <h3 className="text-base font-semibold text-foreground leading-6">{t(option.titleKey)}</h3>
          <p className="text-[13px] text-on-surface-variant mt-0.5 leading-5">{t(option.descKey)}</p>
        </div>
        <ChevronRight className="w-5 h-5 text-primary-container shrink-0" />
      </div>
    )
    return (
      <Link
        href={option.href || "/"}
        className="w-full p-4 bg-surface-container/80 backdrop-blur-xl border border-outline-variant/50 rounded-[20px] transition-all duration-200 active:scale-[0.98] hover:border-primary-container/50 hover:bg-surface-container block"
        style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)" }}
      >
        {primaryContent}
      </Link>
    )
  }

  // 次级选项 — 紧凑垂直卡片
  const secondaryContent = (
    <div className="flex flex-col items-center gap-2.5 py-4">
      <div className="flex items-center justify-center w-10 h-10 rounded-[12px] bg-surface-container-highest/60 text-on-surface-variant">
        {option.icon}
      </div>
      <h3 className="text-xs font-medium text-on-surface-variant text-center leading-tight">{t(option.titleKey)}</h3>
    </div>
  )

  if (option.isDrawer) {
    return (
      <ImportDrawer>
        <button 
          className="flex-1 bg-surface-container/60 backdrop-blur-lg hover:bg-surface-container/80 border border-outline-variant/40 rounded-[16px] transition-all duration-200 active:scale-[0.98]"
          style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.03)" }}
        >
          {secondaryContent}
        </button>
      </ImportDrawer>
    )
  }

  return (
    <Link
      href={option.href || "/"}
      className="flex-1 bg-surface-container/60 backdrop-blur-lg hover:bg-surface-container/80 border border-outline-variant/40 rounded-[16px] transition-all duration-200 active:scale-[0.98] block"
      style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.03)" }}
    >
      {secondaryContent}
    </Link>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const { t } = useTranslation()

  const options: OnboardingOption[] = [
    {
      icon: <Plus className="w-6 h-6" strokeWidth={1.5} />,
      titleKey: "onboarding.createWallet",
      descKey: "onboarding.createWalletDesc",
      href: "/create/biometric",
      isPrimary: true,
    },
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
  ]

  return (
    <div className="h-screen flex flex-col bg-surface-container relative overflow-hidden">

      {/* ── Full-height background with animations ── */}
      <div className="absolute inset-0 z-0">
        <HeroBg />
      </div>

      {/* ── Header floating above canvas ── */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-12 pb-4">
        <div className="flex items-center gap-2">
          <Logo className="w-6 h-6" />
          <span
            className="text-base font-semibold text-foreground tracking-tight"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
          >
            Omniporta
          </span>
        </div>
        <LanguagePicker />
      </header>

      {/* ── Spacer for animation area ── */}
      <div className="flex-1 min-h-[32vh] relative z-0" />

      {/* ── Hero text - independent, centered ── */}
      <div className="relative z-10 py-4 px-5 text-center max-w-sm mx-auto mb-10">
        <h1
          className="text-[28px] font-semibold text-foreground leading-[1.25] tracking-[-0.01em] mb-2"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
        >
          {t("onboarding.heroTitle")}
        </h1>
        <p className="text-sm text-on-surface-variant leading-5">
          {t("onboarding.heroSubtitle")}
        </p>
      </div>

      {/* ── Bottom content zone - options and footer ── */}
      <div className="relative z-10">
        {/* 文字区域背景渐变 - 让文字更易读 */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, transparent 0%, var(--background) 30%)" }} />
        <div className="relative pb-28">
          <div className="flex flex-col px-5 pt-4 max-w-sm mx-auto w-full">

            {/* Primary option */}
            <div className="mb-3">
              <OnboardingCard option={options[0]} />
            </div>

            {/* Secondary options - horizontal row */}
            <div className="flex gap-2 mt-1">
              {options.slice(1).map((option, index) => (
                <OnboardingCard key={index} option={option} />
              ))}
            </div>
          </div>
        </div>

        {/* Footer - fixed at bottom */}
        <footer className="absolute bottom-0 left-0 right-0 px-5 pb-8 pt-6">
          <div className="text-center">
            <p className="text-xs text-on-surface-variant/70 mb-2 leading-4">{t("onboarding.agreeText")}</p>
            <p className="text-[11px] text-on-surface-variant/50 leading-4">
              {t("onboarding.termsPrefix")}
              <button className="text-on-surface-variant/70 hover:underline">{t("onboarding.termsLink")}</button>
              {t("onboarding.termsAnd")}
              <button className="text-on-surface-variant/70 hover:underline">{t("onboarding.privacyLink")}</button>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
