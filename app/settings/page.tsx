'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronRight, ExternalLink, Settings,
  Shield, Users, Globe, DollarSign, Moon, BadgeCheck, ScanFace, Trash2, LayoutGrid, Code2, FileText, Lock, Info, LogOut, X, Check, Wallet, Palette
} from 'lucide-react'
import { useWallet, UserType } from '@/lib/wallet-context'
import { useTranslation } from '@/lib/language-context'
import { useCurrency, CURRENCIES, Currency } from '@/lib/currency-context'
import { useAppTheme, THEMES } from '@/lib/theme-context'
import { Language } from '@/lib/translations'
import { WalletHeader } from '@/components/wallet-header'
import { BottomNav } from '@/components/bottom-nav'
import { BackupFlow } from '@/components/backup-flow'

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onChange() }}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${value ? 'bg-primary-container' : 'bg-surface-container-highest'}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}

function SettingRow({
  icon: Icon,
  label,
  sub,
  right,
  divider = true,
}: {
  icon: React.ElementType
  label: string
  sub?: string
  right?: React.ReactNode
  divider?: boolean
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3.5 ${divider ? 'border-b border-outline-variant/30' : ''}`}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
        <Icon className="w-[18px] h-[18px] text-primary-container" strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-foreground leading-5">{label}</span>
        {sub && <p className="text-xs text-on-surface-variant leading-4 mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const { userType, setUserType, onboardingMethod, setOnboardingMethod } = useWallet()
  const { language, setLanguage, t, languageNames, languageFlags } = useTranslation()
  const { currency, setCurrency } = useCurrency()

  const userTypeLabelMap: Record<UserType, string> = {
    beginner: t("settings.beginner"),
    normal: t("settings.normal"),
    professional: t("settings.professional")
  }

  const onboardingLabelMap: Record<string, string> = {
    exchange: t("onboarding.exchangeUser"),
    new: t("onboarding.newUser"),
    import: t("onboarding.importUser"),
  }
  const currentOnboardingLabel = onboardingMethod ? onboardingLabelMap[onboardingMethod] ?? t("settings.notSet") : t("settings.notSet")
  const { theme, setTheme, currentDef } = useAppTheme()
  const [activityConfig, setActivityConfig] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [showUserLevelSheet, setShowUserLevelSheet] = useState(false)
  const [showHomeSwitchSheet, setShowHomeSwitchSheet] = useState(false)
  const [showLanguageSheet, setShowLanguageSheet] = useState(false)
  const [showThemeSheet, setShowThemeSheet] = useState(false)
  const [showCurrencySheet, setShowCurrencySheet] = useState(false)
  const [showClearCacheConfirm, setShowClearCacheConfirm] = useState(false)
  const [cacheCleared, setCacheCleared] = useState(false)

  const chevron = <ChevronRight className="w-5 h-5 text-outline-variant shrink-0" strokeWidth={1.5} />
  const extLink = <ExternalLink className="w-4 h-4 text-outline-variant shrink-0" strokeWidth={1.5} />

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      {/* Header */}
      <WalletHeader />

      {/* Scrollable content */}
      <main className="flex-1 overflow-y-auto min-h-0 px-4 pb-24">
        <div className="flex flex-col gap-4">

          {/* Group 1: Wallet management */}
          <div className="bg-surface-container-high rounded-2xl overflow-hidden">
            <button onClick={() => setShowBackupFlow(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow icon={Wallet} label={t("settings.backupWallet")} sub={t("settings.backupDesc")} right={chevron} />
            </button>
            <Link href="/contacts" className="block hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow icon={Users} label={t("settings.contacts")} sub={t("settings.contactsDesc")} right={chevron} divider={false} />
            </Link>
          </div>

          {/* Group 2: Display preferences */}
          <div className="bg-surface-container-high rounded-2xl overflow-hidden">
            <button onClick={() => setShowLanguageSheet(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={Globe}
                label={t("settings.language")}
                right={<span className="flex items-center gap-1 text-xs text-on-surface-variant">{languageNames[language]} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowCurrencySheet(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={DollarSign}
                label={t("settings.currency")}
                right={<span className="flex items-center gap-1 text-xs text-on-surface-variant">{t(`currency.${currency}`)} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowThemeSheet(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={Palette}
                label={t("settings.appTheme")}
                right={
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="flex gap-1">
                      {currentDef.swatches.map((color, i) => (
                        <span
                          key={i}
                          className="w-3 h-3 rounded-full border border-white/10"
                          style={{ background: color }}
                        />
                      ))}
                    </span>
                    <ChevronRight className="w-5 h-5 text-outline-variant" strokeWidth={1.5} />
                  </span>
                }
                divider={false}
              />
            </button>
          </div>

          {/* Group 3: Advanced */}
          <div className="bg-surface-container-high rounded-2xl overflow-hidden">
            <button onClick={() => setShowUserLevelSheet(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={BadgeCheck}
                label={t("settings.userLevel")}
                right={<span className="flex items-center gap-1 text-xs text-on-surface-variant">{userTypeLabelMap[userType]} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowHomeSwitchSheet(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={LayoutGrid}
                label={t("settings.userSource")}
                right={<span className="flex items-center gap-1 text-xs text-on-surface-variant">{currentOnboardingLabel} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowClearCacheConfirm(true)} className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={Trash2}
                label={t("settings.clearCache")}
                right={<span className="text-xs font-medium text-primary-container">{cacheCleared ? t("common.done") : t("common.clear")}</span>}
              />
            </button>
            <div className="hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={LayoutGrid}
                label={t("settings.activityConfig")}
                right={
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-on-surface-variant">{t("settings.production")}</span>
                    <Toggle value={activityConfig} onChange={() => setActivityConfig(v => !v)} />
                  </div>
                }
              />
            </div>
            <button className="w-full text-left hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow
                icon={Code2}
                label={t("settings.closeDevMode")}
                right={chevron}
                divider={false}
              />
            </button>
          </div>

          {/* Group 4: Legal */}
          <div className="bg-surface-container-high rounded-2xl overflow-hidden">
            <div className="hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow icon={FileText} label={t("settings.termsOfService")} right={extLink} />
            </div>
            <div className="hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow icon={Lock} label={t("settings.privacyPolicy")} right={extLink} />
            </div>
            <div className="hover:bg-surface-container-highest/50 transition-colors">
              <SettingRow icon={Info} label={t("settings.aboutApp")} sub={`${t("settings.version")} v2.0.0`} right={extLink} divider={false} />
            </div>
          </div>

          {/* Group 5: Danger */}
          <div className="bg-surface-container-high rounded-2xl overflow-hidden">
            <button onClick={() => router.push("/")} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-surface-container-highest/50 transition-colors">
              <div className="w-8 h-8 rounded-full bg-destructive/15 flex items-center justify-center shrink-0">
                <LogOut className="w-[18px] h-[18px] text-destructive" strokeWidth={1.8} />
              </div>
              <span className="text-sm font-medium text-destructive">{t("settings.logout")}</span>
            </button>
          </div>

        </div>
      </main>

      <BottomNav active="settings" />

      {/* User Level Sheet */}
      {showUserLevelSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowUserLevelSheet(false)}
          />

          {/* Sheet */}
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.userLevel")}</h2>
              <button onClick={() => setShowUserLevelSheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Options */}
            <div className="px-4 py-4 space-y-2">
              {([
                { id: "beginner" as UserType, name: t("settings.beginner"), desc: t("settings.beginnerDesc") },
                { id: "normal" as UserType, name: t("settings.normal"), desc: t("settings.normalDesc") },
                { id: "professional" as UserType, name: t("settings.professional"), desc: t("settings.professionalDesc") },
              ]).map((level) => (
                <button
                  key={level.id}
                  onClick={() => {
                    setUserType(level.id)
                    setShowUserLevelSheet(false)
                  }}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all ${
                    userType === level.id
                      ? "bg-primary-subtle border-2 border-primary-container"
                      : "bg-surface-container-high hover:bg-surface-container-highest"
                  }`}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full flex items-center justify-center">
                    <BadgeCheck className="w-5 h-5 text-primary-container" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{level.name}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{level.desc}</p>
                  </div>

                  {/* Selection indicator */}
                  {userType === level.id ? (
                    <div className="w-6 h-6 rounded-full bg-primary-container glow-primary flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-outline-variant" />
                  )}
                </button>
              ))}
            </div>

            {/* Bottom padding */}
            <div className="h-8" />
          </div>
        </div>
      )}

      {/* Home Switch Sheet */}
      {showHomeSwitchSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowHomeSwitchSheet(false)}
          />

          {/* Sheet */}
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.userSource")}</h2>
              <button onClick={() => setShowHomeSwitchSheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Options */}
            <div className="px-4 py-4 space-y-2">
              {([
                { id: "exchange", name: t("onboarding.exchangeUser"), desc: t("settings.exchangeUserDesc"), url: "/home?from=exchange" },
                { id: "new", name: t("onboarding.newUser"), desc: t("settings.newUserDesc"), url: "/home?from=new" },
                { id: "import", name: t("onboarding.importUser"), desc: t("settings.importUserDesc"), url: "/home?from=import" },
              ]).map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => {
                    setOnboardingMethod(entry.id as "exchange" | "new" | "import")
                    setShowHomeSwitchSheet(false)
                    router.push(entry.url)
                  }}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-surface-container-high hover:bg-surface-container-highest transition-all"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-primary-container" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{entry.name}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{entry.desc}</p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-on-surface-variant" />
                </button>
              ))}
            </div>

            {/* Bottom padding */}
            <div className="h-8" />
          </div>
        </div>
      )}

      {/* Language Sheet */}
      {showLanguageSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowLanguageSheet(false)}
          />

          {/* Sheet */}
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.language")}</h2>
              <button onClick={() => setShowLanguageSheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Options */}
            <div className="px-4 py-4 space-y-2 max-h-[60vh] overflow-y-auto">
              {(Object.keys(languageNames) as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang)
                    setShowLanguageSheet(false)
                  }}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all ${
                    language === lang
                      ? "bg-primary-subtle border-2 border-primary-container"
                      : "bg-surface-container-high hover:bg-surface-container-highest"
                  }`}
                >
                  {/* Icon - Country flag */}
                  <div className="text-4xl">
                    {languageFlags[lang]}
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{languageNames[lang]}</p>
                  </div>

                  {/* Selection indicator */}
                  {language === lang ? (
                    <div className="w-6 h-6 rounded-full bg-primary-container glow-primary flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-outline-variant" />
                  )}
                </button>
              ))}
            </div>

            {/* Bottom padding */}
            <div className="h-8" />
          </div>
        </div>
      )}

      {/* Theme Sheet */}
      {showThemeSheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowThemeSheet(false)}
          />
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.appTheme")}</h2>
              <button onClick={() => setShowThemeSheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>
            <div className="px-4 pt-3 pb-10">
              {/* Dark themes */}
              <p className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant px-1 mb-3">
                {t("theme.groupDark")}
              </p>
              <div className="grid grid-cols-3 gap-2.5 mb-5">
                {THEMES.filter(d => d.mode === 'dark').map((def) => {
                  const isActive = theme === def.id
                  return (
                    <button
                      key={def.id}
                      onClick={() => { setTheme(def.id); setShowThemeSheet(false) }}
                      className={`relative flex flex-col items-center rounded-2xl overflow-hidden transition-all active:scale-[0.96] ${
                        isActive
                          ? 'ring-2 ring-primary-container'
                          : 'ring-1 ring-outline-variant/30'
                      }`}
                    >
                      {/* Swatch preview */}
                      <div className="w-full h-14 flex" style={{ background: def.swatches[0] }}>
                        <div className="flex-1 h-full" style={{ background: def.swatches[1], opacity: 0.8 }} />
                        <div className="flex-1 h-full" style={{ background: def.swatches[2], opacity: 0.6 }} />
                      </div>
                      {/* Label */}
                      <div className={`w-full px-2 py-2 ${isActive ? 'bg-primary-subtle' : 'bg-surface-container-high'}`}>
                        <p className="text-xs font-semibold text-foreground text-center leading-tight">{t(def.nameKey)}</p>
                      </div>
                      {/* Check badge */}
                      {isActive && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-container flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Light themes */}
              <p className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant px-1 mb-3">
                {t("theme.groupLight")}
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {THEMES.filter(d => d.mode === 'light').map((def) => {
                  const isActive = theme === def.id
                  return (
                    <button
                      key={def.id}
                      onClick={() => { setTheme(def.id); setShowThemeSheet(false) }}
                      className={`relative flex flex-col items-center rounded-2xl overflow-hidden transition-all active:scale-[0.96] ${
                        isActive
                          ? 'ring-2 ring-primary-container'
                          : 'ring-1 ring-outline-variant/30'
                      }`}
                    >
                      {/* Swatch preview */}
                      <div className="w-full h-14 flex" style={{ background: def.swatches[0] }}>
                        <div className="flex-1 h-full" style={{ background: def.swatches[1], opacity: 0.8 }} />
                        <div className="flex-1 h-full" style={{ background: def.swatches[2], opacity: 0.6 }} />
                      </div>
                      {/* Label */}
                      <div className={`w-full px-2 py-2 ${isActive ? 'bg-primary-subtle' : 'bg-surface-container-high'}`}>
                        <p className="text-xs font-semibold text-foreground text-center leading-tight">{t(def.nameKey)}</p>
                      </div>
                      {/* Check badge */}
                      {isActive && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-container flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Currency Sheet */}
      {showCurrencySheet && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCurrencySheet(false)}
          />
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.currency")}</h2>
              <button onClick={() => setShowCurrencySheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>
            <div className="px-4 py-4 space-y-2">
              {(Object.keys(CURRENCIES) as Currency[]).map((curr) => (
                <button
                  key={curr}
                  onClick={() => {
                    setCurrency(curr)
                    setShowCurrencySheet(false)
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                    currency === curr
                      ? "bg-primary-subtle border-2 border-primary-container"
                      : "bg-surface-container-high hover:bg-surface-container-highest"
                  }`}
                >
                  <p className="text-sm font-medium text-foreground">{t(`currency.${curr}`)}</p>
                  {currency === curr ? (
                    <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-outline-variant" />
                  )}
                </button>
              ))}
            </div>
            <div className="h-8" />
          </div>
        </div>
      )}

      {/* Clear Cache Confirmation Dialog */}
      {showClearCacheConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowClearCacheConfirm(false)} />
          <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>
            
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
              <div className="w-8" />
              <h2 className="text-base font-semibold text-foreground">{t("settings.clearCache")}</h2>
              <button onClick={() => setShowClearCacheConfirm(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-6">
              <p className="text-sm text-on-surface-variant mb-6">{t("settings.clearCacheDesc") || "This will clear all temporary files and cache data. This action cannot be undone."}</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearCacheConfirm(false)}
                  className="flex-1 py-3 rounded-2xl bg-surface-container-high text-foreground font-medium transition-all active:scale-95"
                >
                  {t("common.cancel")}
                </button>
                <button
                  onClick={() => {
                    // Clear cache
                    localStorage.clear()
                    sessionStorage.clear()
                    setCacheCleared(true)
                    setShowClearCacheConfirm(false)
                    // Reset status after 2 seconds
                    setTimeout(() => setCacheCleared(false), 2000)
                  }}
                  className="flex-1 py-3 rounded-2xl bg-destructive/15 text-destructive font-medium transition-all active:scale-95"
                >
                  {t("common.clear")}
                </button>
              </div>
            </div>
            <div className="h-6" />
          </div>
        </div>
      )}

      {/* Backup Flow — opens with security warning */}
      <BackupFlow
        open={showBackupFlow}
        onClose={() => setShowBackupFlow(false)}
        showWarning
      />
    </div>
  )
}
