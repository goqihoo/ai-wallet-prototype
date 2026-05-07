"use client"

import { useState, useCallback } from "react"
import { X, Check } from "lucide-react"
import Image from "next/image"
import { useWallet, ChainType } from "@/lib/wallet-context"
import { NETWORKS } from "@/lib/networks"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme, NETWORK_THEME_MAP, THEMES } from "@/lib/theme-context"


interface NetworkSheetProps {
  open: boolean
  onClose: () => void
}

export function NetworkSheet({ open, onClose }: NetworkSheetProps) {
  const { t } = useTranslation()
  const { currentChain, setCurrentChain, userType } = useWallet()
  const { setTheme, currentDef, syncThemeWithNetwork } = useAppTheme()
  const [selectedNetwork, setSelectedNetwork] = useState<ChainType>(currentChain)
  const [isAnimating, setIsAnimating] = useState(false)

  const triggerNetworkSwitchAnimation = useCallback(() => {
    const el = document.body
    el.classList.add('network-switch-flip-out')

    setTimeout(() => {
      el.classList.remove('network-switch-flip-out')
      el.classList.add('network-switch-flip-in')
    }, 400)

    setTimeout(() => {
      el.classList.remove('network-switch-flip-in')
    }, 850)
  }, [])

  const handleConfirm = () => {
    if (selectedNetwork !== currentChain) {
      setIsAnimating(true)
      onClose()
      
      // Trigger animation after sheet starts closing
      setTimeout(() => {
        triggerNetworkSwitchAnimation()
        
        // Wait for flip-out animation to complete (~400ms), then switch network and theme
        setTimeout(() => {
          setCurrentChain(selectedNetwork)
          
          // Switch theme based on network and current dark/light mode
          if (userType === 'professional') {
            // Professional users can keep custom themes, but we still update on network switch
            const themeMapping = NETWORK_THEME_MAP[selectedNetwork]
            if (themeMapping) {
              const targetTheme = currentDef.mode === 'dark' ? themeMapping.dark : themeMapping.light
              setTheme(targetTheme)
            }
          } else {
            // Non-professional users always sync theme with network (no save to localStorage)
            syncThemeWithNetwork(selectedNetwork)
          }
          
          setIsAnimating(false)
        }, 400)
      }, 150)
    } else {
      onClose()
    }
  }

  return (
    <div className={`fixed inset-0 z-50 flex flex-col justify-end items-center transition-opacity duration-200 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground">{t("network.selectNetwork")}</h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-on-surface-variant" />
          </button>
        </div>

        {/* Network list */}
        <div className="px-4 py-4 space-y-2">
          {NETWORKS.map((network) => (
            <button
              key={network.id}
              onClick={() => setSelectedNetwork(network.id as ChainType)}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all ${
                selectedNetwork === network.id
                  ? "bg-surface-container-highest"
                  : "bg-surface-container-high hover:bg-surface-container-highest"
              }`}
            >
              {/* Icon — circular, no background wrapper */}
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                <Image src={network.logo} alt={network.name} width={40} height={40} className="w-full h-full object-cover" />
              </div>

              {/* Name */}
              <span className="flex-1 text-left text-sm font-medium text-foreground">
                {network.name}
              </span>

              {/* Selection indicator */}
              {selectedNetwork === network.id ? (
                <div className="w-5 h-5 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-outline-variant/50 shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="px-4 pb-8 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container hover:opacity-90 active:opacity-80 transition-opacity"
          >
            {t("network.switchTo")}
          </button>
        </div>
      </div>
    </div>
  )
}
