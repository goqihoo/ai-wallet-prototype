'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Copy, Settings, Wallet, BarChart3, ArrowLeftRight, Gift, LogOut, Shield, Users, Globe, DollarSign, Moon, Star, Zap, Trash2, Dices, Power, FileText, Lock, Info, LogOutIcon } from 'lucide-react'

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true)
  const [aiDetection, setAiDetection] = useState(true)
  const [activityRewards, setActivityRewards] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText('0xA78c...B897')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-6 shrink-0 border-b border-[#2c2832]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[8px] bg-[#a078ff] flex items-center justify-center">
            <Wallet className="w-4 h-4 text-[#340080]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[14px] font-medium text-[#e7e0ed]" style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}>帐户1</span>
          </div>
        </div>
        <button className="w-10 h-10 rounded-full bg-[#211e27] flex items-center justify-center hover:bg-[#2c2832] transition-colors">
          <Shield className="w-5 h-5 text-[#d0bcff]" />
        </button>
      </header>

      {/* Settings Content */}
      <main className="flex-1 overflow-y-auto px-5 py-4 min-h-0">
        <div className="space-y-3">
          {/* 备份钱包 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Wallet className="w-5 h-5 text-[#a078ff]" />
              <div className="flex flex-col items-start">
                <span className="text-[14px] font-medium text-[#e7e0ed]">备份钱包</span>
                <span className="text-[12px] text-[#958ea0]">防止丢失手机造成资产无法恢回</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0]" />
          </button>

          {/* 常用联系人 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#a078ff]" />
              <div className="flex flex-col items-start">
                <span className="text-[14px] font-medium text-[#e7e0ed]">常用联系人</span>
                <span className="text-[12px] text-[#958ea0]">快速转账指信任的联系人</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0]" />
          </button>

          {/* 显示语言 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">显示语言</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[#cbc3d7]">简体中文</span>
              <ChevronRight className="w-5 h-5 text-[#958ea0]" />
            </div>
          </button>

          {/* 现金偏好 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">现金偏好</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[#cbc3d7]">CNY (¥)</span>
              <ChevronRight className="w-5 h-5 text-[#958ea0]" />
            </div>
          </button>

          {/* 深色模式 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">深色模式</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode ? 'bg-[#a078ff]' : 'bg-[#494454]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </button>

          {/* 专业级别 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">专业级别</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[#cbc3d7]">普通</span>
              <ChevronRight className="w-5 h-5 text-[#958ea0]" />
            </div>
          </button>

          {/* 开启 AI 检测 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">开启 AI 检测</span>
            </div>
            <button
              onClick={() => setAiDetection(!aiDetection)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                aiDetection ? 'bg-[#a078ff]' : 'bg-[#494454]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  aiDetection ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </button>

          {/* 清除浏览器缓存 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">清除浏览器缓存</span>
            </div>
            <button className="text-[12px] font-medium text-[#d0bcff] hover:text-[#e7e0ed] transition-colors">
              立即清除
            </button>
          </button>

          {/* 活动双倍奖 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Dices className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">活动双倍奖</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-[#958ea0]">正式</span>
              <button
                onClick={() => setActivityRewards(!activityRewards)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  activityRewards ? 'bg-[#a078ff]' : 'bg-[#494454]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    activityRewards ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </button>

          {/* 关闭开发模式 */}
          <button className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Power className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">关闭开发模式</span>
            </div>
          </button>

          {/* 服务协议 */}
          <a href="#" className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">服务协议</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0]" />
          </a>

          {/* 隐私协议 */}
          <a href="#" className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#e7e0ed]">隐私协议</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0]" />
          </a>

          {/* 关于 Omniporta */}
          <a href="#" className="w-full flex items-center justify-between p-4 bg-[#211e27] rounded-[16px] hover:bg-[#2c2832] transition-colors">
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-[#a078ff]" />
              <div className="flex flex-col items-start">
                <span className="text-[14px] font-medium text-[#e7e0ed]">关于 Omniporta</span>
                <span className="text-[12px] text-[#958ea0]">版本 v2.0.0</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0]" />
          </a>

          {/* 退出钱包 */}
          <button className="w-full flex items-center justify-center gap-2 p-4 bg-[#ff6b6b]/10 hover:bg-[#ff6b6b]/15 rounded-[16px] transition-colors mb-20">
            <LogOutIcon className="w-5 h-5 text-[#ff6b6b]" />
            <span className="text-[14px] font-medium text-[#ff6b6b]">退出钱包</span>
          </button>
        </div>
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#15121b] border-t border-[#2c2832] px-2 pb-6 pt-2 shrink-0">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {[
            { icon: Wallet, label: '钱包', href: '/home?from=import', active: false },
            { icon: BarChart3, label: '行情', href: '/markets', active: false },
            { icon: ArrowLeftRight, label: '兑换', href: '/swap', active: false },
            { icon: Gift, label: '空投', href: '#', active: false },
            { icon: Settings, label: '设置', href: '/settings', active: true },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-1 ${
                item.active ? 'text-[#a078ff]' : 'text-[#958ea0]'
              }`}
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
