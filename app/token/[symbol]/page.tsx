"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ClockIcon, ShieldCheck, ChevronRight, Copy, Check, CheckCircle2, Info, X, Loader2 } from "lucide-react"
import { ComposedChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ActionButton } from "@/components/action-button"
import { GroupList } from "@/components/group-list"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"

import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { useTranslation } from "@/lib/language-context"
import { useCurrency, EXCHANGE_RATES } from "@/lib/currency-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS, isWhitelisted } from "@/lib/whitelist-tokens"
import { useWallet } from "@/lib/wallet-context"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TradeAmountDisplay } from "@/components/trade-amount-display"
import { PaymentMethodSelector } from "@/components/payment-method-selector"
import { PercentageButtons } from "@/components/percentage-buttons"
import { NumericKeypad } from "@/components/numeric-keypad"
import { TokenSelectorSheet } from "@/components/token-selector-sheet"
import { SwapSettingsSheet } from "@/components/swap-settings-sheet"
import { AiCheckStatus } from "@/components/ai-check-status"
import { RiskConfirmDialog } from "@/components/risk-confirm-dialog"
import { useTransactions } from "@/lib/transaction-context"
import Image from "next/image"

// Build a lookup map from the whitelist
const tokenData = Object.fromEntries(
  WHITELIST_TOKENS.map((t) => [
    t.symbol,
    {
      name: t.name,
      symbol: t.symbol,
      logo: t.logo,
      price: t.price,
      priceNum: t.priceNum,
      usdtRate: t.priceNum,
      change: `${t.change > 0 ? "+" : ""}${t.change}%`,
      changePositive: t.change >= 0,
      high: t.high,
      low: t.low,
      holding: "0",
      holdingNum: 0,
      holdingValue: "$0 USDT",
      marketCap: t.marketCap,
      totalSupply: t.totalSupply,
      circulation: t.circulation,
      description: t.description,
    },
  ])
)

// Get holdings from tokenBalances (real wallet data)
const getTokenData = (tokenBalances: Record<string, any>, tokenSymbol: string): typeof tokenData[0] => {
  const baseToken = tokenData[tokenSymbol] || tokenData["USDC"]
  const balance = tokenBalances[tokenSymbol]
  
  if (!balance || balance.balance === 0) {
    return {
      ...baseToken,
      holding: "0",
      holdingNum: 0,
      holdingValue: 0
    }
  }
  
  return {
    ...baseToken,
    holding: `${balance.balance.toFixed(balance.balance < 1 ? 6 : 2)} ${tokenSymbol}`,
    holdingNum: balance.balance,
    holdingValue: balance.usdValue
  }
}

function generateCandlestickData(basePrice: number, period: string) {
  const points = period === "1H" ? 12 : period === "1D" ? 24 : period === "1W" ? 14 : 20
  const data = []
  let price = basePrice * 0.97
  for (let i = 0; i < points; i++) {
    const open = price
    const change = (Math.random() - 0.48) * basePrice * 0.03
    const close = Math.max(price + change, basePrice * 0.85)
    const high = Math.max(open, close) + Math.random() * basePrice * 0.01
    const low = Math.min(open, close) - Math.random() * basePrice * 0.01
    const isUp = close >= open
    data.push({
      time: `${i}`,
      open,
      high,
      low,
      close,
      // For stacked bar chart: bottom wick, body, top wick
      bottomWick: low,
      body: [Math.min(open, close), Math.max(open, close)],
      topWick: high,
      isUp,
    })
    price = close
  }
  return data
}

const periods = ["1H", "1D", "1W", "1M", "YTD", "ALL"]

