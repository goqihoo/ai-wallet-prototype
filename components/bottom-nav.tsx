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
          const isAirdrop = id === "airdrop"
          return (
            <Link
              key={id}
              href={href}
              className="flex flex-col items-center gap-1 py-2 px-3 transition-all relative"
            >
              {/* Rounded rect active background */}
              {isActive && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-14 rounded-2xl bg-primary-weak pointer-events-none" />
              )}

              {/* Airdrop glow effect */}
              {isAirdrop && !isActive && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] w-8 h-8 rounded-full bg-primary-container/30 blur-md animate-pulse pointer-events-none" />
              )}

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="relative">
                  <Icon
                    className={`w-6 h-6 transition-colors ${isAirdrop && !isActive ? "text-primary-container" : isActive ? "text-primary-strong" : "text-outline"}`}
                    strokeWidth={isActive ? 2.5 : isAirdrop ? 2 : 1.5}
                  />
                  {/* Notification dot with pulse */}
                  {isAirdrop && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-color-negative opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-color-negative" />
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-medium transition-colors ${isAirdrop && !isActive ? "text-primary-container" : isActive ? "text-primary-strong" : "text-outline"}`}>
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
