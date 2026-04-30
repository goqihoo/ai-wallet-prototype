"use client"

import { useState } from "react"
import { X, Check } from "lucide-react"
import Image from "next/image"
import { useWallet, ChainType } from "@/lib/wallet-context"
import { NETWORKS } from "@/lib/networks"

interface NetworkSheetProps {
  open: boolean
  onClose: () => void
}

export function NetworkSheet({ open, onClose }: NetworkSheetProps) {
  const { currentChain, setCurrentChain } = useWallet()
  const [selectedNetwork, setSelectedNetwork] = useState<ChainType>(currentChain)

  const handleConfirm = () => {
    setCurrentChain(selectedNetwork)
    onClose()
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
      <div className="relative bg-[#15121b] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2c2832]">
          <div className="w-8" />
          <h2 className="text-[17px] font-semibold text-[#e7e0ed]">选择网络</h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#2c2832] transition-colors">
            <X className="w-5 h-5 text-[#958ea0]" />
          </button>
        </div>

        {/* Network list */}
        <div className="px-4 py-4 space-y-2">
          {NETWORKS.map((network) => (
            <button
              key={network.id}
              onClick={() => setSelectedNetwork(network.id as ChainType)}
              className={`w-full flex items-center gap-3 p-4 rounded-[16px] transition-all ${
                selectedNetwork === network.id
                  ? "bg-[#a078ff]/10 border-2 border-[#a078ff]"
                  : "bg-[#211e27] border border-[#2c2832]"
              }`}
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#211e27] shrink-0">
                <Image src={network.logo} alt={network.name} width={40} height={40} className="w-full h-full object-cover" />
              </div>

              {/* Name */}
              <span className="flex-1 text-left text-[15px] font-medium text-[#e7e0ed]">
                {network.name}
              </span>

              {/* Selection indicator */}
              {selectedNetwork === network.id ? (
                <div className="w-6 h-6 rounded-full bg-[#a078ff] flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full border-2 border-[#494454]" />
              )}
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="px-4 pb-8 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
            style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
          >
            切换到此网络
          </button>
        </div>
      </div>
    </div>
  )
}
