'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronRight, ExternalLink, Settings, Wallet, BarChart3, ArrowLeftRight, Gift,
  Shield, Users, Globe, DollarSign, Moon, BadgeCheck, ScanFace, Trash2, LayoutGrid, Code2, FileText, Lock, Info, LogOut
} from 'lucide-react'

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
  const [darkMode, setDarkMode] = useState(true)
  const [aiDetection, setAiDetection] = useState(true)
  const [activityConfig, setActivityConfig] = useState(false)

  const chevron = <ChevronRight className="w-5 h-5 text-[#494454] shrink-0" strokeWidth={1.5} />
  const extLink = <ExternalLink className="w-4 h-4 text-[#494454] shrink-0" strokeWidth={1.5} />

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-[#a078ff]/20 border border-[#a078ff]/30 flex items-center justify-center">
            <Wallet className="w-[18px] h-[18px] text-[#d0bcff]" strokeWidth={1.8} />
          </div>
          <span className="text-[17px] font-semibold text-[#e7e0ed]" style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}>帐户1</span>
        </div>
        <button className="w-9 h-9 rounded-full bg-[#211e27] flex items-center justify-center border border-[#37333d]">
          <Shield className="w-[18px] h-[18px] text-[#d0bcff]" strokeWidth={1.5} />
        </button>
      </header>

      {/* Scrollable content */}
      <main className="flex-1 overflow-y-auto min-h-0 px-4 pb-24">
        <div className="flex flex-col gap-4">

          {/* Group 1: Wallet management */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <SettingRow icon={Wallet} label="备份钱包" sub="防止丢失手机后资产无法找回" right={chevron} />
            <SettingRow icon={Users} label="常用联系人" sub="快速转账给信任的联系人" right={chevron} divider={false} />
          </div>

          {/* Group 2: Display preferences */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <SettingRow
              icon={Globe}
              label="显示语言"
              right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">简体中文 {chevron}</span>}
            />
            <SettingRow
              icon={DollarSign}
              label="现金偏好"
              right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">CNY (¥) {chevron}</span>}
            />
            <SettingRow
              icon={Moon}
              label="深色模式"
              right={<Toggle value={darkMode} onChange={() => setDarkMode(v => !v)} />}
              divider={false}
            />
          </div>

          {/* Group 3: Advanced */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <SettingRow
              icon={BadgeCheck}
              label="专业级别"
              right={<span className="flex items-center gap-1 text-[13px] text-[#cbc3d7]">普通 {chevron}</span>}
            />
            <SettingRow
              icon={ScanFace}
              label="开启 AI 检测"
              right={<Toggle value={aiDetection} onChange={() => setAiDetection(v => !v)} />}
            />
            <SettingRow
              icon={Trash2}
              label="清除浏览器缓存"
              right={<span className="text-[13px] font-medium text-[#a078ff]">立即清除</span>}
            />
            <SettingRow
              icon={LayoutGrid}
              label="活动页配置"
              right={
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-[#958ea0]">正式</span>
                  <Toggle value={activityConfig} onChange={() => setActivityConfig(v => !v)} />
                </div>
              }
            />
            <SettingRow
              icon={Code2}
              label="关闭开发模式"
              right={chevron}
              divider={false}
            />
          </div>

          {/* Group 4: Legal */}
          <div className="bg-[#1e1b24] rounded-[16px] overflow-hidden border border-[#2c2832]">
            <SettingRow icon={FileText} label="服务协议" right={extLink} />
            <SettingRow icon={Lock} label="隐私协议" right={extLink} />
            <SettingRow icon={Info} label="关于 Omniporta" sub="版本 v2.0.0" right={extLink} divider={false} />
          </div>

          {/* Group 5: Danger */}
          <div className="bg-[rgba(239,68,68,0.06)] rounded-[16px] overflow-hidden border border-[rgba(239,68,68,0.15)]">
            <button onClick={() => router.push("/")} className="w-full flex items-center gap-3 px-4 py-4">
              <div className="w-9 h-9 rounded-[10px] bg-[rgba(239,68,68,0.12)] flex items-center justify-center shrink-0">
                <LogOut className="w-[18px] h-[18px] text-[#ef4444]" strokeWidth={1.8} />
              </div>
              <span className="text-[14px] font-medium text-[#ef4444]">退出钱包</span>
            </button>
          </div>

        </div>
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#15121b] border-t border-[#2c2832] px-2 pb-6 pt-2 shrink-0">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {[
            { icon: Wallet,          label: '钱包', href: '/home?from=import', active: false },
            { icon: BarChart3,       label: '行情', href: '/markets',          active: false },
            { icon: ArrowLeftRight,  label: '兑换', href: '/swap',             active: false },
            { icon: Gift,            label: '空投', href: '#',                 active: false },
            { icon: Settings,        label: '设置', href: '/settings',         active: true  },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-1 ${item.active ? 'text-[#a078ff]' : 'text-[#958ea0]'}`}
            >
              <item.icon className="w-6 h-6" strokeWidth={1.5} />
              <span className="text-[11px]">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
