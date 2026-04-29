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

      {/* 球体呼吸光晕 —— 叠加在中央logo周围 */}
      <div
        className="absolute left-1/2 rounded-full animate-orb-pulse pointer-events-none"
        style={{
          top: "18%",
          width: 200,
          height: 200,
          transform: "translateX(-50%)",
          background: "radial-gradient(circle, rgba(160,120,255,0.15) 0%, rgba(100,80,220,0.08) 40%, transparent 65%)",
        }}
      />

      {/* 涟漪扩散效果 */}
      <div
        className="absolute left-1/2 rounded-full animate-ripple-1 pointer-events-none"
        style={{
          top: "32%",
          width: 200,
          height: 40,
          transform: "translateX(-50%)",
          border: "1px solid rgba(120,100,255,0.3)",
          borderRadius: "50%",
        }}
      />
      <div
        className="absolute left-1/2 rounded-full animate-ripple-2 pointer-events-none"
        style={{
          top: "32%",
          width: 260,
          height: 52,
          transform: "translateX(-50%)",
          border: "1px solid rgba(100,80,240,0.2)",
          borderRadius: "50%",
        }}
      />

      {/* 浮动方块 */}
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
            border: "1px solid rgba(100,120,255,0.4)",
            background: "rgba(80,100,200,0.1)",
            transform: "rotate(45deg)",
          }}
        />
      ))}

      {/* 闪烁星点 */}
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-star-twinkle pointer-events-none"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: i % 3 === 0 ? "rgba(150,180,255,0.9)" : "rgba(255,255,255,0.85)",
            ["--duration" as string]: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            opacity: 0,
          }}
        />
      ))}

      {/* 底部渐变遮罩 */}
      <div className="absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#080810] via-[#080810]/95 to-transparent pointer-events-none" />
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

      {/* ── Full-height background with animations ── */}
      <div className="absolute inset-0 z-0">
        <HeroBg />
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
