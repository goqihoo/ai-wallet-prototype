"use client"

import { useState } from "react"
import { Wallet, Copy, Check } from "lucide-react"
import Image from "next/image"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { AccountSheet } from "@/components/account-sheet"
import { NetworkSheet } from "@/components/network-sheet"
import { NETWORKS, getNetworkById } from "@/lib/networks"

export function WalletHeader() {
  const { userType, currentChain, currentAccount, onboardingMethod, isBackedUp } = useWallet()
  const { t } = useTranslation()
  const [showAccountSheet, setShowAccountSheet] = useState(false)
  const [showNetworkSheet, setShowNetworkSheet] = useState(false)

  const onboardingLabelMap: Record<string, string> = {
    exchange: t("account.exchangeAccount"),
    new: t("account.newAccount"),
    import: t("account.importAccount"),
  }

  const displayAccountName = onboardingMethod ? onboardingLabelMap[onboardingMethod] : currentAccount.name
  const [copied, setCopied] = useState(false)
  const canSwitch = userType === "normal" || userType === "professional"
  const chain = getNetworkById(currentChain) || getNetworkById("base")!

  function handleCopy(e: React.MouseEvent) {
    e.stopPropagation()
    navigator.clipboard.writeText(currentAccount.address || currentAccount.shortAddress).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-14 pb-4">
        {/* Account section */}
        <div
          onClick={() => canSwitch && setShowAccountSheet(true)}
          className={`flex items-center gap-3 ${canSwitch ? "cursor-pointer active:opacity-70" : "cursor-default"}`}
          role="button"
          tabIndex={canSwitch ? 0 : -1}
          onKeyDown={(e) => canSwitch && (e.key === "Enter" || e.key === " ") && setShowAccountSheet(true)}
        >
          <div className="w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center">
            <Wallet className="w-5 h-5 text-primary-container" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-base font-semibold text-foreground">{displayAccountName}</p>
              {isBackedUp && (
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-color-positive-bg/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-color-positive flex-shrink-0"></span>
                  <span className="text-xs font-medium text-color-positive">Safe</span>
                </div>
              )}
            </div>
            {isBackedUp && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-on-surface-variant">{currentAccount.shortAddress}</span>
                <button
                  onClick={handleCopy}
                  className="p-0.5 rounded active:opacity-60 transition-opacity hover:opacity-80"
                  type="button"
                  aria-label={copied ? t("common.copied") : t("common.copy")}
                >
                  {copied
                    ? <Check className="w-3.5 h-3.5 text-safe" strokeWidth={2.5} />
                    : <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                  }
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Network button */}
        <button
          onClick={() => canSwitch && setShowNetworkSheet(true)}
          disabled={!canSwitch}
          className={`w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center transition-opacity ${canSwitch ? "active:opacity-70" : "cursor-default opacity-80"}`}
          title={chain.name}
        >
          <Image src={chain.logo} alt={chain.name} width={20} height={20} className="w-5 h-5 rounded-full object-cover" />
        </button>
      </header>

      <AccountSheet open={showAccountSheet} onClose={() => setShowAccountSheet(false)} />
      <NetworkSheet open={showNetworkSheet} onClose={() => setShowNetworkSheet(false)} />
    </>
  )
}
