"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronDown, ArrowUpDown, ShieldCheck, HelpCircle, Check, CheckCircle2, Copy, ChevronUp, Search, X } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"

const RECEIVE_TOKENS = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name: t.name,
  logo: t.logo,
  rate: 1 / t.priceNum,
  verified: true,
}))

const DEFAULT_TOKENS = RECEIVE_TOKENS.slice(0, 5)
const PAY_TOKENS = RECEIVE_TOKENS.filter(t => ["USDT", "USDC"].includes(t.symbol))

function TokenIcon({ symbol, logo, size = "w-6 h-6" }: { symbol: string; logo: string; size?: string }) {
  return (
    <div className={`${size} rounded-full overflow-hidden bg-surface-container-high shrink-0`}>
      <Image src={logo} alt={symbol} width={24} height={24} className="w-full h-full object-cover" />
    </div>
  )
}

export default function SwapPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  const [payAmount, setPayAmount] = useState("1208.43")
  const [payToken, setPayToken] = useState(RECEIVE_TOKENS.find(t => t.symbol === "USDT") || RECEIVE_TOKENS[0])
  const [selectedToken, setSelectedToken] = useState(RECEIVE_TOKENS.find(t => t.symbol === "ETH") || RECEIVE_TOKENS[0])
  const [showTokenPicker, setShowTokenPicker] = useState(false)
  const [showPayTokenPicker, setShowPayTokenPicker] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isPayingWith, setIsPayingWith] = useState<"USDT" | "other">("USDT")
  const [search, setSearch] = useState("")

  const filtered = search.trim()
    ? RECEIVE_TOKENS.filter(t =>
        t.symbol.toLowerCase().includes(search.toLowerCase()) ||
        t.name.toLowerCase().includes(search.toLowerCase())
      )
    : DEFAULT_TOKENS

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

  function handleSwap() {
    setIsPayingWith(prev => prev === "USDT" ? "other" : "USDT")
  }

  function handleSelectToken(token: typeof selectedToken) {
    setSelectedToken(token)
    setShowTokenPicker(false)
    setSearch("")
  }

  function handleSelectPayToken(token: typeof payToken) {
    setPayToken(token)
    setShowPayTokenPicker(false)
  }

  // The pay token button — clickable to select USDT or USDC
  function PayTokenButton({ size = "w-5 h-5" }: { size?: string }) {
    return (
      <button
        onClick={() => setShowPayTokenPicker(true)}
        className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
      >
        <TokenIcon symbol={payToken.symbol} logo={payToken.logo} size={size} />
        <span className="text-sm font-semibold text-foreground">{payToken.symbol}</span>
        <ChevronDown className="w-4 h-4 text-on-surface-variant" />
      </button>
    )
  }

  // The "other" (non-USDT) token button — always clickable to open picker
  function OtherTokenButton({ size = "w-5 h-5" }: { size?: string }) {
    return (
      <button
        onClick={() => setShowTokenPicker(true)}
        className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
      >
        <TokenIcon symbol={selectedToken.symbol} logo={selectedToken.logo} size={size} />
        <span className="text-sm font-semibold text-foreground">{selectedToken.symbol}</span>
        <ChevronDown className="w-4 h-4 text-on-surface-variant" />
      </button>
    )
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      <WalletHeader />

      <main className="flex-1 flex flex-col px-5 min-h-0 overflow-y-auto pb-28">
        <div className="relative mt-4">

          {/* Pay Card */}
          <div className="bg-surface-container-high rounded-2xl p-4 mb-5 mt-3">
            <p className="text-sm text-on-surface-variant mb-2">{t("swap.from")}</p>
            <div className="flex items-center justify-between mb-3">
              <input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="bg-transparent text-[36px] font-semibold text-foreground w-[60%] outline-none"
                placeholder="0"
              />
              <PayTokenButton />
            </div>
            <p className="text-sm text-on-surface-variant">
              {t("swap.balance")}: {payAmount ? `${payAmount} ${payToken.symbol}` : `0 ${payToken.symbol}`}
            </p>
          </div>

          {/* Swap Direction Button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%-20px)] z-10">
            <button
              onClick={handleSwap}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-container glow-primary hover:opacity-90 active:scale-95 transition-all"
            >
              <ArrowUpDown className="w-6 h-6 text-on-primary-container" strokeWidth={2.5} />
            </button>
          </div>

          {/* Receive Card */}
          <div className="bg-surface-container-high rounded-2xl p-4 mt-5">
            <p className="text-sm text-on-surface-variant mb-2">{t("swap.to")}</p>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[36px] font-semibold text-foreground">{receiveAmount}</p>
              {isPayingWith === "USDT" ? <OtherTokenButton /> : <USDTButton />}
            </div>
            <p className="text-sm text-on-surface-variant">
              {isPayingWith === "USDT"
                ? `1 ${selectedToken.symbol} ≈ ${(1 / selectedToken.rate).toFixed(2)} USDT`
                : `1 USDT ≈ ${selectedToken.rate.toFixed(6)} ${selectedToken.symbol}`
              }
            </p>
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

      {/* Token Picker Sheet */}
      <Sheet open={showTokenPicker} onOpenChange={(open) => { setShowTokenPicker(open); if (!open) setSearch("") }}>
        <SheetContent side="bottom" className="h-[70vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          {/* Handle + Header */}
          <div className="shrink-0 px-5 pt-3 pb-4">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground">{t("send.selectToken")}</h2>
              <button onClick={() => { setShowTokenPicker(false); setSearch("") }} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
                <X className="w-4 h-4 text-on-surface-variant" />
              </button>
            </div>
            {/* Search */}
            <div className={`flex items-center gap-3 px-4 h-10 rounded-xl ${isLightMode ? "bg-surface-container-high border border-outline-variant" : "bg-surface-container-high"}`}>
              <Search className="w-4 h-4 text-on-surface-variant shrink-0" />
              <input
                type="text"
                placeholder={t("markets.searchPlaceholder")}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant/50 outline-none"
                autoFocus
              />
              {search && (
                <button onClick={() => setSearch("")}>
                  <X className="w-4 h-4 text-on-surface-variant" />
                </button>
              )}
            </div>
          </div>

          {/* Token list */}
          <div className="flex-1 overflow-y-auto px-5 pb-6">
            {filtered.length === 0 ? (
              <p className="text-sm text-on-surface-variant text-center pt-8">{t("markets.noResults")}</p>
            ) : (
              <div className={isLightMode ? "space-y-0" : "space-y-2"}>
                {filtered.map((token) => (
                  <button
                    key={token.symbol}
                    onClick={() => handleSelectToken(token)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all active:scale-[0.98] ${
                      selectedToken.symbol === token.symbol
                        ? "bg-primary-container/10 border border-primary-container/30"
                        : isLightMode
                          ? "hover:bg-surface-container border-b border-outline-variant/30 last:border-b-0"
                          : "phantom-row"
                    }`}
                  >
                    <TokenIcon symbol={token.symbol} logo={token.logo} size="w-9 h-9" />
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                        {token.verified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                        )}
                      </div>
                      <span className="text-xs text-on-surface-variant">{token.name}</span>
                    </div>
                    {selectedToken.symbol === token.symbol && (
                      <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Success Bottom Sheet */}
      <Sheet open={showSuccess} onOpenChange={setShowSuccess}>
        <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <div className="flex-1 flex flex-col px-5 py-6 gap-5 overflow-y-auto">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-primary-weak flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-primary-container" />
              </div>
              <div className="text-center">
                <p className="text-[22px] font-bold text-foreground">{t("swap.successTitle")}</p>
                <p className="text-xs text-on-surface-variant mt-1">{txTime}</p>
              </div>
            </div>

            <div className="bg-surface-container-high rounded-2xl overflow-hidden">
              <div className="px-4 pt-4 pb-3 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("swap.sent")}</span>
                  <p className="text-sm font-semibold text-foreground">{payAmount} USDT</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("swap.received")}</span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-container">{receiveAmount} {selectedToken.symbol}</p>
                    <p className="text-xs text-on-surface-variant">{t("swap.rate")}: 1 {selectedToken.symbol} ≈ {(1 / selectedToken.rate).toFixed(2)} USDT</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSummaryExpanded(v => !v)}
                className="w-full flex items-center justify-between px-4 py-3 border-t border-outline-variant/30 text-xs text-on-surface-variant active:bg-surface-container-highest/40 transition-colors"
              >
                <span>{summaryExpanded ? t("tokenInfo.hideDetails") : t("tokenInfo.showDetails")}</span>
                <ChevronUp className={`w-4 h-4 transition-transform duration-200 ${summaryExpanded ? "" : "rotate-180"}`} />
              </button>

              {summaryExpanded && (
                <div className="px-4 pb-4 flex flex-col gap-3 border-t border-outline-variant/30">
                  <div className="flex items-center justify-between pt-3">
                    <span className="text-sm text-on-surface-variant">{t("swap.networkFee")}</span>
                    <span className="text-sm text-foreground">0.0005 USDT</span>
                  </div>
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

            <button
              onClick={() => setShowSuccess(false)}
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
            >
              {t("swap.confirm")}
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Pay Token Picker Sheet */}
      <Sheet open={showPayTokenPicker} onOpenChange={setShowPayTokenPicker}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <div className="w-full max-w-2xl mx-auto pt-3 pb-6">
            <div className="flex justify-center mb-6">
              <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
            </div>

            <h2 className="text-lg font-semibold text-foreground mb-4">{t("swap.selectToken")}</h2>

            {/* Token list - USDT and USDC only */}
            <div className="space-y-2">
              {PAY_TOKENS.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => handleSelectPayToken(token)}
                  className={`phantom-row w-full flex items-center gap-3 text-left p-4 rounded-xl transition-colors ${
                    payToken.symbol === token.symbol ? "bg-primary-container/15" : ""
                  }`}
                >
                  <TokenIcon symbol={token.symbol} logo={token.logo} size="w-10 h-10" />
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-foreground">{token.name}</p>
                      {token.verified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant">{token.symbol}</p>
                  </div>
                  {payToken.symbol === token.symbol && (
                    <Check className="w-5 h-5 text-primary-container flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

