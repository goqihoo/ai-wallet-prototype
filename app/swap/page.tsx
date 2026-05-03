"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { ChevronDown, ArrowUpDown, Check, CheckCircle2, Copy, ChevronUp, ShieldCheck, Wallet, AlertCircle, Info, X, Loader2, ChevronLeft } from "lucide-react"
import { SwapSettingsSheet } from "@/components/swap-settings-sheet"
import { SwapSettingsButton } from "@/components/swap-settings-button"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TokenSelectSheet, type SelectableToken } from "@/components/token-select-sheet"
import { useCurrency } from "@/lib/currency-context"
import { useWallet } from "@/lib/wallet-context"
import { useTransactions } from "@/lib/transaction-context"
import Image from "next/image"
import { SwapCard } from "@/components/swap-card"
import { AiCheckStatus } from "@/components/ai-check-status"
import { SuccessIcon } from "@/components/success-icon"
import { RiskConfirmDialog } from "@/components/risk-confirm-dialog"

// All tokens (for To selector)
const ALL_TOKENS = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name: t.name,
  logo: t.logo,
  rate: 1 / t.priceNum,
  verified: true,
  priceNum: t.priceNum,
  price: t.price,
  change: t.change,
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
  const searchParams = useSearchParams()

  const { formatCurrency } = useCurrency()
  const { tokenBalances } = useWallet()
  const { addTransaction } = useTransactions()

  // Get pre-filled tokens from URL params (e.g., /swap?pay=USDC&receive=ETH)
  const paySymbolParam = searchParams.get("pay")
  const receiveSymbolParam = searchParams.get("receive")
  
  const defaultPayToken = (paySymbolParam && ALL_TOKENS.find(t => t.symbol === paySymbolParam)) 
    || ALL_TOKENS.find(t => t.symbol === "USDT") 
    || ALL_TOKENS[0]
  const defaultReceiveToken = (receiveSymbolParam && ALL_TOKENS.find(t => t.symbol === receiveSymbolParam)) 
    || ALL_TOKENS.find(t => t.symbol === "ETH") 
    || ALL_TOKENS[1]

  const [payAmount, setPayAmount] = useState("")
  const [payToken, setPayToken] = useState(defaultPayToken)
  const [receiveToken, setReceiveToken] = useState(defaultReceiveToken)
  
  // Update tokens when URL params change
  useEffect(() => {
    if (paySymbolParam) {
      const found = ALL_TOKENS.find(t => t.symbol === paySymbolParam)
      if (found) setPayToken(found)
    }
    if (receiveSymbolParam) {
      const found = ALL_TOKENS.find(t => t.symbol === receiveSymbolParam)
      if (found) setReceiveToken(found)
    }
  }, [paySymbolParam, receiveSymbolParam])

  // From selector: only tokens with balance > 0, excluding receiveToken
  const fromTokens = ALL_TOKENS.filter(t => {
    const tb = tokenBalances[t.symbol]
    return tb && tb.balance > 0 && t.symbol !== receiveToken.symbol
  })

  // To selector: all tokens excluding payToken
  const toTokens = ALL_TOKENS.filter(t => t.symbol !== payToken.symbol)
  const [showPaySheet, setShowPaySheet] = useState(false)
  const [showReceiveSheet, setShowReceiveSheet] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  // "aiCheck" | "confirm" | "success"
  const [swapStep, setSwapStep] = useState<"aiCheck" | "confirm" | "success">("aiCheck")
  const [aiResult, setAiResult] = useState<"checking" | "safe" | "risky" | "dangerous">("checking")
  const [scanProgress, setScanProgress] = useState(0)
  const [scanMessages, setScanMessages] = useState<string[]>([])
  const [showRiskDialog, setShowRiskDialog] = useState(false)
  const [swapError, setSwapError] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [slippage, setSlippage] = useState("0.5")
  const [gasPriority, setGasPriority] = useState<"auto" | "low" | "medium" | "high">("auto")
  const [smartRiskControl, setSmartRiskControl] = useState(true)
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  // Convert: payAmount of payToken → receiveToken
  // Using USD price: payAmount * (payToken.priceNum / receiveToken.priceNum)
  const exchangeRate = payToken.priceNum / receiveToken.priceNum
  const receiveAmount = payAmount && parseFloat(payAmount) > 0
    ? (parseFloat(payAmount) * exchangeRate).toFixed(6).replace(/\.?0+$/, "")
    : ""

  const txHash = "0x8f3c9a2b4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  const txTime = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-")

  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function openSwapFlow() {
    // Start with AI check
    setSwapStep("aiCheck")
    setAiResult("checking")
    setScanProgress(0)
    setScanMessages([])
    setShowSuccess(true)
    
    // Simulate progressive AI scan
    const messages = [
      t("swap.scan.checkContract"),
      t("swap.scan.checkLiquidity"),
      t("swap.scan.checkSlippage"),
      t("swap.scan.checkRisk"),
    ]
    let i = 0
    const interval = setInterval(() => {
      i++
      setScanProgress(Math.min((i / messages.length) * 100, 100))
      if (i <= messages.length) {
        setScanMessages(messages.slice(0, i))
      }
      if (i >= messages.length) {
        clearInterval(interval)
        setTimeout(() => {
          const rand = Math.random()
          const result = rand < 0.8 ? "safe" : rand < 0.95 ? "risky" : "dangerous"
          setAiResult(result)
        }, 400)
      }
    }, 600)
  }
  
  function handleAiContinue() {
    if (aiResult === "safe") {
      setSwapStep("confirm")
    } else {
      setShowRiskDialog(true)
    }
  }
  
  function handleRiskConfirm() {
    setShowRiskDialog(false)
    setSwapStep("confirm")
  }
  
  function handleConfirmSwap() {
    // Record swap transaction
    const payAmountNum = parseFloat(payAmount) || 0
    const receiveAmountNum = parseFloat(receiveAmount) || 0
    addTransaction({
      type: "swap",
      status: "success",
      symbol: receiveToken.symbol,
      amount: `+${receiveAmountNum}`,
      usdValue: receiveAmountNum * receiveToken.priceNum,
      fromSymbol: payToken.symbol,
      fromAmount: `-${payAmountNum}`,
      toSymbol: receiveToken.symbol,
      toAmount: `+${receiveAmountNum}`,
    })
    
    setSwapStep("success")
  }

  function handleSwapDirection() {
    const toTokenBalance = tokenBalances[receiveToken.symbol]?.balance ?? 0
    if (toTokenBalance <= 0) {
      setSwapError(t("swap.errorNoBalance", { symbol: receiveToken.symbol }))
      return
    }
    setSwapError(null)
    const prevPayToken = payToken
    const prevReceiveAmount = receiveAmount
    setPayToken(receiveToken)
    setReceiveToken(prevPayToken)
    setPayAmount(prevReceiveAmount)
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      <WalletHeader />

      <main className="flex-1 flex flex-col px-5 min-h-0 overflow-y-auto pb-28">
        <div className="relative mt-4">

          {/* Pay Card */}
          <SwapCard label={t("swap.from")} className="mb-3">
            <div className="flex items-center justify-between mb-3">
              <input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="bg-transparent text-[36px] font-semibold text-foreground w-[55%] outline-none"
                placeholder="0"
              />
              <button
                onClick={() => setShowPaySheet(true)}
                className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
              >
                <TokenIcon symbol={payToken.symbol} logo={payToken.logo} size="w-5 h-5" />
                <span className="text-sm font-medium text-foreground">{payToken.symbol}</span>
                <ChevronDown className="w-4 h-4 text-on-surface-variant" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">
              {t("swap.balance")}: {tokenBalances[payToken.symbol]?.balance.toFixed(payToken.symbol === 'ETH' ? 6 : 2) || '0'} {payToken.symbol}
            </p>
          </SwapCard>

          {/* Swap Direction Button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-10">
            <button
              onClick={handleSwapDirection}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-container glow-primary hover:opacity-90 active:scale-95 transition-all"
            >
              <ArrowUpDown className="w-6 h-6 text-on-primary-container" strokeWidth={2.5} />
            </button>
          </div>

          {/* Receive Card */}
          <SwapCard label={t("swap.to")} className="mt-3">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[36px] font-semibold text-foreground">{receiveAmount}</p>
              <button
                onClick={() => setShowReceiveSheet(true)}
                className="flex items-center gap-2 px-3 py-2 bg-surface-container-highest hover:brightness-110 rounded-full transition-all active:scale-95"
              >
                <TokenIcon symbol={receiveToken.symbol} logo={receiveToken.logo} size="w-5 h-5" />
                <span className="text-sm font-medium text-foreground">{receiveToken.symbol}</span>
                <ChevronDown className="w-4 h-4 text-on-surface-variant" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">
              1 {payToken.symbol} ≈ {exchangeRate.toFixed(6).replace(/\.?0+$/, "")} {receiveToken.symbol}
            </p>
          </SwapCard>
        </div>

        {/* Error message */}
        {swapError && (
          <div className="flex items-center gap-2 mt-3 px-1">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-sm text-red-400">{swapError}</p>
          </div>
        )}

        {/* Advanced Settings Row */}
        <div className="flex items-center justify-between mt-6 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-on-surface-variant">{t("swap.advancedSettings")}</span>
            <button
              onClick={() => setShowSettings(true)}
              className="p-0.5 rounded-full hover:bg-surface-container-high transition-colors"
              title={t("swap.advancedSettingsDesc")}
            >
              <Info className="w-4 h-4 text-on-surface-variant/60" />
            </button>
          </div>
          <SwapSettingsButton
            slippage={slippage}
            gasPriority={gasPriority}
            smartRiskControl={smartRiskControl}
            onClick={() => setShowSettings(true)}
          />
        </div>

        {/* Swap Button */}
        <button
          onClick={openSwapFlow}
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

      <SwapSettingsSheet
        open={showSettings}
        onClose={() => setShowSettings(false)}
        slippage={slippage}
        onSlippageChange={setSlippage}
        gasPriority={gasPriority}
        onGasPriorityChange={setGasPriority}
        smartRiskControl={smartRiskControl}
        onSmartRiskControlChange={setSmartRiskControl}
      />

      {/* From token select sheet — only tokens with balance */}
      <TokenSelectSheet
        open={showPaySheet}
        onClose={() => setShowPaySheet(false)}
        onSelect={(token) => {
          setPayToken(ALL_TOKENS.find(t => t.symbol === token.symbol) || payToken)
          setSwapError(null)
        }}
        tokens={fromTokens.map(t => {
          const tb = tokenBalances[t.symbol]
          return { ...t, quantity: tb ? tb.balance.toFixed(tb.balance < 1 ? 6 : 4) : "0" }
        })}
        selectedSymbol={payToken.symbol}
        title={t("swap.from")}
        renderRight={(token) => {
          const change = (token as typeof ALL_TOKENS[0]).change ?? 0
          const price = (token as typeof ALL_TOKENS[0]).price ?? "-"
          return (
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{price}</p>
              <p className={`text-xs font-medium ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
              </p>
            </div>
          )
        }}
        emptyNode={
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Wallet className="w-12 h-12 text-on-surface-variant/30" />
            <p className="text-sm text-on-surface-variant">{t("send.noTokensToSend")}</p>
          </div>
        }
      />

      {/* To token select sheet — all tokens */}
      <TokenSelectSheet
        open={showReceiveSheet}
        onClose={() => setShowReceiveSheet(false)}
        onSelect={(token) => {
          setReceiveToken(ALL_TOKENS.find(t => t.symbol === token.symbol) || receiveToken)
          setSwapError(null)
        }}
        tokens={toTokens.map(t => {
          const tb = tokenBalances[t.symbol]
          return { ...t, quantity: tb && tb.balance > 0 ? tb.balance.toFixed(tb.balance < 1 ? 6 : 4) : "0" }
        })}
        selectedSymbol={receiveToken.symbol}
        title={t("swap.to")}
        renderRight={(token) => {
          const change = (token as typeof ALL_TOKENS[0]).change ?? 0
          const price = (token as typeof ALL_TOKENS[0]).price ?? "-"
          return (
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{price}</p>
              <p className={`text-xs font-medium ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
              </p>
            </div>
          )
        }}
      />

      {/* Swap Flow Sheet: aiCheck → confirm → success */}
      <Sheet open={showSuccess} onOpenChange={(o) => { if (!o) { setShowSuccess(false); setSwapStep("aiCheck") } }}>
        <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">

          {/* ── STEP 1: AI CHECK ── */}
          {swapStep === "aiCheck" && (() => {
            const ALL_MESSAGES = [
              t("swap.scan.checkContract"),
              t("swap.scan.checkLiquidity"),
              t("swap.scan.checkSlippage"),
              t("swap.scan.checkRisk"),
            ]
            return (
              <>
                <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
                  <div className="w-8" />
                  <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("swap.scan.title")}</h2>
                  <button onClick={() => setShowSuccess(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                    <X className="w-5 h-5 text-foreground" />
                  </button>
                </header>

                <div className="flex flex-col items-center px-5 pt-6 pb-8 gap-5">
                  <AiCheckStatus
                    status={aiResult}
                    title={
                      aiResult === "checking" ? t("swap.scan.title") :
                      aiResult === "safe" ? t("send.aiSafe") :
                      aiResult === "risky" ? t("send.aiRisky") :
                      t("send.aiDangerous")
                    }
                    description={
                      aiResult === "checking" ? t("swap.scan.desc") :
                      aiResult === "safe" ? t("send.aiSafeDesc") :
                      aiResult === "risky" ? t("send.aiRiskyDesc") :
                      t("send.aiDangerousDesc")
                    }
                  />

                  {aiResult === "checking" && (
                    <>
                      {/* Progress Bar */}
                      <div className="w-full h-0.5 rounded-full bg-outline-variant/30 overflow-hidden -mt-2">
                        <div
                          className="h-full rounded-full bg-primary-container transition-all duration-500"
                          style={{ width: `${scanProgress}%` }}
                        />
                      </div>

                      {/* Scan Messages */}
                      <div className="w-full flex flex-col">
                        {ALL_MESSAGES.map((msg, i) => {
                          const done = i < scanMessages.length
                          const active = i === scanMessages.length && scanProgress < 100
                          const visible = done || active
                          return (
                            <div
                              key={i}
                              className={`flex items-center gap-3 px-1 py-2.5 transition-opacity duration-300 ${i < ALL_MESSAGES.length - 1 ? "border-b border-outline-variant/20" : ""}`}
                              style={{ opacity: visible ? 1 : 0 }}
                            >
                              {done
                                ? <CheckCircle2 className="w-4 h-4 shrink-0 text-primary-container" />
                                : <Loader2 className="w-4 h-4 shrink-0 animate-spin text-on-surface-variant" />
                              }
                              <span className={`text-sm ${done ? "text-foreground" : "text-on-surface-variant"}`}>
                                {done ? msg : t("swap.scan.checking")}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {aiResult !== "checking" && (
                    <button
                      onClick={handleAiContinue}
                      className={`w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-transform ${
                        aiResult === "safe"
                          ? "bg-primary-container text-on-primary-container glow-primary"
                          : "bg-surface-container-high text-foreground"
                      }`}
                    >
                      {aiResult === "safe" ? t("send.continue") : t("send.continueAnyway")}
                    </button>
                  )}
                </div>

                {/* Risk Dialog */}
                <RiskConfirmDialog
                  open={showRiskDialog}
                  level={aiResult === "dangerous" ? "dangerous" : "risky"}
                  title={t("send.riskDialogTitle")}
                  description={t("send.riskDialogDesc")}
                  cancelLabel={t("send.cancel")}
                  confirmLabel={t("send.continueAnyway")}
                  onCancel={() => setShowRiskDialog(false)}
                  onConfirm={handleRiskConfirm}
                />
              </>
            )
          })()}

          {/* ── STEP 2: CONFIRM ── */}
          {swapStep === "confirm" && (<>
            <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
              <button onClick={() => setSwapStep("aiCheck")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
              <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("swap.confirmTitle")}</h2>
              <button onClick={() => setShowSuccess(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <X className="w-5 h-5 text-foreground" />
              </button>
            </header>

            <div className="flex flex-col px-5 pt-5 pb-8 gap-4">
              {/* Token Flow Card */}
              <div className="bg-surface-container-high rounded-2xl overflow-hidden">
                {/* Pay row */}
                <div className="flex items-center justify-between px-4 py-4">
                  <div className="flex items-center gap-3">
                    <TokenIcon symbol={payToken.symbol} logo={payToken.logo} size="w-10 h-10" />
                    <div>
                      <p className="text-xs text-on-surface-variant">{t("swap.sent")}</p>
                      <p className="text-base font-bold text-foreground">{payAmount} {payToken.symbol}</p>
                    </div>
                  </div>
                </div>
                {/* Divider with arrow */}
                <div className="flex items-center gap-3 px-4 py-1 border-t border-b border-outline-variant/30">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center shrink-0">
                    <ArrowUpDown className="w-4 h-4 text-primary-container" />
                  </div>
                  <span className="text-xs text-on-surface-variant">1 {payToken.symbol} ≈ {exchangeRate.toFixed(6).replace(/\.?0+$/, "")} {receiveToken.symbol}</span>
                </div>
                {/* Receive row */}
                <div className="flex items-center justify-between px-4 py-4">
                  <div className="flex items-center gap-3">
                    <TokenIcon symbol={receiveToken.symbol} logo={receiveToken.logo} size="w-10 h-10" />
                    <div>
                      <p className="text-xs text-on-surface-variant">{t("swap.received")}</p>
                      <p className="text-base font-bold text-primary-container">{receiveAmount} {receiveToken.symbol}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="bg-surface-container-high rounded-2xl px-4 py-3 flex flex-col gap-0">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-sm text-on-surface-variant">{t("swap.settings.slippageTitle")}</span>
                  <span className="text-sm font-medium text-foreground">{slippage}%</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-sm text-on-surface-variant">{t("swap.networkFee")}</span>
                  <span className="text-sm font-medium text-foreground">0.0005 USDT</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-sm text-on-surface-variant">{t("swap.settings.riskControlTitle")}</span>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className={`w-3.5 h-3.5 ${smartRiskControl ? "text-primary-container" : "text-on-surface-variant"}`} />
                    <span className={`text-sm font-medium ${smartRiskControl ? "text-primary-container" : "text-on-surface-variant"}`}>
                      {smartRiskControl ? t("common.on") : t("common.off")}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleConfirmSwap}
                className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
              >
                {t("swap.confirmSwap")}
              </button>
              <button
                onClick={() => setShowSuccess(false)}
                className="w-full h-12 rounded-2xl text-on-surface-variant text-sm font-medium active:scale-[0.98] transition-transform"
              >
                {t("token.cancel")}
              </button>
            </div>
          </>)}

          {/* ── STEP 3: SUCCESS ── */}
          {swapStep === "success" && (
            <div className="flex flex-col px-5 pt-6 pb-8 gap-5">
              {/* Success Icon */}
              <div className="flex flex-col items-center gap-3 py-2">
                <SuccessIcon size="sm" />
                <div className="text-center">
                  <p className="text-xl font-bold text-foreground">{t("swap.successTitle")}</p>
                  <p className="text-xs text-on-surface-variant mt-1">{txTime}</p>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-surface-container-high rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-on-surface-variant">{t("swap.sent")}</span>
                  <span className="text-sm font-semibold text-foreground">{payAmount} {payToken.symbol}</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-on-surface-variant">{t("swap.received")}</span>
                  <span className="text-sm font-semibold text-primary-container">{receiveAmount} {receiveToken.symbol}</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-on-surface-variant">{t("swap.networkFee")}</span>
                  <span className="text-sm text-foreground">0.0005 USDT</span>
                </div>

                <button
                  onClick={() => setSummaryExpanded(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 border-t border-outline-variant/30 text-xs text-on-surface-variant active:bg-surface-container-highest/40 transition-colors"
                >
                  <span>{summaryExpanded ? t("tokenInfo.hideDetails") : t("tokenInfo.showDetails")}</span>
                  <ChevronUp className={`w-4 h-4 transition-transform duration-200 ${summaryExpanded ? "" : "rotate-180"}`} />
                </button>

                {summaryExpanded && (
                  <div className="px-4 pb-4 flex flex-col gap-3 border-t border-outline-variant/30 pt-3">
                    <p className="text-xs text-on-surface-variant">{t("swap.txHash")}</p>
                    <div className="flex items-start gap-2 p-3 bg-surface-container-highest rounded-2xl">
                      <p className="text-xs text-foreground break-all leading-relaxed flex-1 font-mono">{txHash}</p>
                      <button onClick={handleCopy} className="shrink-0 p-1 mt-0.5">
                        {copied
                          ? <Check className="w-4 h-4 text-primary-container" />
                          : <Copy className="w-4 h-4 text-on-surface-variant" />
                        }
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => { setShowSuccess(false); setSwapStep("confirm") }}
                className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
              >
                {t("swap.done")}
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
