'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronRight, ExternalLink, Settings,
  Shield, Users, Globe, DollarSign, Moon, BadgeCheck, ScanFace, Trash2, LayoutGrid, Code2, FileText, Lock, Info, LogOut, X, Check, Wallet
} from 'lucide-react'
import { useWallet, UserType } from '@/lib/wallet-context'
import { useTranslation } from '@/lib/language-context'
import { Language } from '@/lib/translations'
import { WalletHeader } from '@/components/wallet-header'
import { BottomNav } from '@/components/bottom-nav'
import { BackupFlow } from '@/components/backup-flow'

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onChange() }}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${value ? 'bg-[#a078ff]' : 'bg-[#37333d]'}`}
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
    <div className={`flex items-center gap-3 px-4 py-4 ${divider ? 'border-b border-[#2c2832]' : ''}`}>
      <div className="w-9 h-9 rounded-[10px] bg-[rgba(160,120,255,0.12)] flex items-center justify-center shrink-0">
        <Icon className="w-[18px] h-[18px] text-[#a078ff]" strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-[14px] font-medium text-[#e7e0ed] leading-5">{label}</span>
        {sub && <p className="text-[12px] text-[#958ea0] leading-4 mt-0.5">{sub}</p>}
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
  const [darkMode, setDarkMode] = useState(true)
  const [aiDetection, setAiDetection] = useState(true)
  const [activityConfig, setActivityConfig] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [showUserLevelSheet, setShowUserLevelSheet] = useState(false)
  const [showHomeSwitchSheet, setShowHomeSwitchSheet] = useState(false)
  const [showLanguageSheet, setShowLanguageSheet] = useState(false)

  const chevron = <ChevronRight className="w-5 h-5 text-[#494454] shrink-0" strokeWidth={1.5} />
  const extLink = <ExternalLink className="w-4 h-4 text-[#494454] shrink-0" strokeWidth={1.5} />

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Header */}
      <WalletHeader />

      {/* Scrollable content */}
      <main className="flex-1 overflow-y-auto min-h-0 px-4 pb-24">
        <div className="flex flex-col gap-4">

          {/* Group 1: Wallet management */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <button onClick={() => setShowBackupFlow(true)} className="w-full text-left">
              <SettingRow icon={Wallet} label={t("settings.backupWallet")} sub={t("settings.backupDesc")} right={chevron} />
            </button>
            <Link href="/contacts">
              <SettingRow icon={Users} label={t("settings.contacts")} sub={t("settings.contactsDesc")} right={chevron} divider={false} />
            </Link>
          </div>

          {/* Group 2: Display preferences */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <button onClick={() => setShowLanguageSheet(true)} className="w-full text-left">
              <SettingRow
                icon={Globe}
                label={t("settings.language")}
                right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">{languageNames[language]} {chevron}</span>}
              />
            </button>
            <SettingRow
              icon={DollarSign}
              label={t("settings.currency")}
              right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">CNY (¥) {chevron}</span>}
            />
            <SettingRow
              icon={Moon}
              label={t("settings.darkMode")}
              right={<Toggle value={darkMode} onChange={() => setDarkMode(v => !v)} />}
              divider={false}
            />
          </div>

          {/* Group 3: Advanced */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <button onClick={() => setShowUserLevelSheet(true)} className="w-full text-left">
              <SettingRow
                icon={BadgeCheck}
                label={t("settings.userLevel")}
                right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">{userTypeLabelMap[userType]} {chevron}</span>}
              />
            </button>
            <button onClick={() => setShowHomeSwitchSheet(true)} className="w-full text-left">
              <SettingRow
                icon={LayoutGrid}
                label={t("settings.userSource")}
                right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">{currentOnboardingLabel} {chevron}</span>}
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
              right={<span className="text-[13px] font-medium text-[#a078ff]">{t("common.done")}</span>}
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
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <SettingRow icon={FileText} label={t("settings.termsOfService")} right={extLink} />
            <SettingRow icon={Lock} label={t("settings.privacyPolicy")} right={extLink} />
            <SettingRow icon={Info} label={t("settings.aboutApp")} sub={`${t("settings.version")} v2.0.0`} right={extLink} divider={false} />
          </div>

          {/* Group 5: Danger */}
          <div className="bg-[rgba(239,68,68,0.06)] rounded-[16px] overflow-hidden border border-[rgba(239,68,68,0.15)]">
            <button onClick={() => router.push("/")} className="w-full flex items-center gap-3 px-4 py-4">
              <div className="w-9 h-9 rounded-[10px] bg-[rgba(239,68,68,0.12)] flex items-center justify-center shrink-0">
                <LogOut className="w-[18px] h-[18px] text-[#ef4444]" strokeWidth={1.8} />
              </div>
              <span className="text-[14px] font-medium text-[#ef4444]">{t("settings.logout")}</span>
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
          <div className="relative bg-[#15121b] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2c2832]">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-[#e7e0ed]">{t("settings.userLevel")}</h2>
              <button onClick={() => setShowUserLevelSheet(false)} className="p-1">
                <X className="w-6 h-6 text-[#e7e0ed]" />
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
                  className={`w-full flex items-center gap-3 p-4 rounded-[16px] transition-all ${
                    userType === level.id
                      ? "bg-[#a078ff]/10 border-2 border-[#a078ff]"
                      : "bg-[#211e27] border border-[#2c2832]"
                  }`}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                    <BadgeCheck className="w-5 h-5 text-[#a078ff]" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-[#e7e0ed]">{level.name}</p>
                    <p className="text-[12px] text-[#958ea0] mt-0.5">{level.desc}</p>
                  </div>

                  {/* Selection indicator */}
                  {userType === level.id ? (
                    <div className="w-6 h-6 rounded-full bg-[#a078ff] flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-[#494454]" />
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
          <div className="relative bg-[#15121b] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2c2832]">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-[#e7e0ed]">{t("settings.userSource")}</h2>
              <button onClick={() => setShowHomeSwitchSheet(false)} className="p-1">
                <X className="w-6 h-6 text-[#e7e0ed]" />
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
                  className="w-full flex items-center gap-3 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832] hover:border-[#494454] transition-all"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-[#a078ff]" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-[#e7e0ed]">{entry.name}</p>
                    <p className="text-[12px] text-[#958ea0] mt-0.5">{entry.desc}</p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-[#958ea0]" />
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
          <div className="relative bg-[#15121b] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2c2832]">
              <div className="w-8" />
              <h2 className="text-[17px] font-semibold text-[#e7e0ed]">{t("settings.language")}</h2>
              <button onClick={() => setShowLanguageSheet(false)} className="p-1">
                <X className="w-6 h-6 text-[#e7e0ed]" />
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
                  className={`w-full flex items-center gap-3 p-4 rounded-[16px] transition-all ${
                    language === lang
                      ? "bg-[#a078ff]/10 border-2 border-[#a078ff]"
                      : "bg-[#211e27] border border-[#2c2832]"
                  }`}
                >
                  {/* Icon - Country flag */}
                  <div className="text-4xl">
                    {languageFlags[lang]}
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-left">
                    <p className="text-[15px] font-medium text-[#e7e0ed]">{languageNames[lang]}</p>
                  </div>

                  {/* Selection indicator */}
                  {language === lang ? (
                    <div className="w-6 h-6 rounded-full bg-[#a078ff] flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-[#494454]" />
                  )}
                </button>
              ))}
            </div>

            {/* Bottom padding */}
            <div className="h-8" />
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
