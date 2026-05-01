"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ClockIcon, HelpCircle, ShieldCheck, ChevronRight, Copy, Check, CheckCircle2, ArrowDownLeft, Info, X } from "lucide-react"
import { ComposedChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { useTranslation } from "@/lib/language-context"
import { useCurrency, EXCHANGE_RATES } from "@/lib/currency-context"
import { WHITELIST_TOKENS, isWhitelisted } from "@/lib/whitelist-tokens"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { AmountInput } from "@/components/amount-input"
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

// Merge hard-coded holdings for tokens the user holds
// All values stored in USD for conversion
const holdings: Record<string, { holding: string; holdingNum: number; holdingValueUSD: number }> = {
  USDC:    { holding: "542.00 USDC",   holdingNum: 542.00,  holdingValueUSD: 542.00 },
  WETH:    { holding: "2.14 WETH",     holdingNum: 2.14,    holdingValueUSD: 4461.41 },
  cbBTC:   { holding: "0.024 cbBTC",   holdingNum: 0.024,   holdingValueUSD: 1707.07 },
  AERO:    { holding: "98.00 AERO",    holdingNum: 98.00,   holdingValueUSD: 85.46 },
  VIRTUAL: { holding: "31.00 VIRTUAL", holdingNum: 31.00,   holdingValueUSD: 56.73 },
}
Object.entries(holdings).forEach(([sym, h]) => {
  const holding = tokenData[sym]
  if (holding) {
    holding.holdingValue = h.holdingValueUSD
  }
})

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
  const { t } = useTranslation()
  const { currency, currencyInfo, formatCurrency, formatNative } = useCurrency()
  const symbol = (params.symbol as string).toUpperCase()
  const token = tokenData[symbol] || tokenData["USDC"]
  
  const [activePeriod, setActivePeriod] = useState("1D")
  const [isStarred, setIsStarred] = useState(false)
  
  // Flow states
  const [showSendFlow, setShowSendFlow] = useState(false)
  const [showReceiveSheet, setShowReceiveSheet] = useState(false)
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [showTxHistory, setShowTxHistory] = useState(false)
  
  // Buy/Sell sheet states
  const [showBuyConfirm, setShowBuyConfirm] = useState(false)
  const [buyStep, setBuyStep] = useState<"input" | "confirm">("input")
  const [buyAmount, setBuyAmount] = useState("")
  const [buyInputMode, setBuyInputMode] = useState<"usdt" | "token">("usdt")
  const [showSellConfirm, setShowSellConfirm] = useState(false)
  const [sellStep, setSellStep] = useState<"input" | "confirm">("input")
  const [sellAmount, setSellAmount] = useState("")
  const [sellInputMode, setSellInputMode] = useState<"usdt" | "token">("token")
  const [showTradeSuccess, setShowTradeSuccess] = useState(false)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [copied, setCopied] = useState(false)
  
  // Mock available balance for trading
  const availableUsdt = 2000.00
  const availableToken = 1.5000

  const chartData = generateCandlestickData(token.priceNum, activePeriod)

  // Buy computed values — buyInputMode "usdt" means user types in their fiat currency
  const buyAmountNum = parseFloat(buyAmount) || 0
  // Convert fiat input back to USD for token math (token.usdtRate is USD-based)
  const buyUsdtSpent = buyInputMode === "usdt"
    ? buyAmountNum / (EXCHANGE_RATES[currency] || 1)           // fiat → USD
    : buyAmountNum * token.usdtRate                            // token → USD
  const buyTokenReceive = buyInputMode === "usdt"
    ? (buyUsdtSpent / token.usdtRate).toFixed(6)
    : buyAmountNum.toFixed(6)
  const buyUsdtAmount = buyUsdtSpent // USD amount, used by formatCurrency in success sheet

  // Sell computed values — sellInputMode "usdt" means user types in their fiat currency
  const sellAmountNum = parseFloat(sellAmount) || 0
  const sellTokenAmount = sellInputMode === "token"
    ? sellAmountNum
    : (sellAmountNum / (EXCHANGE_RATES[currency] || 1)) / token.usdtRate  // fiat → USD → token
  const sellUsdtAmount = sellInputMode === "token"
    ? (sellAmountNum * token.usdtRate).toFixed(2)
    : (sellAmountNum / (EXCHANGE_RATES[currency] || 1)).toFixed(2)        // fiat → USD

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
  
  function handleBuyKeyPress(key: string) {
    if (key === "delete") {
      setBuyAmount(prev => prev.slice(0, -1) || "")
    } else if (key === ".") {
      if (!buyAmount.includes(".")) setBuyAmount(prev => (prev || "0") + ".")
    } else {
      setBuyAmount(prev => (prev === "0" ? key : prev + key))
    }
  }

  function handleSellKeyPress(key: string) {
    if (key === "delete") {
      setSellAmount(prev => prev.slice(0, -1) || "")
    } else if (key === ".") {
      if (!sellAmount.includes(".")) setSellAmount(prev => (prev || "0") + ".")
    } else {
      setSellAmount(prev => (prev === "0" ? key : prev + key))
    }
  }

  function handleBuyAmountPercent(percent: number) {
    // When in fiat mode, convert available USD balance to the user's currency first
    const availableFiat = availableUsdt * (EXCHANGE_RATES[currency] || 1)
    const base = buyInputMode === "usdt" ? availableFiat : availableUsdt / token.usdtRate
    const decimals = buyInputMode === "usdt" ? 2 : 6
    setBuyAmount((base * percent / 100).toFixed(decimals))
  }
  
  function handleBuyProceed() {
    if (!buyAmount || parseFloat(buyAmount) <= 0) return
    setBuyStep("confirm")
  }

  function handleSellClick() {
    setTradeType("sell")
    setSellStep("input")
    setSellAmount("")
    setShowSellConfirm(true)
  }
  
  function handleSellAmountPercent(percent: number) {
    // When in fiat mode, convert available token value to user's currency
    const availableTokenFiat = availableToken * token.usdtRate * (EXCHANGE_RATES[currency] || 1)
    const base = sellInputMode === "token" ? availableToken : availableTokenFiat
    const decimals = sellInputMode === "token" ? 4 : 2
    setSellAmount((base * percent / 100).toFixed(decimals))
  }
  
  function handleSellProceed() {
    if (!sellAmount || parseFloat(sellAmount) <= 0) return
    setSellStep("confirm")
  }

  function handleConfirmTrade() {
    setShowBuyConfirm(false)
    setShowSellConfirm(false)
    setShowTradeSuccess(true)
  }

  const actionButtons = [
    { icon: Send, labelKey: "home.send", onClick: () => setShowSendFlow(true) },
    { icon: QrCode, labelKey: "home.receive", onClick: () => setShowReceiveSheet(true) },
    { icon: DollarSign, labelKey: "home.buy", onClick: () => setShowBuyFlow(true) },
    { icon: ClockIcon, labelKey: "home.history", onClick: () => setShowTxHistory(true) },
  ]

  return (
    <div className="min-h-screen bg-surface-container flex flex-col">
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
          {isWhitelisted(symbol) && <ShieldCheck className="w-4 h-4 text-primary-container" />}
        </div>

        <button
          onClick={() => setIsStarred(!isStarred)}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"
        >
          <Star
            className="w-5 h-5 transition-colors"
            fill={isStarred ? "#a078ff" : "none"}
            stroke={isStarred ? "#a078ff" : "#958ea0"}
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
                <span className="text-sm text-on-surface-variant">USDT</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <span className={`text-sm font-medium ${token.changePositive ? "text-positive" : "text-negative"}`}>
                  {token.changePositive ? "↗" : "↘"} {token.change} ({t("token.today")})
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
                  contentStyle={{ background: "#2c2832", border: "1px solid #494454", borderRadius: 8 }}
                  labelStyle={{ color: "#958ea0", fontSize: 12 }}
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
            <button
              key={action.labelKey}
              onClick={action.onClick}
              className="phantom-action-btn flex-1"
            >
              <action.icon className="w-6 h-6 text-primary-container" strokeWidth={1.5} />
              <span className="text-xs font-medium text-on-surface-variant leading-tight text-center">{t(action.labelKey)}</span>
            </button>
          ))}
        </div>

        {/* Holdings */}
        <div className="mx-5 mb-5">
          <h2 className="text-base font-semibold text-foreground mb-3">{t("token.holdings")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="phantom-card">
              <p className="text-xs text-on-surface-variant mb-1.5">{t("token.holdingsAmount")}</p>
              <p className="text-base font-semibold text-foreground">{token.holding}</p>
            </div>
            <div className="phantom-card">
              <p className="text-xs text-on-surface-variant mb-1.5">{t("token.holdingsValue")}</p>
              <p className="text-base font-semibold text-foreground">{formatCurrency(typeof token.holdingValue === 'number' ? token.holdingValue : 0)}</p>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="mx-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-on-surface-variant" />
              <h2 className="text-base font-semibold text-foreground">{t("token.marketIndicators")}</h2>
            </div>
            <span className="text-xs text-on-surface-variant">{t("token.dataBy")}</span>
          </div>
          <div className="rounded-2xl bg-surface-container-high overflow-hidden">
            {[
              { labelKey: "tokenInfo.name", value: token.name },
              { labelKey: "tokenInfo.symbol", value: token.symbol },
              { labelKey: "tokenInfo.marketCap", value: token.marketCap },
              { labelKey: "tokenInfo.totalSupply", value: token.totalSupply },
              { labelKey: "tokenInfo.circulation", value: token.circulation },
            ].map((row, i, arr) => (
              <div
                key={row.labelKey}
                className={`flex items-center justify-between px-4 py-3.5 ${
                  i < arr.length - 1 ? "border-b border-outline-variant/30" : ""
                }`}
              >
                <span className="text-sm text-on-surface-variant">{t(row.labelKey)}</span>
                <span className="text-sm font-medium text-foreground">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project Description */}
        <div className="mx-5 mb-5">
          <div className="flex items-center gap-1.5 mb-3">
            <HelpCircle className="w-4 h-4 text-on-surface-variant" />
            <h2 className="text-base font-semibold text-foreground">{t("token.about")}</h2>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{token.description}</p>
        </div>
      </div>

      {/* Sticky bottom buttons */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-10 pt-4 bg-background border-t border-outline-variant/30 flex gap-4">
        <button
          onClick={handleBuyClick}
          className="flex-1 h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold transition-all active:scale-[0.98] glow-primary"
        >
          {t("token.buy")}
        </button>
        <button
          onClick={handleSellClick}
          className="flex-1 h-14 rounded-2xl bg-surface-container-high text-foreground text-base font-semibold transition-all active:scale-[0.98]"
        >
          {t("token.sell")}
        </button>
      </div>

      {/* Send Flow */}
      <SendFlow
        open={showSendFlow}
        onClose={() => setShowSendFlow(false)}
        preselectedToken={token.symbol}
      />

      {/* Receive Sheet */}
      <ReceiveSheet
        open={showReceiveSheet}
        onClose={() => setShowReceiveSheet(false)}
      />

      {/* Buy Flow */}
      <BuyFlow
        open={showBuyFlow}
        onClose={() => setShowBuyFlow(false)}
      />

      {/* Transaction History */}
      <TransactionHistorySheet
        isOpen={showTxHistory}
        onClose={() => setShowTxHistory(false)}
        tokenSymbol={token.symbol}
      />

      {/* Buy Flow Sheet - Two Steps: Input -> Confirm */}
      <Sheet open={showBuyConfirm} onOpenChange={(o) => { if (!o) { setShowBuyConfirm(false); setBuyStep("input") } }}>
        <SheetContent side="bottom" className="h-[75vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          {/* Header */}
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            {buyStep === "confirm" ? (
              <button onClick={() => setBuyStep("input")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {buyStep === "input" ? `${t("token.buyTitle")} ${token.symbol}` : t("token.confirmBuy")}
            </h1>
            <button onClick={() => setShowBuyConfirm(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          {buyStep === "input" ? (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Amount Input Card */}
              <div className="px-5 pt-5">
                <AmountInput
                  amount={buyAmount}
                  displayAmount={buyInputMode === "usdt" ? `${currency}${buyAmount || "0"}` : `${buyAmount || "0"} ${token.symbol}`}
                  secondaryAmount={buyInputMode === "usdt"
                    ? `≈ ${buyAmountNum > 0 ? buyTokenReceive : "0"} ${token.symbol}`
                    : `≈ ${buyAmountNum > 0 ? formatCurrency(buyUsdtSpent) : formatCurrency(0)}`}
                  unitLabel={buyInputMode === "usdt" ? currency : token.symbol}
                  onKeyPress={handleBuyKeyPress}
                  onToggleUnit={() => { setBuyInputMode(m => m === "usdt" ? "token" : "usdt"); setBuyAmount("") }}
                  showToggle={true}
                  hideAvailableBalance={true}
                  showKeypad={false}
                  size="small"
                  t={t}
                />
              </div>

              {/* Bottom section */}
              <div className="flex-1" />
              <div className="px-5 pb-6 flex flex-col gap-3">
                {/* Percentage Buttons */}
                <div className="flex items-center gap-2">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => handleBuyAmountPercent(pct)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all bg-surface-container-high text-on-surface-variant"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-1.5">
                  {["1","2","3","4","5","6","7","8","9",".","0","delete"].map((key) => (
                    <button
                      key={key}
                      onClick={() => handleBuyKeyPress(key)}
                      className="h-11 rounded-xl bg-surface-container-high flex items-center justify-center active:bg-surface-container-highest active:scale-95 transition-all"
                    >
                      {key === "delete"
                        ? <span className="text-on-surface-variant text-lg">⌫</span>
                        : <span className="text-lg font-semibold text-foreground">{key}</span>
                      }
                    </button>
                  ))}
                </div>

                {/* Info Rows */}
                <div className="bg-surface-container-high rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-on-surface-variant">{t("token.availableBalance")}</span>
                    <span className="text-sm font-medium text-foreground">{formatCurrency(availableUsdt)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-on-surface-variant">{t("token.estimatedFee")}</span>
                    <span className="text-sm text-foreground">0.0005 {token.symbol}</span>
                  </div>
                </div>

                <button
                  onClick={handleBuyProceed}
                  disabled={!buyAmount || buyUsdtSpent <= 0 || buyUsdtSpent > availableUsdt}
                  className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                    buyAmount && buyUsdtSpent > 0 && buyUsdtSpent <= availableUsdt
                      ? "bg-primary-container text-on-primary-container glow-primary"
                      : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  {t("token.buyTitle")}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                {/* Expected receive */}
                <div className="flex flex-col items-center py-8">
                  <p className="text-sm text-on-surface-variant mb-2">{t("token.estimatedReceive")}</p>
                  <p className="text-[36px] font-bold text-primary-container leading-tight">{buyTokenReceive}</p>
                  <p className="text-lg text-on-surface-variant mt-1">{token.symbol}</p>
                  <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-weak">
                    <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                  </div>
                </div>

                {/* Details card */}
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
        </SheetContent>
      </Sheet>

      {/* Sell Flow Sheet - Two Steps: Input -> Confirm */}
      <Sheet open={showSellConfirm} onOpenChange={(o) => { if (!o) { setShowSellConfirm(false); setSellStep("input") } }}>
        <SheetContent side="bottom" className="h-[75vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          {/* Header */}
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            {sellStep === "confirm" ? (
              <button onClick={() => setSellStep("input")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {sellStep === "input" ? `${t("token.sellTitle")} ${token.symbol}` : t("token.confirmSell")}
            </h1>
            <button onClick={() => setShowSellConfirm(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          {sellStep === "input" ? (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Amount Input Card */}
              <div className="px-5 pt-5">
                <AmountInput
                  amount={sellAmount}
                  displayAmount={sellInputMode === "token" ? `${sellAmount || "0"} ${token.symbol}` : `${currency}${sellAmount || "0"}`}
                  secondaryAmount={sellInputMode === "token"
                    ? `≈ ${sellAmountNum > 0 ? formatCurrency(parseFloat(sellUsdtAmount)) : formatCurrency(0)}`
                    : `≈ ${sellAmountNum > 0 ? sellTokenAmount.toFixed(6) : "0"} ${token.symbol}`}
                  unitLabel={sellInputMode === "token" ? token.symbol : currency}
                  onKeyPress={handleSellKeyPress}
                  onToggleUnit={() => { setSellInputMode(m => m === "token" ? "usdt" : "token"); setSellAmount("") }}
                  showToggle={true}
                  hideAvailableBalance={true}
                  showKeypad={false}
                  size="small"
                  t={t}
                />
              </div>

              {/* Bottom section */}
              <div className="flex-1" />
              <div className="px-5 pb-6 flex flex-col gap-3">
                {/* Percentage Buttons */}
                <div className="flex items-center gap-2">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => handleSellAmountPercent(pct)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all bg-surface-container-high text-on-surface-variant"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-3 gap-1.5">
                  {["1","2","3","4","5","6","7","8","9",".","0","delete"].map((key) => (
                    <button
                      key={key}
                      onClick={() => handleSellKeyPress(key)}
                      className="h-11 rounded-xl bg-surface-container-high flex items-center justify-center active:bg-surface-container-highest active:scale-95 transition-all"
                    >
                      {key === "delete"
                        ? <span className="text-on-surface-variant text-lg">⌫</span>
                        : <span className="text-lg font-semibold text-foreground">{key}</span>
                      }
                    </button>
                  ))}
                </div>

                {/* Info Rows */}
                <div className="bg-surface-container-high rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-on-surface-variant">{t("token.availableBalance")}</span>
                    <span className="text-sm font-medium text-foreground">{availableToken.toFixed(4)} {token.symbol}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-on-surface-variant">{t("token.estimatedFee")}</span>
                    <span className="text-sm text-foreground">0.0005 {token.symbol}</span>
                  </div>
                </div>

                <button
                  onClick={handleSellProceed}
                  disabled={!sellAmount || sellTokenAmount <= 0 || sellTokenAmount > availableToken}
                  className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                    sellAmount && sellTokenAmount > 0 && sellTokenAmount <= availableToken
                      ? "bg-primary-container text-on-primary-container glow-primary"
                      : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  {t("token.sellTitle")}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                {/* Expected receive */}
                <div className="flex flex-col items-center py-8">
                  <p className="text-sm text-on-surface-variant mb-2">{t("token.estimatedReceive")}</p>
                  <p className="text-[36px] font-bold text-primary-container leading-tight">{formatCurrency(sellUsdtAmount)}</p>
                  <p className="text-sm text-on-surface-variant mt-1">{currencyInfo.code}</p>
                  <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-weak">
                    <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                  </div>
                </div>

                {/* Details card */}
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
        </SheetContent>
      </Sheet>

      {/* Trade Success Sheet */}
      <Sheet open={showTradeSuccess} onOpenChange={setShowTradeSuccess}>
        <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <div className="px-6 pt-8 pb-6">
            {/* Success icon + amount */}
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

            {/* Summary card */}
            <div className="bg-surface-container-high rounded-2xl p-4 mb-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">
                  {tradeType === "buy" ? t("token.payAmount") : t("token.sellAmount")}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {tradeType === "buy" ? formatCurrency(buyUsdtAmount) : `${sellTokenAmount} ${token.symbol}`}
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

            {/* TxID */}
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

      <BuyFlow
        open={showBuyFlow}
        onClose={() => setShowBuyFlow(false)}
        preselectedToken={token.symbol}
      />

      <TransactionHistorySheet
        isOpen={showTxHistory}
        onClose={() => setShowTxHistory(false)}
        tokenSymbol={token.symbol}
      />
    </div>
  )
}
