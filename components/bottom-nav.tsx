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
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-background/70 backdrop-blur-md border-t border-outline-variant/50 px-2 pb-6 pt-2">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, icon: Icon, labelKey, href }) => {
          const isActive = id === active
          return (
            <Link
              key={id}
              href={href}
              className="flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-all relative"
            >
              {/* Glow effect for active state */}
              {isActive && (
                <div className="absolute inset-0 -m-4 rounded-full bg-primary-weak opacity-30 blur-lg pointer-events-none" />
              )}
              {/* Active background */}
              <div className={`absolute inset-0 rounded-lg transition-all ${isActive ? "bg-primary-weak" : "hover:bg-surface-container/40"}`} />
              
              {/* Content */}
              <div className="relative z-10 flex flex-col items-center gap-1">
                <Icon
                  className={`w-6 h-6 transition-colors ${isActive ? "text-primary-strong" : "text-outline"}`}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <span className={`text-[10px] font-medium transition-colors ${isActive ? "text-primary-strong" : "text-outline"}`}>
                  {t(labelKey)}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
