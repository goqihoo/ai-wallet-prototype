"use client"

import { useState, useCallback } from "react"
import { X, Check } from "lucide-react"
import Image from "next/image"
import { useWallet, ChainType } from "@/lib/wallet-context"
import { NETWORKS } from "@/lib/networks"
import { useTranslation } from "@/lib/language-context"

interface NetworkSheetProps {
  open: boolean
  onClose: () => void
}

export function NetworkSheet({ open, onClose }: NetworkSheetProps) {
  const { t } = useTranslation()
  const { currentChain, setCurrentChain } = useWallet()
  const [selectedNetwork, setSelectedNetwork] = useState<ChainType>(currentChain)
  const [isAnimating, setIsAnimating] = useState(false)

  const triggerNetworkSwitchAnimation = useCallback(() => {
    // Create overlay element
    const overlay = document.createElement('div')
    overlay.className = 'network-switch-overlay'
    const ripple = document.createElement('div')
    ripple.className = 'network-switch-ripple'
    overlay.appendChild(ripple)
    document.body.appendChild(overlay)

    // Get main content and apply fade out
    const mainContent = document.querySelector('body > div:first-child') as HTMLElement
    if (mainContent) {
      mainContent.classList.add('network-switch-fade-out')
    }

    // After fade out, apply fade in
    setTimeout(() => {
      if (mainContent) {
        mainContent.classList.remove('network-switch-fade-out')
        mainContent.classList.add('network-switch-fade-in')
      }
    }, 300)

    // Clean up
    setTimeout(() => {
      overlay.remove()
      if (mainContent) {
        mainContent.classList.remove('network-switch-fade-in')
      }
    }, 700)
  }, [])

  const handleConfirm = () => {
    if (selectedNetwork !== currentChain) {
      setIsAnimating(true)
      onClose()
      
      // Trigger animation after sheet starts closing
      setTimeout(() => {
        triggerNetworkSwitchAnimation()
        setCurrentChain(selectedNetwork)
        setIsAnimating(false)
      }, 150)
    } else {
      onClose()
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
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
                  ? "bg-primary-container/10 border-2 border-primary-container"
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
                <div className="w-5 h-5 rounded-full bg-primary-container glow-primary flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-outline-variant shrink-0" />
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
