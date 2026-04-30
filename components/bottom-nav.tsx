"use client"

import Link from "next/link"
import { Wallet, BarChart3, ArrowLeftRight, Gift, Settings } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

type NavTab = "wallet" | "markets" | "swap" | "airdrop" | "settings"

export function BottomNav({ active }: { active: NavTab }) {
  const { onboardingMethod } = useWallet()
  const { t } = useTranslation()
  const walletHref = `/home?from=${onboardingMethod ?? "import"}`

  const tabs = [
    { id: "wallet"   as NavTab, icon: Wallet,         labelKey: "nav.home",     href: walletHref     },
    { id: "markets"  as NavTab, icon: BarChart3,      labelKey: "nav.markets",  href: "/markets"     },
    { id: "swap"     as NavTab, icon: ArrowLeftRight, labelKey: "nav.swap",     href: "/swap"        },
    { id: "airdrop"  as NavTab, icon: Gift,           labelKey: "nav.airdrop",  href: "/airdrop"     },
    { id: "settings" as NavTab, icon: Settings,       labelKey: "nav.settings", href: "/settings"    },
  ]

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-background/95 backdrop-blur-xl border-t border-outline-variant px-2 pb-6 pt-2">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, icon: Icon, labelKey, href }) => {
          const isActive = id === active
          return (
            <Link
              key={id}
              href={href}
              className={`flex flex-col items-center gap-1 py-1 px-3 transition-colors ${isActive ? "" : "hover:opacity-80"}`}
            >
              <Icon
                className={`w-6 h-6 transition-colors ${isActive ? "text-primary-container" : "text-outline"}`}
                strokeWidth={isActive ? 2 : 1.5}
              />
              <span className={`text-[11px] transition-colors ${isActive ? "text-primary-container font-medium" : "text-outline"}`}>
                {t(labelKey)}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
