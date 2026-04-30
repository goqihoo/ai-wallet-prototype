"use client"

import { useState } from "react"
import { X, Copy, Share2, Eye, Maximize2, Info } from "lucide-react"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

interface ReceiveSheetProps {
  open: boolean
  onClose: () => void
}

export function ReceiveSheet({ open, onClose }: ReceiveSheetProps) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const { isBackedUp, onboardingMethod } = useWallet()
  
  // Only require backup for newly created wallets, not imported ones
  const needsBackup = onboardingMethod === "new" && !isBackedUp
  const address = "0x742d...12B44e"
  const fullAddress = "0x742dF6e5e8A2B5B3C1D4E9F0A1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D612B44e"

  const handleCopy = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!open) return null

  // If needs backup, show backup flow first
  if (needsBackup) {
    return (
      <>
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Backup prompt sheet */}
          <div className="relative bg-[#1a1721] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
            </div>

            {/* Content */}
            <div className="px-5 py-8 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[#f97316]/10 flex items-center justify-center mb-4">
                <Info className="w-8 h-8 text-[#f97316]" />
              </div>
              <h2 className="text-[20px] font-semibold text-[#e7e0ed] mb-2 text-center">请先备份钱包</h2>
              <p className="text-[14px] text-[#958ea0] text-center mb-6 leading-relaxed">
                为了保护你的资产安全，请先备份助记词。<br />备份后即可查看收款地址。
              </p>
              <button
                onClick={() => setShowBackupFlow(true)}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080] mb-3"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
              >
                立即备份
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 rounded-[8px] text-[16px] font-medium bg-[#211e27] border border-[#2c2832] text-[#958ea0]"
              >
                稍后再说
              </button>
            </div>
          </div>
        </div>
        <BackupFlow 
          open={showBackupFlow} 
          onClose={() => setShowBackupFlow(false)}
          onComplete={() => setShowBackupFlow(false)}
        />
      </>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative bg-[#1a1721] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4">
          <h2
            className="text-[18px] font-semibold text-[#e7e0ed]"
            style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
          >
            接收代币
          </h2>
          <div className="flex items-center gap-3">
            <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#2c2832] transition-colors">
              <Maximize2 className="w-5 h-5 text-[#cbc3d7]" strokeWidth={1.5} />
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#2c2832] transition-colors"
            >
              <X className="w-5 h-5 text-[#cbc3d7]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* QR Card */}
        <div className="mx-5 mb-4 bg-[#211e27] border border-[#2c2832] rounded-[20px] p-5 flex flex-col items-center gap-4">
          {/* Network label */}
          <p className="text-[13px] text-[#958ea0]">Base 链地址</p>

          {/* QR Code */}
          <div className="relative p-2 bg-white rounded-[16px]">
            <svg
              width="180"
              height="180"
              viewBox="0 0 180 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* QR pattern - simplified realistic QR */}
              <rect width="180" height="180" fill="white" />
              {/* Top-left finder */}
              <rect x="10" y="10" width="50" height="50" rx="4" fill="#1a1721" />
              <rect x="18" y="18" width="34" height="34" rx="2" fill="white" />
              <rect x="24" y="24" width="22" height="22" rx="1" fill="#1a1721" />
              {/* Top-right finder */}
              <rect x="120" y="10" width="50" height="50" rx="4" fill="#1a1721" />
              <rect x="128" y="18" width="34" height="34" rx="2" fill="white" />
              <rect x="134" y="24" width="22" height="22" rx="1" fill="#1a1721" />
              {/* Bottom-left finder */}
              <rect x="10" y="120" width="50" height="50" rx="4" fill="#1a1721" />
              <rect x="18" y="128" width="34" height="34" rx="2" fill="white" />
              <rect x="24" y="134" width="22" height="22" rx="1" fill="#1a1721" />
              {/* Data modules (simplified pattern) */}
              {[70,78,86,94,102,110].map((x) =>
                [10,18,26,34,42,50,58].map((y) =>
                  Math.random() > 0.5 ? <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" fill="#1a1721" /> : null
                )
              )}
              {[10,18,26,34,42,50,58,66,74,82,90,98,106,114,122,130,138,146,154,162].map((x) =>
                [70,78,86,94,102,110,118,126,134,142,150,158,166].map((y) => {
                  const hash = (x * 13 + y * 7) % 10
                  return hash > 4 ? <rect key={`d-${x}-${y}`} x={x} y={y} width="6" height="6" fill="#1a1721" /> : null
                })
              )}
              {/* Timing patterns */}
              {[68,76,84,92,100,108,116].map((x, i) =>
                i % 2 === 0 ? <rect key={`t-${x}`} x={x} y="62" width="6" height="6" fill="#1a1721" /> : null
              )}
              {[68,76,84,92,100,108,116].map((y, i) =>
                i % 2 === 0 ? <rect key={`tv-${y}`} x="62" y={y} width="6" height="6" fill="#1a1721" /> : null
              )}
            </svg>

            {/* Center logo overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-[#a078ff] flex items-center justify-center shadow-lg border-2 border-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2.5" />
                  <path d="M8 12h8M12 8v8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="flex items-center gap-2">
            <span className="text-[17px] font-semibold text-[#e7e0ed] tracking-wide">
              {address}
            </span>
            <button
              onClick={handleCopy}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#2c2832] transition-colors"
            >
              <Copy className="w-4 h-4 text-[#a078ff]" strokeWidth={1.5} />
            </button>
          </div>
          {copied && (
            <p className="text-[12px] text-[#a078ff] -mt-2">已复制</p>
          )}
        </div>

        {/* Network warning */}
        <div className="mx-5 mb-5 flex items-center gap-3 px-4 py-3 rounded-[12px] bg-[#f5a83620] border border-[#f5a836]/20">
          <Info className="w-4 h-4 text-[#f5a836] shrink-0" strokeWidth={1.5} />
          <p className="text-[13px] text-[#f5a836]">此地址只支持 Base 网络</p>
        </div>

        {/* Action buttons */}
        <div className="mx-5 mb-8 grid grid-cols-3 gap-3">
          {[
            { icon: Copy,    labelKey: "receive.copyAddress",   onClick: handleCopy },
            { icon: Share2,  labelKey: "receive.shareQR", onClick: () => {} },
            { icon: Eye,     labelKey: "receive.viewFull",   onClick: () => {} },
          ].map((action) => (
            <button
              key={action.labelKey}
              onClick={action.onClick}
              className="flex flex-col items-center gap-2 py-3.5 rounded-[16px] bg-[#211e27] border border-[#2c2832] hover:bg-[#2c2832] active:scale-95 transition-all"
            >
              <action.icon className="w-5 h-5 text-[#a078ff]" strokeWidth={1.5} />
              <span className="text-[12px] text-[#cbc3d7] font-medium">{t(action.labelKey)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
