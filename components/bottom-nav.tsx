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

  const leftTabs = [
    { id: "wallet"   as NavTab, icon: Wallet,         labelKey: "nav.home",     href: walletHref  },
    { id: "markets"  as NavTab, icon: BarChart3,      labelKey: "nav.markets",  href: "/markets"  },
  ]
  const rightTabs = [
    { id: "swap"     as NavTab, icon: ArrowLeftRight, labelKey: "nav.swap",     href: "/swap"     },
    { id: "settings" as NavTab, icon: Settings,       labelKey: "nav.settings", href: "/settings" },
  ]

  const renderTab = ({ id, icon: Icon, labelKey, href }: typeof leftTabs[0]) => {
    const isActive = id === active
    return (
      <Link
        key={id}
        href={href}
        className="flex flex-col items-center gap-1 py-2 px-3 transition-all relative"
      >
        {isActive && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-14 rounded-2xl bg-primary-weak pointer-events-none" />
        )}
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
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-background/70 backdrop-blur-md border-t border-outline-variant/50 px-2 pb-6 pt-2">
      <div className="flex items-center justify-around">
        {/* Left tabs */}
        {leftTabs.map(renderTab)}

        {/* Airdrop — center FAB */}
        <div className="relative flex flex-col items-center -mt-7">
          {/* Outer pulse ring */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-primary-container/30 animate-ping pointer-events-none" style={{ animationDuration: "2s" }} />
          <Link
            href="/airdrop"
            className="relative flex flex-col items-center gap-1 active:scale-95 transition-transform"
          >
            {/* FAB button */}
            <div className="w-14 h-14 rounded-full bg-primary-container flex items-center justify-center shadow-lg">
              <Gift className="w-6 h-6 text-on-primary-container" strokeWidth={2} />
              {/* Red dot */}
              <span className="absolute top-0.5 right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-color-negative opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-color-negative border border-background" />
              </span>
            </div>
            <span className="text-[10px] font-semibold text-primary-container mt-0.5">
              {t("nav.airdrop")}
            </span>
          </Link>
        </div>

        {/* Right tabs */}
        {rightTabs.map(renderTab)}
      </div>
    </nav>
  )
}
