"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { ChevronDown, ArrowUpDown, ChevronUp, ShieldCheck, Wallet, Info } from "lucide-react"
import { SwapSettingsControl, type SwapSettingsValues } from "@/components/swap-settings-control"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

import { TokenSelectSheet, type SelectableToken } from "@/components/token-select-sheet"
import { useCurrency } from "@/lib/currency-context"
import { useWallet } from "@/lib/wallet-context"
import { useTransactions } from "@/lib/transaction-context"
import Image from "next/image"
import { SwapCard } from "@/components/swap-card"
import { TradeFlowSheet } from "@/components/trade-flow-sheet"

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
  const { tokenBalances, swapTokens } = useWallet()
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
  const [receiveAmountInput, setReceiveAmountInput] = useState("")
  const [editingField, setEditingField] = useState<"pay" | "receive">("pay")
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
  const [showTradeFlow, setShowTradeFlow] = useState(false)
  const [settings, setSettings] = useState<SwapSettingsValues>({ slippage: "0.5", gasPriority: "auto", aiRiskControl: true })
  const [summaryExpanded, setSummaryExpanded] = useState(false)

  // Convert: payAmount of payToken → receiveToken (bidirectional)
  // Using USD price: payAmount * (payToken.priceNum / receiveToken.priceNum)
  const exchangeRate = payToken.priceNum / receiveToken.priceNum
  const reverseExchangeRate = receiveToken.priceNum / payToken.priceNum
  
  // Calculate derived values based on which field is being edited
  const receiveAmount = editingField === "pay" 
    ? (payAmount && parseFloat(payAmount) > 0
      ? (parseFloat(payAmount) * exchangeRate).toFixed(6).replace(/\.?0+$/, "")
      : "")
    : receiveAmountInput
    
  const displayPayAmount = editingField === "receive"
    ? (receiveAmountInput && parseFloat(receiveAmountInput) > 0
      ? (parseFloat(receiveAmountInput) * reverseExchangeRate).toFixed(6).replace(/\.?0+$/, "")
      : "")
    : payAmount

  const payBalance = tokenBalances[payToken.symbol]?.balance ?? 0
  const payAmountNum = parseFloat(displayPayAmount) || 0
  const isInsufficientBalance = payAmountNum > 0 && payAmountNum > payBalance
  const canSwap = !isInsufficientBalance && payAmountNum > 0 && !!receiveAmount

  function handleSwapConfirm() {
    const payAmountNum = parseFloat(displayPayAmount) || 0
    const receiveAmountNum = parseFloat(receiveAmount) || 0
    
    // Update wallet balances
    swapTokens(
      payToken.symbol,
      payAmountNum,
      payToken.name,
      payToken.logo,
      payToken.priceNum,
      receiveToken.symbol,
      receiveAmountNum,
      receiveToken.name,
      receiveToken.logo,
      receiveToken.priceNum
    )
    
    // Record swap transaction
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
  }

  function handleSwapDirection() {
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
                value={editingField === "pay" ? payAmount : displayPayAmount}
                onChange={e => {
                  setEditingField("pay")
                  setPayAmount(e.target.value)
                }}
                onFocus={() => setEditingField("pay")}
                className="bg-transparent text-[36px] font-semibold text-foreground w-[55%] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
            <p className={`text-sm transition-colors ${isInsufficientBalance ? "text-[var(--color-error)]" : "text-on-surface-variant"}`}>
              {t("swap.balance")}: {payBalance.toFixed(payToken.symbol === 'ETH' ? 6 : 2)} {payToken.symbol}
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
              <input
                type="number"
                value={editingField === "receive" ? receiveAmountInput : receiveAmount}
                onChange={e => {
                  setEditingField("receive")
                  setReceiveAmountInput(e.target.value)
                }}
                onFocus={() => setEditingField("receive")}
                className="bg-transparent text-[36px] font-semibold text-foreground w-[55%] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="0"
              />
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
          <SwapSettingsControl values={settings} onChange={setSettings} />
        </div>

        {/* Swap Button */}
        <button
          onClick={() => canSwap && setShowTradeFlow(true)}
          disabled={!canSwap}
          className={`mt-8 w-full h-14 rounded-2xl text-base font-semibold transition-all ${
            isInsufficientBalance
              ? "bg-destructive/15 text-[var(--color-error)] cursor-not-allowed"
              : canSwap
              ? "bg-primary-container text-on-primary-container active:scale-[0.98] glow-primary"
              : "bg-surface-container-high text-on-surface-variant cursor-not-allowed opacity-50"
          }`}
        >
          {isInsufficientBalance ? t("swap.insufficientBalance") : t("swap.swap")}
        </button>

        {/* Security Footer */}
        <div className="flex items-center justify-center gap-2 mt-8">
          <ShieldCheck className="w-5 h-5 text-on-surface-variant" />
          <span className="text-xs text-on-surface-variant">{t("swap.protectedBy")}</span>
        </div>
      </main>

      <BottomNav active="swap" />

      {/* From token select sheet — only tokens with balance */}
      <TokenSelectSheet
        open={showPaySheet}
        onClose={() => setShowPaySheet(false)}
        onSelect={(token) => {
          setPayToken(ALL_TOKENS.find(t => t.symbol === token.symbol) || payToken)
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
            <div className="flex flex-col gap-0">
              <p className="text-base font-medium text-foreground leading-6 h-6">{price}</p>
              <p className={`text-sm font-medium leading-5 h-5 ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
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
            <div className="flex flex-col gap-0">
              <p className="text-base font-medium text-foreground leading-6 h-6">{price}</p>
              <p className={`text-sm font-medium leading-5 h-5 ${change >= 0 ? "text-green-400" : "text-red-400"}`}>
                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
              </p>
            </div>
          )
        }}
      />

      {/* Trade Flow Sheet */}
      <TradeFlowSheet
        open={showTradeFlow}
        onClose={() => setShowTradeFlow(false)}
        config={{
          type: "swap",
          paySymbol: payToken.symbol,
          payAmount: payAmount,
          payLogo: payToken.logo,
          receiveSymbol: receiveToken.symbol,
          receiveAmount: receiveAmount,
          receiveLogo: receiveToken.logo,
          exchangeRate: exchangeRate,
          networkFee: "0.0005 USDT",
          slippage: settings.slippage,
          aiRiskControl: settings.aiRiskControl,
          onConfirm: handleSwapConfirm,
        }}
      />
    </div>
  )
}
