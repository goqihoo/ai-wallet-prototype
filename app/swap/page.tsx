"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown, ArrowUpDown, ShieldCheck, HelpCircle, Check, CheckCircle2, Copy, ChevronUp } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"

const RECEIVE_TOKENS = [
  { symbol: "ETH",  name: "Ethereum",       color: "bg-[#627EEA]", rate: 0.000373 },
  { symbol: "BTC",  name: "Bitcoin",         color: "bg-[#F7931A]", rate: 0.0000156 },
  { symbol: "BNB",  name: "BNB",             color: "bg-[#F3BA2F]", rate: 0.00174 },
  { symbol: "SOL",  name: "Solana",          color: "bg-[#9945FF]", rate: 0.00624 },
  { symbol: "MATIC",name: "Polygon",         color: "bg-[#8247E5]", rate: 0.891  },
  { symbol: "AVAX", name: "Avalanche",       color: "bg-[#E84142]", rate: 0.0411  },
]

function TokenIcon({ symbol, color, size = "w-6 h-6" }: { symbol: string; color: string; size?: string }) {
  return (
    <div className={`${size} ${color} rounded-full flex items-center justify-center text-white font-bold`}
      style={{ fontSize: size === "w-5 h-5" ? 9 : 10 }}>
      {symbol.charAt(0)}
    </div>
  )
}

