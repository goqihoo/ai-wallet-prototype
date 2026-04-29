"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronRight, Download, Plus, Grid2x2, ChevronDown } from "lucide-react"
import { Logo } from "@/components/logo"
import Link from "next/link"
import Image from "next/image"
import { ImportDrawer } from "@/components/import-drawer"
import { useTranslation } from "@/lib/language-context"
import { Language, languageFlags, languageNames } from "@/lib/translations"

const LANGUAGES = Object.keys(languageNames) as Language[]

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
      {/* Header */}
      <header className="flex items-center justify-between gap-3 pt-12 pb-4 px-5">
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

      {/* Hero Text */}
      <div className="text-center px-5 pt-4 pb-2">
        <h1
          className="text-[30px] font-semibold text-[#e7e0ed] mb-2 leading-[1.25] tracking-[-0.01em]"
          style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
        >
          {t("onboarding.heroTitle")}
        </h1>
        <p className="text-[15px] text-[#958ea0] leading-6">
          {t("onboarding.heroSubtitle")}
        </p>
      </div>

      {/* Hero Image */}
      <div className="flex-1 flex items-center justify-center px-5 py-4 min-h-0">
        <div className="relative w-full max-w-sm aspect-[4/3] rounded-[24px] overflow-hidden">
          <Image
            src="/onboarding-hero.jpg"
            alt="Crypto wallet illustration"
            fill
            className="object-cover"
            priority
          />
          {/* subtle vignette overlay to blend with page bg */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#15121b]/60 via-transparent to-transparent" />
        </div>
      </div>

      {/* Options */}
      <div className="px-5 pb-4 flex flex-col gap-3 max-w-sm mx-auto w-full">
        {options.map((option, index) => (
          <OnboardingCard key={index} option={option} />
        ))}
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
