"use client"

import { ChevronRight, Download, Plus, Grid2x2 } from "lucide-react"
import { Logo } from "@/components/logo"
import Link from "next/link"
import { ImportDrawer } from "@/components/import-drawer"

interface OnboardingOption {
  icon: React.ReactNode
  title: string
  description: string
  href?: string
  isDrawer?: boolean
}

function OnboardingCard({ option }: { option: OnboardingOption }) {
  const content = (
    <>
      {/* Icon container with primary subtle background */}
      <div className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[rgba(208,188,255,0.08)] text-[#d0bcff]">
        {option.icon}
      </div>
      <div className="flex-1 text-left">
        <h3 className="text-[16px] font-medium text-[#e7e0ed] leading-6">{option.title}</h3>
        <p className="text-[14px] text-[#cbc3d7] mt-0.5 leading-5">{option.description}</p>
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
  const options: OnboardingOption[] = [
    {
      icon: <Grid2x2 className="w-6 h-6" strokeWidth={1.5} />,
      title: "从交易所开始",
      description: "从币安/OKX 等交易所转币过来",
      href: "/create/biometric?from=exchange",
    },
    {
      icon: <Download className="w-6 h-6" strokeWidth={1.5} />,
      title: "导入已有钱包",
      description: "输入你其他钱包的助记词/私钥",
      isDrawer: true,
    },
    {
      icon: <Plus className="w-6 h-6" strokeWidth={1.5} />,
      title: "创建新钱包",
      description: "先创建钱包，稍后转币",
      href: "/create/biometric",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-[#15121b]">
      {/* Header */}
      <header className="flex items-center justify-center gap-3 pt-14 pb-8">
        <Logo className="w-10 h-10" />
        <span className="text-[20px] font-semibold text-[#e7e0ed] tracking-tight" style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}>
          Omniporta
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center px-5 pb-8">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <h1 
            className="text-[32px] font-semibold text-[#e7e0ed] mb-3 leading-10 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            让你的币真正属于你
          </h1>
          <p className="text-[16px] text-[#cbc3d7] leading-6">
            选一个适合你的方式，AI 陪你开始
          </p>
        </div>

        {/* Options */}
        <div className="flex flex-col gap-3 max-w-sm mx-auto w-full">
          {options.map((option, index) => (
            <OnboardingCard key={index} option={option} />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-5 pb-10 pt-4">
        <p className="text-center text-[12px] text-[#958ea0] leading-4">
          使用即表示同意
          <button className="text-[#d0bcff] hover:underline mx-1">《服务条款》</button>
          和
          <button className="text-[#d0bcff] hover:underline mx-1">《隐私政策》</button>
        </p>
      </footer>
    </div>
  )
}
