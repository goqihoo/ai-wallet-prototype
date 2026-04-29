"use client"

import { useState } from "react"
import { Wallet, Copy } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { AccountSheet } from "@/components/account-sheet"
import { NetworkSheet } from "@/components/network-sheet"

export const chainConfig: Record<string, { icon: string; color: string; name: string }> = {
  base:     { icon: "B", color: "#0052FF", name: "Base" },
  ethereum: { icon: "E", color: "#627eea", name: "Ethereum" },
  arbitrum: { icon: "A", color: "#28A0F0", name: "Arbitrum" },
  optimism: { icon: "O", color: "#FF0420", name: "Optimism" },
  polygon:  { icon: "P", color: "#8247E5", name: "Polygon" },
}

interface WalletHeaderProps {
  showAddress?: boolean
}

export function WalletHeader({ showAddress = false }: WalletHeaderProps) {
  const { userType, currentChain, currentAccount, onboardingMethod } = useWallet()
  const [showAccountSheet, setShowAccountSheet] = useState(false)
  const [showNetworkSheet, setShowNetworkSheet] = useState(false)

  const onboardingLabelMap: Record<string, string> = {
    exchange: "交易所帐户",
    new: "新建帐户",
    import: "导入帐户",
  }

  const displayAccountName = onboardingMethod ? onboardingLabelMap[onboardingMethod] : currentAccount.name
  const canSwitch = userType === "normal" || userType === "professional"
  const chain = chainConfig[currentChain] || chainConfig.base

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-14 pb-4">
        {/* Account button */}
        <button
          onClick={() => canSwitch && setShowAccountSheet(true)}
          disabled={!canSwitch}
          className={`flex items-center gap-3 ${canSwitch ? "active:opacity-70" : "cursor-default"}`}
        >
          <div className="w-10 h-10 rounded-[12px] bg-[#2c2832] border border-[#494454] flex items-center justify-center">
            <Wallet className="w-5 h-5 text-[#a078ff]" />
          </div>
          <div className="text-left">
            <p className="text-[16px] font-semibold text-[#e7e0ed]">{displayAccountName}</p>
            {showAddress && (
              <div className="flex items-center gap-1">
                <span className="text-[13px] text-[#958ea0]">{currentAccount.shortAddress}</span>
                <Copy className="w-3.5 h-3.5 text-[#958ea0]" />
              </div>
            )}
          </div>
        </button>

        {/* Network button */}
        <button
          onClick={() => canSwitch && setShowNetworkSheet(true)}
          disabled={!canSwitch}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-[14px] font-bold transition-opacity ${canSwitch ? "active:opacity-70" : "cursor-default opacity-80"}`}
          style={{ backgroundColor: chain.color }}
          title={chain.name}
        >
          {chain.icon}
        </button>
      </header>

      <AccountSheet open={showAccountSheet} onClose={() => setShowAccountSheet(false)} />
      <NetworkSheet open={showNetworkSheet} onClose={() => setShowNetworkSheet(false)} />
    </>
  )
}
