"use client"

import Link from "next/link"
import { Wallet, BarChart3, ArrowLeftRight, Gift, Settings } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"

type NavTab = "wallet" | "markets" | "swap" | "airdrop" | "settings"

export function BottomNav({ active }: { active: NavTab }) {
  const { onboardingMethod } = useWallet()
  const walletHref = `/home?from=${onboardingMethod ?? "import"}`

  const tabs = [
    { id: "wallet"   as NavTab, icon: Wallet,         label: "钱包", href: walletHref     },
    { id: "markets"  as NavTab, icon: BarChart3,      label: "行情", href: "/markets"     },
    { id: "swap"     as NavTab, icon: ArrowLeftRight, label: "兑换", href: "/swap"        },
    { id: "airdrop"  as NavTab, icon: Gift,           label: "空投", href: "/airdrop"     },
    { id: "settings" as NavTab, icon: Settings,       label: "设置", href: "/settings"    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#15121b] border-t border-[#2c2832] px-2 pb-6 pt-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map(({ id, icon: Icon, label, href }) => {
          const isActive = id === active
          return (
            <Link
              key={id}
              href={href}
              className="flex flex-col items-center gap-1 py-1 px-3"
            >
              <Icon
                className={`w-6 h-6 ${isActive ? "text-[#a078ff]" : "text-[#6b6478]"}`}
                strokeWidth={isActive ? 2 : 1.5}
              />
              <span className={`text-[11px] ${isActive ? "text-[#a078ff]" : "text-[#6b6478]"}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
