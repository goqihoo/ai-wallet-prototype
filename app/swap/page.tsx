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

const ALL_TOKENS = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name: t.name,
  logo: t.logo,
  rate: 1 / t.priceNum,
  verified: true,
}))

const PAY_TOKENS = ALL_TOKENS.slice(0, 5)
const DEFAULT_RECEIVE_TOKENS = ALL_TOKENS.slice(0, 5)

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
  const [payToken, setPayToken] = useState(ALL_TOKENS.find(t => t.symbol === "USDT") || ALL_TOKENS[0])
  const [paySearch, setPaySearch] = useState("")
  const [receiveToken, setReceiveToken] = useState(ALL_TOKENS.find(t => t.symbol === "ETH") || ALL_TOKENS[1])
  const [showPayDropdown, setShowPayDropdown] = useState(false)
  const [showReceiveDropdown, setShowReceiveDropdown] = useState(false)
  const [receiveSearch, setReceiveSearch] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const payDropdownRef = useRef<HTMLDivElement>(null)
  const receiveDropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (payDropdownRef.current && !payDropdownRef.current.contains(e.target as Node)) {
        setShowPayDropdown(false)
    }
    if (receiveDropdownRef.current && !receiveDropdownRef.current.contains(e.target as Node)) {
      setShowReceiveDropdown(false)
      setReceiveSearch("")
      setPaySearch("")
    }
  }
  document.addEventListener("mousedown", handleClick)
  return () => document.removeEventListener("mousedown", handleClick)
}, [])

  const filteredPayTokens = paySearch.trim()
    ? ALL_TOKENS.filter(t =>
        t.symbol.toLowerCase().includes(paySearch.toLowerCase()) ||
        t.name.toLowerCase().includes(paySearch.toLowerCase())
      )
    : PAY_TOKENS

  const filteredReceive = receiveSearch.trim()
    ? ALL_TOKENS.filter(t =>
        t.symbol.toLowerCase().includes(receiveSearch.toLowerCase()) ||
        t.name.toLowerCase().includes(receiveSearch.toLowerCase())
      )
    : DEFAULT_RECEIVE_TOKENS

  const receiveAmount = payAmount
    ? (parseFloat(payAmount) * receiveToken.rate).toFixed(6).replace(/\.?0+$/, "")
    : "0"

  const txHash = "0x8f3c9a2b4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  const txTime = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-")

  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handleSwapDirection() {
    // Only swap if receiveToken is also a pay token (USDT/USDC)
    if (PAY_TOKENS.some(t => t.symbol === receiveToken.symbol)) {
      const prev = payToken
      setPayToken(receiveToken)
      setReceiveToken(prev)
    }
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
                className="bg-transparent text-[36px] font-semibold text-foreground w-[55%] outline-none"
                placeholder="0"
              />

              {/* Pay token dropdown */}
              <div className="relative" ref={payDropdownRef}>
                <button
                  onClick={() => setShowPayDropdown(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
                >
                  <TokenIcon symbol={payToken.symbol} logo={payToken.logo} size="w-5 h-5" />
                  <span className="text-sm font-semibold text-foreground">{payToken.symbol}</span>
                  <ChevronDown className={`w-4 h-4 text-on-surface-variant transition-transform ${showPayDropdown ? "rotate-180" : ""}`} />
                </button>

                {showPayDropdown && (
                  <div className={`absolute top-full left-0 mt-2 w-80 rounded-xl border ${isLightMode ? "bg-surface-container-high border-outline-variant" : "bg-surface-container-highest border-outline-variant/50"} shadow-lg z-20 max-h-80 overflow-y-auto`}>
                    {/* Search box */}
                    <div className="sticky top-0 p-3 border-b border-outline-variant/50">
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container">
                        <Search className="w-4 h-4 text-on-surface-variant" />
                        <input
                          type="text"
                          placeholder={t("send.searchToken")}
                          value={paySearch}
                          onChange={(e) => setPaySearch(e.target.value)}
                          className="flex-1 bg-transparent text-sm outline-none text-foreground placeholder:text-on-surface-variant/50"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>

                    {/* Token list */}
                    <div>
                      {filteredPayTokens.map((token) => (
                        <button
                          key={token.symbol}
                          onClick={() => { setPayToken(token); setShowPayDropdown(false); setPaySearch("") }}
                          className={`w-full flex items-center gap-3 px-4 py-3 transition-colors text-left ${
                            payToken.symbol === token.symbol
                              ? "bg-primary-container/15"
                              : isLightMode ? "hover:bg-surface-container" : "hover:bg-surface-container-highest"
                          }`}
                        >
                          <TokenIcon symbol={token.symbol} logo={token.logo} size="w-8 h-8" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                              {token.verified && (
                                <ShieldCheck className="w-3 h-3 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                              )}
                            </div>
                            <span className="text-xs text-on-surface-variant truncate block">{token.name}</span>
                          </div>
                          {payToken.symbol === token.symbol && (
                            <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                          </div>
                          <span className="text-xs text-on-surface-variant truncate block">{token.name}</span>
                        </div>
                        {payToken.symbol === token.symbol && (
                          <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm text-on-surface-variant">
              {t("swap.balance")}: {payAmount ? `${payAmount} ${payToken.symbol}` : `0 ${payToken.symbol}`}
            </p>
          </div>

          {/* Swap Direction Button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[calc(50%-20px)] z-10">
            <button
              onClick={handleSwapDirection}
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

              {/* Receive token dropdown */}
              <div className="relative" ref={receiveDropdownRef}>
                <button
                  onClick={() => setShowReceiveDropdown(v => !v)}
                  className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
                >
                  <TokenIcon symbol={receiveToken.symbol} logo={receiveToken.logo} size="w-5 h-5" />
                  <span className="text-sm font-semibold text-foreground">{receiveToken.symbol}</span>
                  <ChevronDown className={`w-4 h-4 text-on-surface-variant transition-transform ${showReceiveDropdown ? "rotate-180" : ""}`} />
                </button>

                {showReceiveDropdown && (
                  <div className={`absolute right-0 top-full mt-2 w-64 rounded-2xl shadow-xl z-50 flex flex-col border ${isLightMode ? "bg-background border-outline-variant/50" : "bg-surface-container-high border-outline-variant/20"}`}>
                    {/* Search */}
                    <div className={`flex items-center gap-2 mx-3 mt-3 mb-1 px-3 h-9 rounded-xl ${isLightMode ? "bg-surface-container-high" : "bg-surface-container-highest"}`}>
                      <Search className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                      <input
                        type="text"
                        placeholder={t("markets.searchPlaceholder")}
                        value={receiveSearch}
                        onChange={e => setReceiveSearch(e.target.value)}
                        className="flex-1 bg-transparent text-xs text-foreground placeholder:text-on-surface-variant/50 outline-none"
                        autoFocus
                      />
                      {receiveSearch && (
                        <button onClick={() => setReceiveSearch("")}>
                          <X className="w-3 h-3 text-on-surface-variant" />
                        </button>
                      )}
                    </div>

                    {/* Token list */}
                    <div className="overflow-y-auto max-h-52 py-1">
                      {filteredReceive.length === 0 ? (
                        <p className="text-xs text-on-surface-variant text-center py-4">{t("markets.noResults")}</p>
                      ) : (
                        filteredReceive.map((token) => (
                          <button
                            key={token.symbol}
                            onClick={() => { setReceiveToken(token); setShowReceiveDropdown(false); setReceiveSearch("") }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                              receiveToken.symbol === token.symbol
                                ? "bg-primary-container/15"
                                : isLightMode ? "hover:bg-surface-container" : "hover:bg-surface-container-highest"
                            }`}
                          >
                            <TokenIcon symbol={token.symbol} logo={token.logo} size="w-7 h-7" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                                {token.verified && (
                                  <ShieldCheck className="w-3 h-3 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                                )}
                              </div>
                              <span className="text-xs text-on-surface-variant truncate block">{token.name}</span>
                            </div>
                            {receiveToken.symbol === token.symbol && (
                              <Check className="w-4 h-4 text-primary-container shrink-0" strokeWidth={2.5} />
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm text-on-surface-variant">
              1 {receiveToken.symbol} ≈ {(1 / receiveToken.rate).toFixed(2)} {payToken.symbol}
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
                  <p className="text-sm font-semibold text-foreground">{payAmount} {payToken.symbol}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("swap.received")}</span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-container">{receiveAmount} {receiveToken.symbol}</p>
                    <p className="text-xs text-on-surface-variant">{t("swap.rate")}: 1 {receiveToken.symbol} ≈ {(1 / receiveToken.rate).toFixed(2)} {payToken.symbol}</p>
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
    </div>
  )
}