export default function TokenDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t, language } = useTranslation()
  const { currency, currencyInfo, formatCurrency, formatNative } = useCurrency()
  const { buyToken, sellToken, swapTokens, fiatBalance, tokenBalances } = useWallet()
  const { addTransaction } = useTransactions()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const symbol = (params.symbol as string).toUpperCase()
  const token = getTokenData(tokenBalances, symbol)
  
  const [activePeriod, setActivePeriod] = useState("1D")
  const [isStarred, setIsStarred] = useState(false)

  // Load favorite state from localStorage (shared with /markets)
  useEffect(() => {
    const saved = localStorage.getItem("market_favorites")
    if (saved) {
      try {
        const favorites = JSON.parse(saved) as string[]
        setIsStarred(favorites.includes(symbol))
      } catch {}
    }
  }, [symbol])

  // Toggle favorite and save to localStorage
  const toggleFavorite = () => {
    const saved = localStorage.getItem("market_favorites")
    let favorites: string[] = []
    if (saved) {
      try {
        favorites = JSON.parse(saved)
      } catch {}
    }
    
    if (isStarred) {
      favorites = favorites.filter(s => s !== symbol)
    } else {
      favorites = [...favorites, symbol]
    }
    
    localStorage.setItem("market_favorites", JSON.stringify(favorites))
    setIsStarred(!isStarred)
  }
  
  // Flow states
  const [showSendFlow, setShowSendFlow] = useState(false)
  const [showReceiveSheet, setShowReceiveSheet] = useState(false)
  const [showTxHistory, setShowTxHistory] = useState(false)
  
  // Buy/Sell sheet states
  const [showBuyConfirm, setShowBuyConfirm] = useState(false)
  const [buyStep, setBuyStep] = useState<"input" | "aiCheck" | "confirm">("input")
  const [buyAiResult, setBuyAiResult] = useState<"checking" | "safe" | "risky" | "dangerous">("checking")
  const [showBuyRiskDialog, setShowBuyRiskDialog] = useState(false)
  const [buyScanProgress, setBuyScanProgress] = useState(0)
  const [buyScanMessages, setBuyScanMessages] = useState<string[]>([])
  const [buyAmount, setBuyAmount] = useState("")
  const [buyInputMode, setBuyInputMode] = useState<"usdt" | "token">("usdt")
  const [showSellConfirm, setShowSellConfirm] = useState(false)
  const [sellStep, setSellStep] = useState<"input" | "aiCheck" | "confirm">("input")
  const [sellAiResult, setSellAiResult] = useState<"checking" | "safe" | "risky" | "dangerous">("checking")
  const [showSellRiskDialog, setShowSellRiskDialog] = useState(false)
  const [sellScanProgress, setSellScanProgress] = useState(0)
  const [sellScanMessages, setSellScanMessages] = useState<string[]>([])
  const [sellAmount, setSellAmount] = useState("")
  const [sellInputMode, setSellInputMode] = useState<"usdt" | "token">("token")
  const [showTradeSuccess, setShowTradeSuccess] = useState(false)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [copied, setCopied] = useState(false)

  // Pay token selector
  const [showPayTokenSelector, setShowPayTokenSelector] = useState(false)
  const [payToken, setPayToken] = useState<{ symbol: string; name: string; logo: string }>({ symbol: "USDT", name: "Tether USD", logo: "/tokens/usdt.png" })
  const [showReceiveTokenSelector, setShowReceiveTokenSelector] = useState(false)
  const [receiveToken, setReceiveToken] = useState<{ symbol: string; name: string; logo: string }>({ symbol: "USDC", name: "USD Coin", logo: "/tokens/usdc.png" })
  
  // Swap settings
  const [showSwapSettings, setShowSwapSettings] = useState(false)
  const [slippage, setSlippage] = useState("0.5")
  const [gasPriority, setGasPriority] = useState<"auto" | "low" | "medium" | "high">("auto")
  const [smartRiskControl, setSmartRiskControl] = useState(true)
  
  // Available balances for trading - use real wallet balances
  const paymentTokenBalance = tokenBalances[receiveToken.symbol]?.balance || 0
  const availableUsdt = paymentTokenBalance
  const currentTokenBalance = tokenBalances[token.symbol]?.balance || 0
  const availableToken = currentTokenBalance

  const chartData = generateCandlestickData(token.priceNum, activePeriod)

  // Buy computed values
  const buyAmountNum = parseFloat(buyAmount) || 0
  const buyUsdtSpent = buyInputMode === "usdt"
    ? buyAmountNum
    : buyAmountNum * token.usdtRate
  const buyTokenReceive = buyInputMode === "usdt"
    ? (buyAmountNum / token.usdtRate).toFixed(6)
    : buyAmountNum.toFixed(6)
  const buyUsdtAmount = buyUsdtSpent

  // Sell computed values
  const sellAmountNum = parseFloat(sellAmount) || 0
  const sellTokenAmount = sellInputMode === "token"
    ? sellAmountNum
    : (sellAmountNum / (EXCHANGE_RATES[currency] || 1)) / token.usdtRate
  const sellUsdtAmount = sellInputMode === "token"
    ? (sellAmountNum * token.usdtRate).toFixed(2)
    : (sellAmountNum / (EXCHANGE_RATES[currency] || 1)).toFixed(2)

  const txHash = "0x8f3c9a2b4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  const txTime = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-")

  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function handleBuyClick() {
    setTradeType("buy")
    setBuyStep("input")
    setBuyAmount("")
    setShowBuyConfirm(true)
  }
  
  function handleBuyAmountPercent(percent: number) {
    const availableFiat = availableUsdt * (EXCHANGE_RATES[currency] || 1)
    const base = buyInputMode === "usdt" ? availableFiat : availableUsdt / token.usdtRate
    const decimals = buyInputMode === "usdt" ? 2 : 6
    setBuyAmount((base * percent / 100).toFixed(decimals))
  }
  
  function handleBuyProceed() {
    if (!buyAmount || parseFloat(buyAmount) <= 0) return
    // Start AI check
    setBuyAiResult("checking")
    setBuyScanProgress(0)
    setBuyScanMessages([])
    setBuyStep("aiCheck")
    
    // Simulate progressive scan (like swap)
    const messages = [
      t("swap.scan.checkContract"),
      t("swap.scan.checkLiquidity"),
      t("swap.scan.checkSlippage"),
      t("swap.scan.checkRisk"),
    ]
    let i = 0
    const interval = setInterval(() => {
      i++
      setBuyScanProgress(Math.min((i / messages.length) * 100, 100))
      if (i <= messages.length) {
        setBuyScanMessages(messages.slice(0, i))
      }
      if (i >= messages.length) {
        clearInterval(interval)
        setTimeout(() => {
          const rand = Math.random()
          const result = rand < 0.8 ? "safe" : rand < 0.95 ? "risky" : "dangerous"
          setBuyAiResult(result)
        }, 400)
      }
    }, 600)
  }
  
  function handleBuyAiContinue() {
    if (buyAiResult === "safe") {
      setBuyStep("confirm")
    } else {
      setShowBuyRiskDialog(true)
    }
  }
  
  function handleBuyRiskConfirm() {
    setShowBuyRiskDialog(false)
    setBuyStep("confirm")
  }

  function handleSellClick() {
    setTradeType("sell")
    setSellStep("input")
    setSellAmount("")
    setShowSellConfirm(true)
  }
  
  function handleSellAmountPercent(percent: number) {
    const availableTokenFiat = availableToken * token.usdtRate * (EXCHANGE_RATES[currency] || 1)
    const base = sellInputMode === "token" ? availableToken : availableTokenFiat
    const decimals = sellInputMode === "token" ? 4 : 2
    setSellAmount((base * percent / 100).toFixed(decimals))
  }
  
  function handleSellProceed() {
    if (!sellAmount || parseFloat(sellAmount) <= 0) return
    // Start AI check
    setSellAiResult("checking")
    setSellScanProgress(0)
    setSellScanMessages([])
    setSellStep("aiCheck")
    
    // Simulate progressive scan (like swap)
    const messages = [
      t("swap.scan.checkContract"),
      t("swap.scan.checkLiquidity"),
      t("swap.scan.checkSlippage"),
      t("swap.scan.checkRisk"),
    ]
    let i = 0
    const interval = setInterval(() => {
      i++
      setSellScanProgress(Math.min((i / messages.length) * 100, 100))
      if (i <= messages.length) {
        setSellScanMessages(messages.slice(0, i))
      }
      if (i >= messages.length) {
        clearInterval(interval)
        setTimeout(() => {
          const rand = Math.random()
          const result = rand < 0.8 ? "safe" : rand < 0.95 ? "risky" : "dangerous"
          setSellAiResult(result)
        }, 400)
      }
    }, 600)
  }
  
  function handleSellAiContinue() {
    if (sellAiResult === "safe") {
      setSellStep("confirm")
    } else {
      setShowSellRiskDialog(true)
    }
  }
  
  function handleSellRiskConfirm() {
    setShowSellRiskDialog(false)
    setSellStep("confirm")
  }

  function handleConfirmTrade() {
    // receiveToken is the payment/receive token (default USDC)
    const paymentToken = receiveToken
    
    if (tradeType === "buy" && buyUsdtSpent > 0) {
      // Buy: swap payment token (e.g. USDC) for current token
      // Decrease payment token, increase current token
      const receiveAmt = parseFloat(buyTokenReceive)
      swapTokens(
        paymentToken.symbol,
        buyUsdtSpent,
        paymentToken.name,
        paymentToken.logo,
        1, // Stablecoin price = 1 USD
        token.symbol,
        receiveAmt,
        token.name,
        token.logo,
        token.usdtRate
      )
      
      // Record swap transaction
      addTransaction({
        type: "swap",
        status: "success",
        symbol: token.symbol,
        amount: `+${receiveAmt}`,
        usdValue: buyUsdtSpent,
        fromSymbol: paymentToken.symbol,
        fromAmount: `-${buyUsdtSpent}`,
        toSymbol: token.symbol,
        toAmount: `+${receiveAmt}`,
      })
    } else if (tradeType === "sell" && sellTokenAmount > 0) {
      // Sell: swap current token for payment token (e.g. USDC)
      // Decrease current token, increase payment token
      const receiveAmt = parseFloat(sellUsdtAmount)
      swapTokens(
        token.symbol,
        sellTokenAmount,
        token.name,
        token.logo,
        token.usdtRate,
        paymentToken.symbol,
        receiveAmt,
        paymentToken.name,
        paymentToken.logo,
        1 // Stablecoin price = 1 USD
      )
      
      // Record swap transaction
      addTransaction({
        type: "swap",
        status: "success",
        symbol: paymentToken.symbol,
        amount: `+${receiveAmt}`,
        usdValue: receiveAmt,
        fromSymbol: token.symbol,
        fromAmount: `-${sellTokenAmount}`,
        toSymbol: paymentToken.symbol,
        toAmount: `+${receiveAmt}`,
      })
    }
    
    setShowBuyConfirm(false)
    setShowSellConfirm(false)
    setShowTradeSuccess(true)
  }

  function handleBuyKeyPress(key: string) {
    if (key === "backspace") {
      setBuyAmount(prev => prev.slice(0, -1))
    } else if (key === "." && !buyAmount.includes(".")) {
      setBuyAmount(prev => prev + ".")
    } else if (/[0-9]/.test(key)) {
      setBuyAmount(prev => prev + key)
    }
  }

  function handleSellKeyPress(key: string) {
    if (key === "backspace") {
      setSellAmount(prev => prev.slice(0, -1))
    } else if (key === "." && !sellAmount.includes(".")) {
      setSellAmount(prev => prev + ".")
    } else if (/[0-9]/.test(key)) {
      setSellAmount(prev => prev + key)
    }
  }

  const actionButtons = [
    { icon: Send, labelKey: "home.send", onClick: () => setShowSendFlow(true) },
    { icon: QrCode, labelKey: "home.receive", onClick: () => setShowReceiveSheet(true) },
    { icon: DollarSign, labelKey: "home.cashBuy", onClick: () => setShowBuyFlow(true) },
    { icon: ClockIcon, labelKey: "home.history", onClick: () => setShowTxHistory(true) },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-4 shrink-0">
        <button
          onClick={() => router.push("/home")}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container-high shrink-0">
            <Image src={token.logo} alt={token.name} width={32} height={32} className="w-full h-full object-cover" />
          </div>
          <span className="text-base font-semibold text-foreground">{token.name}</span>
          {isWhitelisted(symbol) && <ShieldCheck className="w-4 h-4 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />}
        </div>

        <button
          onClick={toggleFavorite}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"
        >
          <Star
            className="w-5 h-5 transition-colors"
            fill={isStarred ? "var(--primary-container)" : "none"}
            stroke={isStarred ? "var(--primary-container)" : "currentColor"}
            style={{ color: isStarred ? undefined : "var(--on-surface-variant)" }}
          />
        </button>
      </header>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Price Section */}
        <div className="px-5 mb-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[32px] font-bold text-foreground tracking-tight">
                  {token.price}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <span className={`text-sm font-medium ${token.changePositive ? "text-positive" : "text-negative"}`}>
                  {token.change} ({t("token.today")})
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-on-surface-variant">{t("token.high")}</p>
              <p className="text-sm font-medium text-foreground">{token.high}</p>
              <p className="text-xs text-on-surface-variant mt-2">{t("token.low")}</p>
              <p className="text-sm font-medium text-foreground">{token.low}</p>
            </div>
          </div>
        </div>

        {/* Chart - Candlestick */}
        <div className="mb-3">
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
                <XAxis dataKey="time" hide />
                <YAxis domain={["auto", "auto"]} hide />
                <Tooltip
                  contentStyle={{ background: "var(--surface-container-high)", border: "1px solid var(--outline-variant)", borderRadius: 8 }}
                  labelStyle={{ color: "var(--on-surface-variant)", fontSize: 12 }}
                  formatter={(value: number | number[], name: string) => {
                    if (Array.isArray(value)) return [`$${value[0].toFixed(2)} - $${value[1].toFixed(2)}`, t("token.range")]
                    return [`$${value.toFixed(2)}`, name === "high" ? t("token.high") : name === "low" ? t("token.low") : t("token.price")]
                  }}
                />
                {/* Wick lines */}
                {chartData.map((entry, index) => (
                  <ReferenceLine
                    key={`wick-${index}`}
                    segment={[
                      { x: entry.time, y: entry.low },
                      { x: entry.time, y: entry.high }
                    ]}
                    stroke={entry.isUp ? "#30a46c" : "#e5484d"}
                    strokeWidth={1}
                  />
                ))}
                {/* Candle bodies */}
                <Bar dataKey="body" barSize={8}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.isUp ? "#30a46c" : "#e5484d"} />
                  ))}
                </Bar>
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Period tabs */}
          <div className="flex items-center justify-between mt-3 px-4">
            {periods.map((p) => (
              <button
                key={p}
                onClick={() => setActivePeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activePeriod === p
                    ? "bg-[#a078ff]/20 text-primary-container"
                    : "text-on-surface-variant hover:text-[#cbc3d7]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mx-5 mb-6 flex gap-3">
          {actionButtons.map((action) => (
            <ActionButton
              key={action.labelKey}
              icon={action.icon}
              label={t(action.labelKey)}
              onClick={action.onClick}
              isLightMode={isLightMode}
            />
          ))}
        </div>

        {/* Holdings */}
        <div className="mx-5 mb-5">
          <h2 className="text-base font-semibold text-foreground mb-3">{t("token.holdings")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div
              className="p-4 rounded-2xl"
              style={isLightMode
                ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
                : { backgroundColor: "var(--surface-container-high)" }
              }
            >
              <p className="text-xs text-on-surface-variant mb-1.5">{t("token.holdingsAmount")}</p>
              <p className="text-base font-semibold text-foreground">{token.holding}</p>
            </div>
            <div
              className="p-4 rounded-2xl"
              style={isLightMode
                ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
                : { backgroundColor: "var(--surface-container-high)" }
              }
            >
              <p className="text-xs text-on-surface-variant mb-1.5">{t("token.holdingsValue")}</p>
              <p className="text-base font-semibold text-foreground">{formatCurrency(typeof token.holdingValue === 'number' ? token.holdingValue : 0)}</p>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="mx-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-foreground">{t("token.marketIndicators")}</h2>
            <span className="text-xs text-on-surface-variant">{t("token.dataBy")}</span>
          </div>
          <GroupList
            items={[
              { label: t("tokenInfo.name"),        value: token.name },
              { label: t("tokenInfo.symbol"),      value: token.symbol },
              { label: t("tokenInfo.marketCap"),   value: token.marketCap },
              { label: t("tokenInfo.totalSupply"), value: token.totalSupply },
              { label: t("tokenInfo.circulation"), value: token.circulation },
            ]}
          />
        </div>

        {/* Project Description */}
        <div className="mx-5 mb-5">
          <div className="flex items-center gap-1.5 mb-3">
            <h2 className="text-base font-semibold text-foreground">{t("token.about")}</h2>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{typeof token.description === 'object' ? token.description[language as keyof typeof token.description] || token.description['en'] : token.description}</p>
        </div>
      </div>

      {/* Sticky bottom buttons */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-10 pt-4 border-t border-outline-variant/30 flex gap-4 bg-background">
        <button
          onClick={handleBuyClick}
          className="flex-1 h-12 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98]"
          style={{ backgroundColor: 'rgba(12,166,120,0.15)', color: 'var(--positive, #0CA678)' }}
        >
          {t("token.buy")}
        </button>
        <button
          onClick={handleSellClick}
          className="flex-1 h-12 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98]"
          style={{ backgroundColor: 'rgba(226,75,74,0.12)', color: 'var(--negative, #E24B4A)' }}
        >
          {t("token.sell")}
        </button>
      </div>

      {/* Send Flow */}
      {/* Buy Flow */}
      <BuyFlow
        open={showBuyFlow}
        onClose={() => setShowBuyFlow(false)}
        preselectedToken={token.symbol}
      />

      {/* Transaction History */}
      <TransactionHistorySheet
        isOpen={showTxHistory}
        onClose={() => setShowTxHistory(false)}
        tokenSymbol={token.symbol}
      />

      {/* Buy Flow Sheet */}
      <Sheet open={showBuyConfirm} onOpenChange={(o) => { if (!o) { setShowBuyConfirm(false); setBuyStep("input") } }}>
        <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            {buyStep !== "input" ? (
              <button onClick={() => setBuyStep(buyStep === "confirm" ? "aiCheck" : "input")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {buyStep === "input" ? `${t("token.buyTitle")} ${token.symbol}` : buyStep === "aiCheck" ? t("send.aiCheckTitle") : t("token.confirmBuy")}
            </h1>
            <button onClick={() => setShowBuyConfirm(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          {buyStep === "input" ? (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Payment Method Selector */}
              <div className="px-5 pt-3 shrink-0">
                <PaymentMethodSelector
                  tokenSymbol={payToken.symbol}
                  tokenLogo={payToken.logo}
                  label={t("token.pay")}
                  onOpenSelector={() => setShowPayTokenSelector(true)}
                  onOpenSettings={() => setShowSwapSettings(true)}
                  slippage={slippage}
                  gasPriority={gasPriority}
                  smartRiskControl={smartRiskControl}
                />
              </div>

              {/* Amount Display - centered */}
              <div className="flex-1 flex items-center justify-center">
                <TradeAmountDisplay
                  amount={buyInputMode === "usdt" ? buyAmount : (buyAmountNum > 0 ? buyTokenReceive : "0")}
                  currencySymbol={buyInputMode === "usdt" ? currencyInfo.symbol : ""}
                  availableBalance={`${formatCurrency(availableUsdt)} ${t("token.available")}`}
                />
              </div>

              {/* Bottom: percentage + keypad + button */}
              <div className="shrink-0">
                <div className="px-5 mb-3">
                  <PercentageButtons
                    options={[25, 50, 75, 100]}
                    onSelect={handleBuyAmountPercent}
                    maxLabel="Max"
                  />
                </div>
                <div className="px-5">
                  <NumericKeypad onKeyPress={handleBuyKeyPress} />
                </div>
                <div className="px-5 pb-6 pt-3">
                  <button
                    onClick={handleBuyProceed}
                    disabled={!buyAmount || buyUsdtSpent <= 0}
                    className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                      buyAmount && buyUsdtSpent > 0
                        ? buyUsdtSpent > availableUsdt
                          ? "bg-destructive/80 text-on-error"
                          : "bg-primary-container text-on-primary-container glow-primary"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                  >
                    {buyAmount && buyUsdtSpent > availableUsdt
                      ? t("token.insufficientBalance")
                      : t("token.buyTitle")}
                  </button>
                </div>
              </div>
            </div>
          ) : buyStep === "aiCheck" ? (() => {
            const ALL_MESSAGES = [
              t("swap.scan.checkContract"),
              t("swap.scan.checkLiquidity"),
              t("swap.scan.checkSlippage"),
              t("swap.scan.checkRisk"),
            ]
            return (
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 flex flex-col items-center px-5 pt-6 gap-5 overflow-y-auto">
                  <AiCheckStatus
                    status={buyAiResult}
                    title={
                      buyAiResult === "checking" ? t("swap.scan.title") :
                      buyAiResult === "safe" ? t("send.aiSafe") :
                      buyAiResult === "risky" ? t("send.aiRisky") :
                      t("send.aiDangerous")
                    }
                    description={
                      buyAiResult === "checking" ? t("swap.scan.desc") :
                      buyAiResult === "safe" ? t("send.aiSafeDesc") :
                      buyAiResult === "risky" ? t("send.aiRiskyDesc") :
                      t("send.aiDangerousDesc")
                    }
                  />
                  
                  {buyAiResult === "checking" && (
                    <>
                      {/* Progress Bar */}
                      <div className="w-full h-0.5 rounded-full bg-outline-variant/30 overflow-hidden -mt-2">
                        <div
                          className="h-full rounded-full bg-primary-container transition-all duration-500"
                          style={{ width: `${buyScanProgress}%` }}
                        />
                      </div>

                      {/* Scan Messages */}
                      <div className="w-full flex flex-col">
                        {ALL_MESSAGES.map((msg, i) => {
                          const done = i < buyScanMessages.length
                          const active = i === buyScanMessages.length && buyScanProgress < 100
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
                </div>
                
                {buyAiResult !== "checking" && (
                  <div className="px-6 pb-8 pt-4 shrink-0">
                    <button
                      onClick={handleBuyAiContinue}
                      className={`w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-transform ${
                        buyAiResult === "safe"
                          ? "bg-primary-container text-on-primary-container glow-primary"
                          : "bg-surface-container-high text-foreground"
                      }`}
                    >
                      {buyAiResult === "safe" ? t("send.continue") : t("send.continueAnyway")}
                    </button>
                  </div>
                )}
              </div>
            )
          })() : (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                <div className="flex flex-col items-center py-8">
                  <p className="text-sm text-on-surface-variant mb-2">{t("token.estimatedReceive")}</p>
                  <p className="text-[36px] font-bold text-primary-container leading-tight">{buyTokenReceive}</p>
                  <p className="text-lg text-on-surface-variant mt-1">{token.symbol}</p>
                  <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-weak">
                    <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                  </div>
                </div>

                <div className="bg-surface-container-high rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                    <span className="text-sm text-on-surface-variant">{t("token.payAmount")}</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(buyUsdtSpent)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                    <span className="text-sm text-on-surface-variant">{t("token.networkFee")}</span>
                    <span className="text-sm text-foreground">{formatCurrency(0.0005)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm text-on-surface-variant">{t("token.maxSlippage")}</span>
                    <span className="text-sm text-primary-container">0.5%</span>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-8 pt-4 flex flex-col gap-3 shrink-0">
                <button
                  onClick={handleConfirmTrade}
                  className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
                >
                  {t("token.confirmTrade")}
                </button>
                <button
                  onClick={() => setShowBuyConfirm(false)}
                  className="w-full h-12 rounded-2xl text-on-surface-variant text-sm font-medium active:scale-[0.98] transition-transform"
                >
                  {t("token.cancel")}
                </button>
              </div>
            </div>
          )}
          
          {/* Buy Risk Dialog */}
          <RiskConfirmDialog
            open={showBuyRiskDialog}
            level={buyAiResult === "dangerous" ? "dangerous" : "risky"}
            title={t("send.riskDialogTitle")}
            description={t("send.riskDialogDesc")}
            cancelLabel={t("send.cancel")}
            confirmLabel={t("send.continueAnyway")}
            onCancel={() => setShowBuyRiskDialog(false)}
            onConfirm={handleBuyRiskConfirm}
          />
        </SheetContent>
      </Sheet>

      {/* Sell Flow Sheet */}
      <Sheet open={showSellConfirm} onOpenChange={(o) => { if (!o) { setShowSellConfirm(false); setSellStep("input") } }}>
        <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            {sellStep !== "input" ? (
              <button onClick={() => setSellStep(sellStep === "confirm" ? "aiCheck" : "input")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {sellStep === "input" ? `${t("token.sellTitle")} ${token.symbol}` : sellStep === "aiCheck" ? t("send.aiCheckTitle") : t("token.confirmSell")}
            </h1>
            <button onClick={() => setShowSellConfirm(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          {sellStep === "input" ? (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Receive Token Selector */}
              <div className="px-5 pt-3 shrink-0">
                <PaymentMethodSelector
                  tokenSymbol={receiveToken.symbol}
                  tokenLogo={receiveToken.logo}
                  label={t("token.receive")}
                  onOpenSelector={() => setShowReceiveTokenSelector(true)}
                  onOpenSettings={() => setShowSwapSettings(true)}
                  slippage={slippage}
                  gasPriority={gasPriority}
                  smartRiskControl={smartRiskControl}
                />
              </div>

              {/* Amount Display - centered */}
              <div className="flex-1 flex items-center justify-center">
                <TradeAmountDisplay
                  amount={sellInputMode === "token" ? sellAmount : (sellAmountNum > 0 ? sellTokenAmount.toFixed(6) : "0")}
                  currencySymbol={sellInputMode === "usdt" ? currencyInfo.symbol : ""}
                  availableBalance={`${availableToken.toFixed(4)} ${token.symbol} ${t("token.available")}`}
                />
              </div>

              {/* Bottom: percentage + keypad + button */}
              <div className="shrink-0">
                <div className="px-5 mb-3">
                  <PercentageButtons
                    options={[25, 50, 75, 100]}
                    onSelect={handleSellAmountPercent}
                    maxLabel="Max"
                  />
                </div>
                <div className="px-5">
                  <NumericKeypad onKeyPress={handleSellKeyPress} />
                </div>
                <div className="px-5 pb-6 pt-3">
                  <button
                    onClick={handleSellProceed}
                    disabled={!sellAmount || sellTokenAmount <= 0}
                    className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                      sellAmount && sellTokenAmount > 0
                        ? sellTokenAmount > availableToken
                          ? "bg-destructive/80 text-on-error"
                          : "bg-primary-container text-on-primary-container glow-primary"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                  >
                    {sellAmount && sellTokenAmount > availableToken
                      ? t("token.insufficientBalance")
                      : t("token.sellTitle")}
                  </button>
                </div>
              </div>
            </div>
          ) : sellStep === "aiCheck" ? (() => {
            const ALL_MESSAGES = [
              t("swap.scan.checkContract"),
              t("swap.scan.checkLiquidity"),
              t("swap.scan.checkSlippage"),
              t("swap.scan.checkRisk"),
            ]
            return (
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 flex flex-col items-center px-5 pt-6 gap-5 overflow-y-auto">
                  <AiCheckStatus
                    status={sellAiResult}
                    title={
                      sellAiResult === "checking" ? t("swap.scan.title") :
                      sellAiResult === "safe" ? t("send.aiSafe") :
                      sellAiResult === "risky" ? t("send.aiRisky") :
                      t("send.aiDangerous")
                    }
                    description={
                      sellAiResult === "checking" ? t("swap.scan.desc") :
                      sellAiResult === "safe" ? t("send.aiSafeDesc") :
                      sellAiResult === "risky" ? t("send.aiRiskyDesc") :
                      t("send.aiDangerousDesc")
                    }
                  />
                  
                  {sellAiResult === "checking" && (
                    <>
                      {/* Progress Bar */}
                      <div className="w-full h-0.5 rounded-full bg-outline-variant/30 overflow-hidden -mt-2">
                        <div
                          className="h-full rounded-full bg-primary-container transition-all duration-500"
                          style={{ width: `${sellScanProgress}%` }}
                        />
                      </div>

                      {/* Scan Messages */}
                      <div className="w-full flex flex-col">
                        {ALL_MESSAGES.map((msg, i) => {
                          const done = i < sellScanMessages.length
                          const active = i === sellScanMessages.length && sellScanProgress < 100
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
                </div>
                
                {sellAiResult !== "checking" && (
                  <div className="px-6 pb-8 pt-4 shrink-0">
                    <button
                      onClick={handleSellAiContinue}
                      className={`w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-transform ${
                        sellAiResult === "safe"
                          ? "bg-primary-container text-on-primary-container glow-primary"
                          : "bg-surface-container-high text-foreground"
                      }`}
                    >
                      {sellAiResult === "safe" ? t("send.continue") : t("send.continueAnyway")}
                    </button>
                  </div>
                )}
              </div>
            )
          })() : (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                <div className="flex flex-col items-center py-8">
                  <p className="text-sm text-on-surface-variant mb-2">{t("token.estimatedReceive")}</p>
                  <p className="text-[36px] font-bold text-primary-container leading-tight">{formatCurrency(parseFloat(sellUsdtAmount))}</p>
                  <p className="text-sm text-on-surface-variant mt-1">{currencyInfo.code}</p>
                  <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-weak">
                    <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                  </div>
                </div>

                <div className="bg-surface-container-high rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                    <span className="text-sm text-on-surface-variant">{t("token.sellAmount")}</span>
                    <span className="text-sm font-medium text-foreground">{sellTokenAmount.toFixed(6)} {token.symbol}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                    <span className="text-sm text-on-surface-variant">{t("token.networkFee")}</span>
                    <span className="text-sm text-foreground">{formatCurrency(0.0005)}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <span className="text-sm text-on-surface-variant">{t("token.maxSlippage")}</span>
                    <span className="text-sm text-primary-container">0.5%</span>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-8 pt-4 flex flex-col gap-3 shrink-0">
                <button
                  onClick={handleConfirmTrade}
                  className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
                >
                  {t("token.confirmTrade")}
                </button>
                <button
                  onClick={() => setShowSellConfirm(false)}
                  className="w-full h-12 rounded-2xl text-on-surface-variant text-sm font-medium active:scale-[0.98] transition-transform"
                >
                  {t("token.cancel")}
                </button>
              </div>
            </div>
          )}
          
          {/* Sell Risk Dialog */}
          <RiskConfirmDialog
            open={showSellRiskDialog}
            level={sellAiResult === "dangerous" ? "dangerous" : "risky"}
            title={t("send.riskDialogTitle")}
            description={t("send.riskDialogDesc")}
            cancelLabel={t("send.cancel")}
            confirmLabel={t("send.continueAnyway")}
            onCancel={() => setShowSellRiskDialog(false)}
            onConfirm={handleSellRiskConfirm}
          />
        </SheetContent>
      </Sheet>

      {/* Trade Success Sheet */}

      <Sheet open={showTradeSuccess} onOpenChange={setShowTradeSuccess}>
        <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <div className="px-6 pt-8 pb-6">
            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-primary-container/20 flex items-center justify-center">
                    <Check className="w-7 h-7 text-primary-container" strokeWidth={2.5} />
                  </div>
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">{t("token.tradeSuccess")}</h2>
              <p className="text-[32px] font-bold text-primary-container leading-tight">
                {tradeType === "buy" 
                  ? `+${(buyUsdtAmount / token.usdtRate).toFixed(6)} ${token.symbol}`
                  : `+${sellUsdtAmount} USDT`
                }
              </p>
              <p className="text-sm text-on-surface-variant mt-1">{txTime}</p>
            </div>

            <div className="bg-surface-container-high rounded-2xl p-4 mb-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">
                  {tradeType === "buy" ? t("token.payAmount") : t("token.sellAmount")}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {tradeType === "buy" ? formatCurrency(buyUsdtAmount) : `${sellTokenAmount.toFixed(6)} ${token.symbol}`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("token.rate")}</span>
                <span className="text-sm text-foreground">1 {token.symbol} = {formatCurrency(token.usdtRate)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("token.fee")}</span>
                <span className="text-sm text-foreground">{formatCurrency(0.0005)}</span>
              </div>
            </div>

            <div className="bg-surface-container-high rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-on-surface-variant">{t("token.txHash")}</span>
                <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-primary-container">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t("token.copied") : t("token.copy")}
                </button>
              </div>
              <p className="text-xs text-foreground break-all leading-relaxed">{txHash}</p>
            </div>
          </div>

          <div className="px-6 pb-8 shrink-0">
            <button
              onClick={() => setShowTradeSuccess(false)}
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
            >
              {t("token.done")}
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Flow Components */}
      <SendFlow
        open={showSendFlow}
        onClose={() => setShowSendFlow(false)}
        preselectedToken={token.symbol}
      />

      <ReceiveSheet
        open={showReceiveSheet}
        onClose={() => setShowReceiveSheet(false)}
      />

      {/* Pay Token Selector — buying: user pays with tokens they own */}
      <TokenSelectorSheet
        open={showPayTokenSelector}
        onClose={() => setShowPayTokenSelector(false)}
        onSelect={(sym, name, logo) => { setPayToken({ symbol: sym, name, logo }); setBuyAmount("") }}
        title={t("token.youPay")}
        excludeSymbol={token.symbol}
        onlyOwned
      />

      {/* Receive Token Selector — selling: user receives any token */}
      <TokenSelectorSheet
        open={showReceiveTokenSelector}
        onClose={() => setShowReceiveTokenSelector(false)}
        onSelect={(sym, name, logo) => { setReceiveToken({ symbol: sym, name, logo }); setSellAmount("") }}
        title={t("token.youReceive")}
        excludeSymbol={token.symbol}
      />

      {/* Swap Settings Sheet */}
      <SwapSettingsSheet
        open={showSwapSettings}
        onClose={() => setShowSwapSettings(false)}
        slippage={slippage}
        onSlippageChange={setSlippage}
        gasPriority={gasPriority}
        onGasPriorityChange={setGasPriority}
        smartRiskControl={smartRiskControl}
        onSmartRiskControlChange={setSmartRiskControl}
      />
    </div>
  )
}