export default function SwapPage() {
  const { t } = useTranslation()
  const [payAmount, setPayAmount] = useState("1208.43")
  const [selectedToken, setSelectedToken] = useState(RECEIVE_TOKENS[0])
  const [showTokenPicker, setShowTokenPicker] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  const receiveAmount = payAmount
    ? (parseFloat(payAmount) * selectedToken.rate).toFixed(6).replace(/\.?0+$/, "")
    : "0"

  const txHash = "0x8f3c9a2b4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  const txTime = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-")

  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Close picker on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowTokenPicker(false)
      }
    }
    if (showTokenPicker) document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [showTokenPicker])

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      <WalletHeader />

      <main className="flex-1 flex flex-col px-5 min-h-0 overflow-y-auto pb-28">
        <div className="relative mt-4">

          {/* Pay Card — USDT fixed */}
          <div className="bg-[#211e27] rounded-[16px] border border-[#494454] p-4 mb-2">
            <p className="text-[14px] text-[#958ea0] mb-2">{t("swap.from")}</p>
            <div className="flex items-center justify-between mb-3">
              <input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="bg-transparent text-[36px] font-semibold text-[#e7e0ed] w-[60%] outline-none"
                placeholder="0"
              />
              {/* USDT — not selectable */}
              <div className="flex items-center gap-2 px-3 py-2 bg-[#15121b] rounded-full border border-[#494454]">
                <div className="w-5 h-5 bg-[#26A17B] rounded-full flex items-center justify-center text-white font-bold" style={{ fontSize: 9 }}>T</div>
                <span className="text-[15px] font-medium text-[#e7e0ed]">USDT</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-[#958ea0]">≈ {receiveAmount} {selectedToken.symbol}</p>
              <p className="text-[14px] text-[#958ea0]">{t("swap.balance")}: 2000 USDT</p>
            </div>
          </div>

          {/* Swap Direction Button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%-20px)] z-10">
            <button className="flex items-center justify-center w-10 h-10 rounded-full bg-[#15121b] border-4 border-[#15121b]">
              <ArrowUpDown className="w-5 h-5 text-[#a078ff]" />
            </button>
          </div>

          {/* Receive Card — token selectable */}
          <div className="bg-[#211e27] rounded-[16px] border border-[#494454] p-4">
            <p className="text-[14px] text-[#958ea0] mb-2">{t("swap.to")}</p>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[36px] font-semibold text-[#e7e0ed]">{receiveAmount}</p>

              {/* Token selector */}
              <div className="relative" ref={pickerRef}>
                <button
                  onClick={() => setShowTokenPicker(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 bg-[#15121b] rounded-full border border-[#494454] active:scale-95 transition-transform"
                >
                  <TokenIcon symbol={selectedToken.symbol} color={selectedToken.color} size="w-5 h-5" />
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{selectedToken.symbol}</span>
                  <ChevronDown className={`w-4 h-4 text-[#958ea0] transition-transform ${showTokenPicker ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown */}
                {showTokenPicker && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-52 bg-[#211e27] border border-[#2c2832] rounded-[16px] overflow-hidden z-50 shadow-xl">
                    {RECEIVE_TOKENS.map(token => (
                      <button
                        key={token.symbol}
                        onClick={() => { setSelectedToken(token); setShowTokenPicker(false) }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#2c2832] transition-colors"
                      >
                        <TokenIcon symbol={token.symbol} color={token.color} size="w-7 h-7" />
                        <div className="flex-1 text-left">
                          <p className="text-[14px] font-medium text-[#e7e0ed]">{token.symbol}</p>
                          <p className="text-[12px] text-[#958ea0]">{token.name}</p>
                        </div>
                        {selectedToken.symbol === token.symbol && (
                          <Check className="w-4 h-4 text-[#a078ff]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[14px] text-[#a078ff]">≈ {payAmount || "0"} USDT</p>
              <p className="text-[14px] text-[#958ea0]">1 {selectedToken.symbol} ≈ {(1 / selectedToken.rate).toFixed(2)} USDT</p>
            </div>
          </div>
        </div>

        {/* Fee Estimate */}
        <div className="flex items-center justify-between mt-6 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] text-[#958ea0]">{t("swap.estimatedFee")}</span>
            <HelpCircle className="w-4 h-4 text-[#958ea0]" />
          </div>
          <span className="text-[14px] text-[#e7e0ed]">0.0005 USDT</span>
        </div>

        {/* Swap Button */}
        <button
          onClick={() => setShowSuccess(true)}
          className="mt-8 w-full h-14 rounded-[8px] bg-[#a078ff] text-[#340080] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
        >
          {t("swap.swap")}
        </button>

        {/* Security Footer */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <ShieldCheck className="w-5 h-5 text-[#958ea0]" />
          <span className="text-[13px] text-[#958ea0]">{t("swap.protectedBy")}</span>
        </div>
      </main>

      <BottomNav active="swap" />

      {/* Success Bottom Sheet */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowSuccess(false)} />

          {/* Sheet */}
          <div className="relative bg-[#1a1725] rounded-t-[28px] px-5 pt-6 pb-10 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
            {/* Handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-[#2c2832]" />

            {/* Success Icon */}
            <div className="flex flex-col items-center gap-3 mt-2">
              <div className="w-16 h-16 rounded-full bg-[#22c55e]/15 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-[#22c55e]" />
              </div>
              <div className="text-center">
                <p className="text-[22px] font-bold text-[#e7e0ed]">{t("swap.successTitle")}</p>
                <p className="text-[13px] text-[#958ea0] mt-1">{txTime}</p>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-[#211e27] rounded-[18px] border border-[#2c2832] overflow-hidden">
              {/* Always-visible: key figures */}
              <div className="px-4 pt-4 pb-3 flex flex-col gap-3">
                {/* Sent */}
                <div className="flex items-center justify-between">
                  <span className="text-[14px] text-[#958ea0]">{t("swap.sent")}</span>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold text-[#e7e0ed]">{payAmount} USDT</p>
                  </div>
                </div>
                {/* Received */}
                <div className="flex items-center justify-between">
                  <span className="text-[14px] text-[#958ea0]">{t("swap.received")}</span>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold text-[#a078ff]">{receiveAmount} {selectedToken.symbol}</p>
                    <p className="text-[12px] text-[#958ea0]">{t("swap.rate")}: 1 {selectedToken.symbol} ≈ {(1 / selectedToken.rate).toFixed(2)} USDT</p>
                  </div>
                </div>
              </div>

              {/* Collapsible details toggle */}
              <button
                onClick={() => setSummaryExpanded(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 border-t border-[#2c2832] text-[13px] text-[#958ea0] active:bg-[#2c2832]/40 transition-colors"
              >
                <span>{summaryExpanded ? t("tokenInfo.hideDetails") : t("tokenInfo.showDetails")}</span>
                <ChevronUp className={`w-4 h-4 transition-transform duration-200 ${summaryExpanded ? "" : "rotate-180"}`} />
              </button>

              {/* Collapsible: fee + txid */}
              {summaryExpanded && (
                <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[#2c2832]">
                  {/* Fee */}
                  <div className="flex items-center justify-between pt-3">
                    <span className="text-[14px] text-[#958ea0]">{t("swap.networkFee")}</span>
                    <span className="text-[14px] text-[#e7e0ed]">0.0005 USDT</span>
                  </div>
                  {/* TxID */}
                  <div>
                    <p className="text-[13px] text-[#958ea0] mb-1.5">{t("swap.txHash")}</p>
                    <div className="flex items-start justify-between gap-2 p-3 bg-[#15121b] rounded-[12px]">
                      <p className="text-[13px] text-[#e7e0ed] break-all leading-relaxed flex-1">{txHash}</p>
                      <button onClick={handleCopy} className="shrink-0 p-1 mt-0.5">
                        {copied
                          ? <Check className="w-4 h-4 text-[#22c55e]" />
                          : <Copy className="w-4 h-4 text-[#958ea0]" />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Button */}
            <button
              onClick={() => setShowSuccess(false)}
              className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#340080] text-[16px] font-semibold active:scale-[0.98] transition-transform"
              style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
            >
              {t("swap.confirm")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
