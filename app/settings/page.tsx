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
    <div className={`flex items-center gap-3 px-4 py-4 ${divider ? 'border-b border-outline-variant' : ''}`}>
      <div className="w-9 h-9 rounded-[10px] bg-primary-subtle flex items-center justify-center shrink-0">
        <Icon className="w-[18px] h-[18px] text-primary-container" strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-[14px] font-medium text-foreground leading-5">{label}</span>
        {sub && <p className="text-[12px] text-on-surface-variant leading-4 mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const { userType, setUserType, onboardingMethod, setOnboardingMethod } = useWallet()
  const { language, setLanguage, t, languageNames, languageFlags } = useTranslation()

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
  const [aiDetection, setAiDetection] = useState(true)
  const [activityConfig, setActivityConfig] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [showUserLevelSheet, setShowUserLevelSheet] = useState(false)
  const [showHomeSwitchSheet, setShowHomeSwitchSheet] = useState(false)
  const [showLanguageSheet, setShowLanguageSheet] = useState(false)
  const [showThemeSheet, setShowThemeSheet] = useState(false)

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
          <div className="bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant">
            <button onClick={() => setShowBackupFlow(true)} className="w-full text-left">
              <SettingRow icon={Wallet} label={t("settings.backupWallet")} sub={t("settings.backupDesc")} right={chevron} />
            </button>
            <Link href="/contacts">
              <SettingRow icon={Users} label={t("settings.contacts")} sub={t("settings.contactsDesc")} right={chevron} divider={false} />
            </Link>
          </div>

          {/* Group 2: Display preferences */}
          <div className="bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant">
            <button onClick={() => setShowLanguageSheet(true)} className="w-full text-left">
              <SettingRow
                icon={Globe}
                label={t("settings.language")}
                right={<span className="flex items-center gap-1 text-[13px] text-on-surface-variant">{languageNames[language]} {chevron}</span>}
              />
            </button>
            <SettingRow
              icon={DollarSign}
              label={t("settings.currency")}
              right={<span className="flex items-center gap-1 text-[13px] text-on-surface-variant">CNY (¥) {chevron}</span>}
            />
            <button onClick={() => setShowThemeSheet(true)} className="w-full text-left">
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
          <div className="bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant">
            <button onClick={() => setShowUserLevelSheet(true)} className="w-full text-left">
              <SettingRow
                icon={BadgeCheck}
                label={t("settings.userLevel")}
                right={<span className="flex items-center gap-1 text-[13px] text-on-surface-variant">{userTypeLabelMap[userType]} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowHomeSwitchSheet(true)} className="w-full text-left">
              <SettingRow
                icon={LayoutGrid}
                label={t("settings.userSource")}
                right={<span className="flex items-center gap-1 text-[13px] text-on-surface-variant">{currentOnboardingLabel} {chevron}</span>}
              />
            </button>
            <SettingRow
              icon={ScanFace}
              label={t("settings.aiDetection")}
              right={<Toggle value={aiDetection} onChange={() => setAiDetection(v => !v)} />}
            />
            <SettingRow
              icon={Trash2}
              label={t("settings.clearCache")}
              right={<span className="text-[13px] font-medium text-primary-container">{t("common.done")}</span>}
            />
            <SettingRow
              icon={LayoutGrid}
              label={t("settings.activityConfig")}
              right={
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-[#958ea0]">{t("settings.production")}</span>
                  <Toggle value={activityConfig} onChange={() => setActivityConfig(v => !v)} />
                </div>
              }
            />
            <SettingRow
              icon={Code2}
              label={t("settings.closeDevMode")}
              right={chevron}
              divider={false}
            />
          </div>

          {/* Group 4: Legal */}
          <div className="bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant">
            <SettingRow icon={FileText} label={t("settings.termsOfService")} right={extLink} />
            <SettingRow icon={Lock} label={t("settings.privacyPolicy")} right={extLink} />
            <SettingRow icon={Info} label={t("settings.aboutApp")} sub={`${t("settings.version")} v2.0.0`} right={extLink} divider={false} />
          </div>

          {/* Group 5: Danger */}
          <div className="bg-destructive/5 rounded-xl overflow-hidden border border-destructive/15">
            <button onClick={() => router.push("/")} className="w-full flex items-center gap-3 px-4 py-4">
              <div className="w-9 h-9 rounded-[10px] bg-destructive/10 flex items-center justify-center shrink-0">
                <LogOut className="w-[18px] h-[18px] text-destructive" strokeWidth={1.8} />
              </div>
              <span className="text-[14px] font-medium text-destructive">{t("settings.logout")}</span>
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
          <div className="relative bg-background rounded-t-[24px] w-full max-w-[430px] overflow-hidden border-t border-outline-variant">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-foreground">{t("settings.userLevel")}</h2>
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
                  className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                    userType === level.id
                      ? "bg-primary-subtle border-2 border-primary-container"
                      : "bg-surface-container border border-outline-variant hover:border-outline"
                  }`}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                    <BadgeCheck className="w-5 h-5 text-primary-container" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-foreground">{level.name}</p>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">{level.desc}</p>
                  </div>

                  {/* Selection indicator */}
                  {userType === level.id ? (
                    <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-outline" />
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
          <div className="relative bg-background rounded-t-[24px] w-full max-w-[430px] overflow-hidden border-t border-outline-variant">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-foreground">{t("settings.userSource")}</h2>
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
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-surface-container border border-outline-variant hover:border-outline transition-all"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-primary-container" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-foreground">{entry.name}</p>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">{entry.desc}</p>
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
          <div className="relative bg-background rounded-t-[24px] w-full max-w-[430px] overflow-hidden border-t border-outline-variant">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-foreground">{t("settings.language")}</h2>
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
                  className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                    language === lang
                      ? "bg-primary-subtle border-2 border-primary-container"
                      : "bg-surface-container border border-outline-variant hover:border-outline"
                  }`}
                >
                  {/* Icon - Country flag */}
                  <div className="text-4xl">
                    {languageFlags[lang]}
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-foreground">{languageNames[lang]}</p>
                  </div>

                  {/* Selection indicator */}
                  {language === lang ? (
                    <div className="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-outline" />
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
          <div className="relative bg-background rounded-t-[24px] w-full max-w-[430px] overflow-hidden border-t border-outline-variant">
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-foreground">{t("settings.appTheme")}</h2>
              <button onClick={() => setShowThemeSheet(false)} className="p-1">
                <X className="w-6 h-6 text-foreground" />
              </button>
            </div>
            <div className="px-4 pt-3 pb-10 overflow-y-auto max-h-[72vh]">
              {/* Dark themes */}
              <p className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant px-1 mb-2.5">
                {t("theme.groupDark")}
              </p>
              <div className="space-y-2 mb-5">
                {THEMES.filter(d => d.mode === 'dark').map((def) => {
                  const isActive = theme === def.id
                  return (
                    <button
                      key={def.id}
                      onClick={() => { setTheme(def.id); setShowThemeSheet(false) }}
                      className="w-full flex items-center gap-3.5 p-3.5 rounded-xl transition-all active:scale-[0.98]"
                      style={{
                        background: isActive ? `${def.swatches[1]}22` : def.swatches[0],
                        border: isActive ? `2px solid ${def.swatches[1]}` : `1px solid ${def.swatches[1]}35`,
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center gap-1"
                        style={{ background: `${def.swatches[0]}`, border: `1.5px solid ${def.swatches[1]}55` }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ background: def.swatches[1] }} />
                        <span className="w-2 h-2 rounded-full" style={{ background: def.swatches[2] }} />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-[14px] font-semibold" style={{ color: '#f0ecfa' }}>
                          {t(def.nameKey)}
                        </p>
                        <p className="text-[11px] mt-0.5 leading-4" style={{ color: `${def.swatches[2]}bb` }}>
                          {t(def.descKey)}
                        </p>
                      </div>
                      {isActive ? (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: def.swatches[1] }}>
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full shrink-0" style={{ border: `1.5px solid ${def.swatches[1]}60` }} />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Light themes */}
              <p className="text-[11px] font-semibold uppercase tracking-widest text-on-surface-variant px-1 mb-2.5">
                {t("theme.groupLight")}
              </p>
              <div className="space-y-2">
                {THEMES.filter(d => d.mode === 'light').map((def) => {
                  const isActive = theme === def.id
                  return (
                    <button
                      key={def.id}
                      onClick={() => { setTheme(def.id); setShowThemeSheet(false) }}
                      className="w-full flex items-center gap-3.5 p-3.5 rounded-xl transition-all active:scale-[0.98]"
                      style={{
                        background: isActive ? `${def.swatches[1]}14` : def.swatches[0],
                        border: isActive ? `2px solid ${def.swatches[1]}` : `1px solid ${def.swatches[1]}45`,
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-lg shrink-0 flex items-center justify-center gap-1"
                        style={{ background: def.swatches[0], border: `1.5px solid ${def.swatches[1]}55` }}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ background: def.swatches[1] }} />
                        <span className="w-2 h-2 rounded-full" style={{ background: def.swatches[2] }} />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-[14px] font-semibold" style={{ color: def.swatches[1] }}>
                          {t(def.nameKey)}
                        </p>
                        <p className="text-[11px] mt-0.5 leading-4" style={{ color: '#64748b' }}>
                          {t(def.descKey)}
                        </p>
                      </div>
                      {isActive ? (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: def.swatches[1] }}>
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full shrink-0" style={{ border: `1.5px solid ${def.swatches[1]}80` }} />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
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
