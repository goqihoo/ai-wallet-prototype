"use client"

import { ChevronDown, ArrowUpDown, ShieldCheck, HelpCircle } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"

// Token icons as simple colored circles with letters
function TokenIcon({ token, className = "" }: { token: string; className?: string }) {
  const colors: Record<string, string> = {
    USDT: "bg-[#26A17B]",
    ETH: "bg-[#627EEA]",
    BTC: "bg-[#F7931A]",
    USDC: "bg-[#2775CA]",
  }
  return (
    <div className={`flex items-center justify-center rounded-full text-white text-[10px] font-bold ${colors[token] || "bg-[#958ea0]"} ${className}`}>
      {token.charAt(0)}
    </div>
  )
}



export default function SwapPage() {
  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      <WalletHeader />

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 min-h-0 overflow-y-auto pb-28">
        {/* Swap Cards Container */}
        <div className="relative mt-4">
          {/* Pay Card */}
          <div className="bg-[#211e27] rounded-[16px] border border-[#494454] p-4 mb-2">
            <p className="text-[14px] text-[#958ea0] mb-2">支付</p>
            <div className="flex items-center justify-between mb-3">
              <input
                type="text"
                defaultValue="1208.43"
                className="bg-transparent text-[36px] font-semibold text-[#e7e0ed] w-[60%] outline-none"
                style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
              />
              <button className="flex items-center gap-2 px-3 py-2 bg-[#15121b] rounded-full border border-[#494454]">
                <TokenIcon token="USDT" className="w-5 h-5" />
                <span className="text-[15px] font-medium text-[#e7e0ed]">USDT</span>
                <ChevronDown className="w-4 h-4 text-[#958ea0]" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-[#958ea0]">≈ 0.45 ETH</p>
              <p className="text-[14px] text-[#958ea0]">可用: 2000 USDT</p>
            </div>
          </div>

          {/* Swap Direction Button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%-12px)] z-10">
            <button className="flex items-center justify-center w-10 h-10 rounded-full bg-[#15121b] border-4 border-[#15121b]">
              <ArrowUpDown className="w-5 h-5 text-[#a078ff]" />
            </button>
          </div>

          {/* Receive Card */}
          <div className="bg-[#211e27] rounded-[16px] border border-[#494454] p-4">
            <p className="text-[14px] text-[#958ea0] mb-2">接收</p>
            <div className="flex items-center justify-between mb-3">
              <input
                type="text"
                defaultValue="0.45"
                className="bg-transparent text-[36px] font-semibold text-[#e7e0ed] w-[60%] outline-none"
                style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
                readOnly
              />
              <button className="flex items-center gap-2 px-3 py-2 bg-[#15121b] rounded-full border border-[#494454]">
                <TokenIcon token="ETH" className="w-5 h-5" />
                <span className="text-[15px] font-medium text-[#e7e0ed]">ETH</span>
                <ChevronDown className="w-4 h-4 text-[#958ea0]" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-[#a078ff]">≈ 1,208.43 USDT</p>
              <p className="text-[14px] text-[#958ea0]">可用: 2.1 ETH</p>
            </div>
          </div>
        </div>

        {/* Fee Estimate */}
        <div className="flex items-center justify-between mt-6 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] text-[#958ea0]">预估手续费</span>
            <HelpCircle className="w-4 h-4 text-[#958ea0]" />
          </div>
          <span className="text-[14px] text-[#e7e0ed]">0.0005 USDT</span>
        </div>

        {/* Swap Button */}
        <button
          className="mt-8 flex items-center justify-center w-full h-14 rounded-[8px] bg-[#a078ff] hover:bg-[#b090ff] text-[#340080] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
        >
          兑换
        </button>

        {/* Security Footer */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <ShieldCheck className="w-5 h-5 text-[#958ea0]" />
          <span className="text-[13px] text-[#958ea0]">交易由 Omniporta 协议安全保护</span>
        </div>
      </main>

      {/* Bottom Tab Bar */}
      <BottomNav active="swap" />
    </div>
  )
}
