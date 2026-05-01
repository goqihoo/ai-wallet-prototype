"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown, ArrowUpDown, ShieldCheck, HelpCircle, Check, CheckCircle2, Copy, ChevronUp } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"

// Build receive tokens from whitelist, compute a mock rate relative to $1208 USDT
const RECEIVE_TOKENS = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name: t.name,
  logo: t.logo,
  rate: 1 / t.priceNum,
}))

function TokenIcon({ symbol, logo, size = "w-6 h-6" }: { symbol: string; logo: string; size?: string }) {
  return (
    <div className={`${size} rounded-full overflow-hidden bg-surface-container-high shrink-0`}>
      <Image src={logo} alt={symbol} width={24} height={24} className="w-full h-full object-cover" />
    </div>
  )
}

export default function SwapPage() {
  const { t } = useTranslation()
  const [payAmount, setPayAmount] = useState("1208.43")
  const [selectedToken, setSelectedToken] = useState(RECEIVE_TOKENS.find(t => t.symbol === "ETH") || RECEIVE_TOKENS[0])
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

  // Swap handler — reverse pay and receive
  function handleSwap() {
    // Convert receive amount back to USDT (since it's based on selectedToken)
    const newPayAmount = receiveAmount
    // Set selectedToken to USDT (find USDT in RECEIVE_TOKENS or default to first)
    const usdtToken = RECEIVE_TOKENS.find(t => t.symbol === "USDT")
    if (usdtToken) {
      setPayAmount(newPayAmount)
      setSelectedToken(usdtToken)
    }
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
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      <WalletHeader />

      <main className="flex-1 flex flex-col px-5 min-h-0 overflow-y-auto pb-28">
        <div className="relative mt-4">

          {/* Pay Card — USDT fixed */}
          <div className="bg-surface-container-high rounded-2xl p-4">
            <p className="text-sm text-on-surface-variant mb-2">{t("swap.from")}</p>
            <div className="flex items-center justify-between mb-3">
              <input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="bg-transparent text-[36px] font-semibold text-foreground w-[60%] outline-none"
                placeholder="0"
              />
              {/* USDT — not selectable */}
              <div className="flex items-center gap-2 px-3 py-2 bg-surface-container-high hover:bg-surface-container-highest rounded-full transition-colors">
                <div className="w-5 h-5 bg-[#26A17B] rounded-full flex items-center justify-center text-white font-bold" style={{ fontSize: 9 }}>T</div>
                <span className="text-sm font-medium text-foreground">USDT</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-on-surface-variant">{t("swap.balance")}: 2000 USDT</p>
            </div>
          </div>

          {/* Swap Direction Button — Phantom style circular button with lavender background */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%-20px)] z-10">
            <button onClick={handleSwap} className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-container glow-primary hover:opacity-90 active:scale-95 transition-all">
              <ArrowUpDown className="w-6 h-6 text-on-primary-container" strokeWidth={2.5} />
            </button>
          </div>

          {/* Receive Card — token selectable */}
          <div className="bg-surface-container-high rounded-2xl p-4 mt-5">
            <p className="text-sm text-on-surface-variant mb-2">{t("swap.to")}</p>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[36px] font-semibold text-foreground">{receiveAmount}</p>

              {/* Token selector */}
              <div className="relative" ref={pickerRef}>
                <button
                  onClick={() => setShowTokenPicker(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 bg-surface-container-high hover:bg-surface-container-highest rounded-full transition-colors active:scale-95"
                >
                  <TokenIcon symbol={selectedToken.symbol} logo={selectedToken.logo} size="w-5 h-5" />
                  <span className="text-sm font-medium text-foreground">{selectedToken.symbol}</span>
                  <ChevronDown className={`w-4 h-4 text-on-surface-variant transition-transform ${showTokenPicker ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown */}
                {showTokenPicker && (
                  <div className="absolute right-0 top-[calc(100%+8px)] w-52 bg-surface-container-high rounded-2xl overflow-hidden z-50 shadow-xl border border-outline-variant/30">
                    {RECEIVE_TOKENS.map(token => (
                      <button
                        key={token.symbol}
                        onClick={() => { setSelectedToken(token); setShowTokenPicker(false) }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-container-highest transition-colors"
                      >
                        <TokenIcon symbol={token.symbol} logo={token.logo} size="w-7 h-7" />
                        <div className="flex-1 text-left">
                          <p className="text-sm font-medium text-foreground">{token.symbol}</p>
                          <p className="text-xs text-on-surface-variant">{token.name}</p>
                        </div>
                        {selectedToken.symbol === token.symbol && (
                          <Check className="w-4 h-4 text-primary-container" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-on-surface-variant">1 {selectedToken.symbol} ≈ {(1 / selectedToken.rate).toFixed(2)} USDT</p>
            </div>
          </div>
        </div>

        {/* Fee Estimate */}
        <div className="flex items-center justify-between mt-6 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-on-surface-variant">{t("swap.estimatedFee")}</span>
            <HelpCircle className="w-4 h-4 text-on-surface-variant" />
          </div>
          <span className="text-sm text-foreground">0.0005 USDT</span>
        </div>

        {/* Swap Button */}
        <button
          onClick={() => setShowSuccess(true)}
          className="mt-8 w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold transition-all active:scale-[0.98] glow-primary"
        >
          {t("swap.swap")}
        </button>

        {/* Security Footer */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <ShieldCheck className="w-5 h-5 text-on-surface-variant" />
          <span className="text-xs text-on-surface-variant">{t("swap.protectedBy")}</span>
        </div>
      </main>

      <BottomNav active="swap" />

      {/* Success Bottom Sheet */}
      <Sheet open={showSuccess} onOpenChange={setShowSuccess}>
        <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <div className="flex-1 flex flex-col px-5 py-6 gap-5 overflow-y-auto">
            {/* Success Icon */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-primary-weak flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-primary-container" />
              </div>
              <div className="text-center">
                <p className="text-[22px] font-bold text-foreground">{t("swap.successTitle")}</p>
                <p className="text-xs text-on-surface-variant mt-1">{txTime}</p>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-surface-container-high rounded-2xl overflow-hidden">
              {/* Always-visible: key figures */}
              <div className="px-4 pt-4 pb-3 flex flex-col gap-3">
                {/* Sent */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("swap.sent")}</span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{payAmount} USDT</p>
                  </div>
                </div>
                {/* Received */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("swap.received")}</span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-container">{receiveAmount} {selectedToken.symbol}</p>
                    <p className="text-xs text-on-surface-variant">{t("swap.rate")}: 1 {selectedToken.symbol} ≈ {(1 / selectedToken.rate).toFixed(2)} USDT</p>
                  </div>
                </div>
              </div>

              {/* Collapsible details toggle */}
              <button
                onClick={() => setSummaryExpanded(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 border-t border-outline-variant/30 text-xs text-on-surface-variant active:bg-surface-container-highest/40 transition-colors"
              >
                <span>{summaryExpanded ? t("tokenInfo.hideDetails") : t("tokenInfo.showDetails")}</span>
                <ChevronUp className={`w-4 h-4 transition-transform duration-200 ${summaryExpanded ? "" : "rotate-180"}`} />
              </button>

              {/* Collapsible: fee + txid */}
              {summaryExpanded && (
                <div className="px-4 pb-4 flex flex-col gap-3 border-t border-outline-variant/30">
                  {/* Fee */}
                  <div className="flex items-center justify-between pt-3">
                    <span className="text-sm text-on-surface-variant">{t("swap.networkFee")}</span>
                    <span className="text-sm text-foreground">0.0005 USDT</span>
                  </div>
                  {/* TxID */}
                  <div>
                    <p className="text-xs text-on-surface-variant mb-1.5">{t("swap.txHash")}</p>
                    <div className="flex items-start gap-2 p-3 bg-surface-container-highest rounded-2xl">
                      <p className="text-xs text-foreground break-all leading-relaxed flex-1 min-w-0">{txHash}</p>
                      <button onClick={handleCopy} className="shrink-0 p-1 mt-0.5">
                        {copied
                          ? <Check className="w-4 h-4 text-primary-container" />
                          : <Copy className="w-4 h-4 text-on-surface-variant" />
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
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
            >
              {t("swap.confirm")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
