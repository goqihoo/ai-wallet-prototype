"use client"

import { ChevronRight, Download, Plus, Grid2x2 } from "lucide-react"
import { Logo } from "@/components/logo"

interface OnboardingOption {
  icon: React.ReactNode
  title: string
  description: string
  href: string
}

function OnboardingCard({ option }: { option: OnboardingOption }) {
  return (
    <button
      className="w-full flex items-center gap-4 p-4 bg-card hover:bg-secondary/80 border border-border rounded-2xl transition-all duration-200 active:scale-[0.98] group"
    >
      <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary">
        {option.icon}
      </div>
      <div className="flex-1 text-left">
        <h3 className="text-base font-medium text-foreground">{option.title}</h3>
        <p className="text-sm text-muted-foreground mt-0.5">{option.description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
    </button>
  )
}

export default function OnboardingPage() {
  const options: OnboardingOption[] = [
    {
      icon: <Grid2x2 className="w-6 h-6" />,
      title: "从交易所开始",
      description: "从币安/OKX 等交易所转币过来",
      href: "/onboarding/exchange",
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: "导入已有钱包",
      description: "输入你其他钱包的助记词/私钥",
      href: "/onboarding/import",
    },
    {
      icon: <Plus className="w-6 h-6" />,
      title: "创建新钱包",
      description: "先创建钱包，稍后转币",
      href: "/onboarding/create",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-center gap-3 pt-14 pb-8">
        <Logo className="w-10 h-10" />
        <span className="text-xl font-semibold text-foreground tracking-tight">
          Omniporta
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center px-6 pb-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-2xl font-bold text-foreground mb-3 text-balance">
            让你的币真正属于你
          </h1>
          <p className="text-muted-foreground text-base">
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
      <footer className="px-6 pb-8 pt-4">
        <p className="text-center text-xs text-muted-foreground">
          使用即表示同意
          <button className="text-primary hover:underline mx-1">《服务条款》</button>
          和
          <button className="text-primary hover:underline mx-1">《隐私政策》</button>
        </p>
      </footer>
    </div>
  )
}
