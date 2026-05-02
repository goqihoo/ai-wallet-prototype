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

  const renderTab = ({ id, icon: Icon, href }: typeof leftTabs[0]) => {
    const isActive = id === active
    return (
      <Link
        key={id}
        href={href}
        className="flex flex-col items-center justify-center py-2 w-14 transition-all active:scale-90"
      >
        <Icon
          className={`w-6 h-6 transition-colors ${isActive ? "text-primary-strong" : "text-outline/50"}`}
          strokeWidth={isActive ? 2.2 : 1.5}
        />
      </Link>
    )
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-background/80 backdrop-blur-md border-t border-outline-variant/30 px-4 pb-6 pt-1">
      <div className="flex items-center justify-around">
        {/* Left tabs */}
        {leftTabs.map(renderTab)}

        {/* Airdrop — center raised rounded-square FAB with pulse ring */}
        <div className="relative flex flex-col items-center" style={{ marginTop: "-16px" }}>
          {/* Expanding pulse rings */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-12 rounded-[14px] bg-primary-container/40 animate-ping pointer-events-none" style={{ animationDuration: "2.5s" }} />
          <Link
            href="/airdrop"
            className="relative active:scale-90 transition-transform"
          >
            <div className="w-12 h-12 rounded-[14px] bg-primary-container flex items-center justify-center shadow-[0_6px_20px_-3px_rgba(0,0,0,0.35)]">
              <Gift className="w-6 h-6" style={{ color: "var(--on-primary-container)" }} strokeWidth={1.8} />
            </div>
            {/* Notification badge */}
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-color-negative opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-color-negative" />
            </span>
          </Link>
        </div>

        {/* Right tabs */}
        {rightTabs.map(renderTab)}
      </div>
    </nav>
  )
}
