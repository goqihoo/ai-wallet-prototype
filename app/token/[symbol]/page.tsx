"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ClockIcon, ShieldCheck, ChevronRight, Info, X } from "lucide-react"
import { ComposedChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ActionButton } from "@/components/action-button"
import { GroupList } from "@/components/group-list"
import { ReceiveSheet } from "@/components/receive-sheet"
import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TradeAmountDisplay } from "@/components/trade-amount-display"
import { PaymentMethodSelector } from "@/components/payment-method-selector"
import { PercentageButtons } from "@/components/percentage-buttons"
import { NumericKeypad } from "@/components/numeric-keypad"
import { TokenSelectorSheet } from "@/components/token-selector-sheet"
import { SwapSettingsControl, type SwapSettingsValues } from "@/components/swap-settings-control"
import { TradeFlowSheet } from "@/components/trade-flow-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { useTransactions } from "@/lib/transaction-context"
import { useTranslation } from "@/lib/language-context"
import { useCurrency, EXCHANGE_RATES } from "@/lib/currency-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS, isWhitelisted, STABLECOIN_SYMBOLS } from "@/lib/whitelist-tokens"
import { useWallet } from "@/lib/wallet-context"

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

// Realistic candlestick data with proper OHLC values
const MOCK_CURVES: Record<string, Array<{ open: number; high: number; low: number; close: number }>> = {
  UP: [
    { open: 100, high: 102, low: 99, close: 101 },
    { open: 101, high: 103, low: 100, close: 102 },
    { open: 102, high: 105, low: 101, close: 104 },
    { open: 104, high: 107, low: 103, close: 106 },
    { open: 106, high: 108, low: 105, close: 107 },
    { open: 107, high: 110, low: 106, close: 109 },
    { open: 109, high: 112, low: 108, close: 111 },
    { open: 111, high: 114, low: 110, close: 113 },
    { open: 113, high: 116, low: 112, close: 115 },
    { open: 115, high: 118, low: 114, close: 117 },
    { open: 117, high: 120, low: 116, close: 119 },
    { open: 119, high: 122, low: 118, close: 121 },
    { open: 121, high: 124, low: 120, close: 123 },
    { open: 123, high: 126, low: 122, close: 125 },
    { open: 125, high: 128, low: 124, close: 127 },
    { open: 127, high: 130, low: 126, close: 129 },
    { open: 129, high: 132, low: 128, close: 131 },
    { open: 131, high: 134, low: 130, close: 133 },
    { open: 133, high: 136, low: 132, close: 135 },
    { open: 135, high: 138, low: 134, close: 137 },
  ],
  DOWN: [
    { open: 137, high: 138, low: 135, close: 136 },
    { open: 136, high: 137, low: 134, close: 135 },
    { open: 135, high: 136, low: 133, close: 134 },
    { open: 134, high: 135, low: 132, close: 133 },
    { open: 133, high: 134, low: 131, close: 132 },
    { open: 132, high: 133, low: 130, close: 131 },
    { open: 131, high: 132, low: 129, close: 130 },
    { open: 130, high: 131, low: 128, close: 129 },
    { open: 129, high: 130, low: 127, close: 128 },
    { open: 128, high: 129, low: 126, close: 127 },
    { open: 127, high: 128, low: 125, close: 126 },
    { open: 126, high: 127, low: 124, close: 125 },
    { open: 125, high: 126, low: 123, close: 124 },
    { open: 124, high: 125, low: 122, close: 123 },
    { open: 123, high: 124, low: 121, close: 122 },
    { open: 122, high: 123, low: 120, close: 121 },
    { open: 121, high: 122, low: 119, close: 120 },
    { open: 120, high: 121, low: 118, close: 119 },
    { open: 119, high: 120, low: 117, close: 118 },
    { open: 118, high: 119, low: 116, close: 117 },
  ],
}

function generateCandlestickData(basePrice: number, changePercent: number) {
  const curve = changePercent >= 0 ? MOCK_CURVES.UP : MOCK_CURVES.DOWN
  const scale = basePrice / curve[curve.length - 1].close
  return curve.map((candle, i) => {
    const open = +(candle.open * scale).toFixed(4)
    const high = +(candle.high * scale).toFixed(4)
    const low = +(candle.low * scale).toFixed(4)
    const close = +(candle.close * scale).toFixed(4)
    const isUp = close >= open
    return {
      time: `${i}`,
      open,
      high,
      low,
      close,
      isUp,
      body: [Math.min(open, close), Math.max(open, close)],
    }
  })
}

const periods = ["1H", "1D", "1W", "1M", "YTD", "ALL"]

export default function TokenDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t, language } = useTranslation()
  const { currency, currencyInfo, formatCurrency, formatNative } = useCurrency()
  const { swapTokens, tokenBalances, currentChain } = useWallet()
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
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  
  // Buy/Sell sheet states
  const [showBuyInput, setShowBuyInput] = useState(false)
  const [buyAmount, setBuyAmount] = useState("")
  const [showSellInput, setShowSellInput] = useState(false)
  const [sellAmount, setSellAmount] = useState("")
  const [showTradeFlow, setShowTradeFlow] = useState(false)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  
  // Pay token selector (for buy - user pays with their tokens)
  const [showPayTokenSelector, setShowPayTokenSelector] = useState(false)
  
  // Chain native gas token map
  const CHAIN_GAS_TOKEN: Record<string, string> = {
    base: "ETH",
    ethereum: "ETH",
    arbitrum: "ETH",
    optimism: "ETH",
    polygon: "ETH",
  }

  // Default pay token selection: 3-level priority
  // 1. Stablecoin with highest balance (must have balance > 0)
  // 2. Any stablecoin with balance (already covered by #1 sorted desc)
  // 3. Current chain's native gas token with balance
  const defaultPayToken = useMemo(() => {
    // Step 1 & 2: Find stablecoins that have a balance, sorted by balance desc
    const stablecoinsWithBalance = STABLECOIN_SYMBOLS
      .map(sym => {
        const tokenData = WHITELIST_TOKENS.find(t => t.symbol === sym)
        const balance = tokenBalances[sym]?.balance || 0
        return { symbol: sym, balance, tokenData }
      })
      .filter(item => item.tokenData && item.balance > 0)
      .sort((a, b) => b.balance - a.balance)

    if (stablecoinsWithBalance.length > 0) {
      const best = stablecoinsWithBalance[0]
      return { symbol: best.symbol, name: best.tokenData!.name, logo: best.tokenData!.logo }
    }

    // Step 3: Fall back to current chain's gas token if it has balance
    const gasSymbol = CHAIN_GAS_TOKEN[currentChain] || "ETH"
    const gasBalance = tokenBalances[gasSymbol]?.balance || 0
    if (gasBalance > 0) {
      const gasTokenData = WHITELIST_TOKENS.find(t => t.symbol === gasSymbol)
      if (gasTokenData) {
        return { symbol: gasSymbol, name: gasTokenData.name, logo: gasTokenData.logo }
      }
    }

    // Last resort: USDC with no balance (user will see 0 available)
    return { symbol: "USDC", name: "USD Coin", logo: "/tokens/usdc.png" }
  }, [tokenBalances, currentChain])

  const [payToken, setPayToken] = useState<{ symbol: string; name: string; logo: string }>(defaultPayToken)

  // Sync payToken when balances load for the first time
  useEffect(() => {
    setPayToken(defaultPayToken)
  }, [defaultPayToken])
  // Receive token selector (for sell - user receives any token)
  const [showReceiveTokenSelector, setShowReceiveTokenSelector] = useState(false)
  const [receiveToken, setReceiveToken] = useState<{ symbol: string; name: string; logo: string }>({ symbol: "USDC", name: "USD Coin", logo: "/tokens/usdc.png" })
  
  // Swap settings
  const [settings, setSettings] = useState<SwapSettingsValues>({ slippage: "0.5", gasPriority: "auto", aiRiskControl: true })
  
  // Available balances for trading
  const paymentTokenBalance = tokenBalances[payToken.symbol]?.balance || 0
  const currentTokenBalance = tokenBalances[token.symbol]?.balance || 0
  const availableToken = currentTokenBalance
  
  // Get payToken price from whitelist (USD value)
  const payTokenData = WHITELIST_TOKENS.find(t => t.symbol === payToken.symbol)
  const payTokenPriceUsd = payTokenData?.priceNum || 1 // Default to 1 for stablecoins
  
  // Calculate payToken balance in fiat (current currency)
  const payTokenFiatValue = paymentTokenBalance * payTokenPriceUsd

  const chartData = useMemo(() => generateCandlestickData(token.priceNum, token.change), [token.priceNum, token.change])

  // Buy computed values - input is in fiat currency
  const buyAmountNum = parseFloat(buyAmount) || 0 // Fiat amount (e.g. $100)
  // Calculate how much payToken needed to spend for this fiat amount
  const buyPayTokenAmount = buyAmountNum / payTokenPriceUsd // Amount of payToken to spend
  // Calculate how much target token user will receive
  const buyTokenReceive = (buyAmountNum / token.priceNum).toFixed(6) // Target token amount
  // Check if exceeds balance based on fiat value
  const buyExceedsBalance = buyAmountNum > 0 && buyAmountNum > payTokenFiatValue + 0.0001

  // Sell computed values - input is in fiat currency (same as buy)
  const sellAmountNum = parseFloat(sellAmount) || 0 // Fiat amount
  const tokenPriceInFiat = token.priceNum * (EXCHANGE_RATES[currency] ?? 1)
  const sellTokenAmount = tokenPriceInFiat > 0 ? sellAmountNum / tokenPriceInFiat : 0 // Token amount to sell
  const sellUsdtAmount = (sellTokenAmount * token.usdtRate).toFixed(2)
  const availableTokenFiatValue = availableToken * tokenPriceInFiat // Available balance in fiat
  // Use small epsilon for floating point comparison to avoid precision issues
  const sellExceedsBalance = sellAmountNum > 0 && sellAmountNum > availableTokenFiatValue + 0.0001

  function handleBuyClick() {
    setTradeType("buy")
    setBuyAmount("")
    setShowBuyInput(true)
  }
  
  function handleBuyAmountPercent(percent: number) {
    // Calculate based on fiat value of payToken balance
    const base = payTokenFiatValue
    setBuyAmount((base * percent / 100).toFixed(2))
  }
  
  function handleBuyKeyPress(key: string) {
    if (key === "delete") {
      setBuyAmount(prev => prev.slice(0, -1))
    } else if (key === "." && !buyAmount.includes(".")) {
      setBuyAmount(prev => prev + ".")
    } else if (/[0-9]/.test(key)) {
      setBuyAmount(prev => prev + key)
    }
  }
  
  function handleBuyProceed() {
    if (!buyAmount || parseFloat(buyAmount) <= 0) return
    setShowBuyInput(false)
    setShowTradeFlow(true)
  }

  function handleSellClick() {
    setTradeType("sell")
    setSellAmount("")
    setShowSellInput(true)
  }
  
  function handleSellAmountPercent(percent: number) {
    const fiatValue = availableTokenFiatValue * percent / 100
    setSellAmount(fiatValue.toFixed(2))
  }
  
  function handleSellKeyPress(key: string) {
    if (key === "delete") {
      setSellAmount(prev => prev.slice(0, -1))
    } else if (key === "." && !sellAmount.includes(".")) {
      setSellAmount(prev => prev + ".")
    } else if (/[0-9]/.test(key)) {
      setSellAmount(prev => prev + key)
    }
  }
  
  function handleSellProceed() {
    if (!sellAmount || parseFloat(sellAmount) <= 0) return
    setShowSellInput(false)
    setShowTradeFlow(true)
  }

  function handleTradeConfirm() {
    const paymentToken = tradeType === "buy" ? payToken : receiveToken
    
    if (tradeType === "buy" && buyAmountNum > 0) {
      const receiveAmt = parseFloat(buyTokenReceive)
      const payTokenAmt = buyPayTokenAmount // Amount of payToken to spend
      swapTokens(
        paymentToken.symbol,
        payTokenAmt,
        paymentToken.name,
        paymentToken.logo,
        payTokenPriceUsd,
        token.symbol,
        receiveAmt,
        token.name,
        token.logo,
        token.usdtRate
      )
      
      addTransaction({
        type: "swap",
        status: "success",
        symbol: token.symbol,
        amount: `+${receiveAmt}`,
        usdValue: buyAmountNum, // Fiat value of the trade
        fromSymbol: paymentToken.symbol,
        fromAmount: `-${payTokenAmt.toFixed(6)}`,
        toSymbol: token.symbol,
        toAmount: `+${receiveAmt}`,
      })
    } else if (tradeType === "sell" && sellTokenAmount > 0) {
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
        1
      )
      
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
                  formatter={(value: number | number[]) => {
                    if (Array.isArray(value)) {
                      return [`$${value[0].toFixed(2)} - $${value[1].toFixed(2)}`, ""]
                    }
                    return [`$${value.toFixed(2)}`, ""]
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
                    stroke={entry.isUp ? "var(--color-positive)" : "var(--color-negative)"}
                    strokeWidth={1}
                  />
                ))}
                {/* Candle bodies */}
                <Bar dataKey="body" barSize={6} radius={[1, 1, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.isUp ? "var(--color-positive)" : "var(--color-negative)"}
                    />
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
          className="flex-1 h-12 rounded-2xl bg-primary-container text-on-primary-container text-sm font-semibold transition-all active:scale-[0.98] glow-primary"
        >
          {t("token.buy")}
        </button>
        <button
          onClick={handleSellClick}
          className="flex-1 h-12 rounded-2xl bg-primary-container text-on-primary-container text-sm font-semibold transition-all active:scale-[0.98] glow-primary"
        >
          {t("token.sell")}
        </button>
      </div>

      {/* Transaction History */}
      <TransactionHistorySheet
        isOpen={showTxHistory}
        onClose={() => setShowTxHistory(false)}
        tokenSymbol={token.symbol}
      />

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

      {/* Buy Input Sheet */}
      <Sheet open={showBuyInput} onOpenChange={(o) => { if (!o) setShowBuyInput(false) }}>
        <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            <div className="w-8" />
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {t("token.buyTitle")} {token.symbol}
            </h1>
            <button onClick={() => setShowBuyInput(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          <div className="flex flex-col flex-1 min-h-0">
              {/* Payment Method Selector */}
              <div className="px-5 pt-3 shrink-0">
                <PaymentMethodSelector
                  tokenSymbol={payToken.symbol}
                  tokenLogo={payToken.logo}
                  label={t("token.pay")}
                  onOpenSelector={() => setShowPayTokenSelector(true)}
                  settingsValues={settings}
                  onSettingsChange={setSettings}
                />
              </div>

              {/* Amount Display - centered */}
              <div className="flex-1 flex items-center justify-center">
                <TradeAmountDisplay
                  amount={buyAmount || "0"}
                  currencySymbol={currencyInfo.symbol}
                  availableBalance={`${formatCurrency(payTokenFiatValue)} ${t("token.available")}`}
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
                    disabled={!buyAmount || buyAmountNum <= 0 || buyExceedsBalance}
                    className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                      buyAmount && buyAmountNum > 0
                        ? buyExceedsBalance
                          ? "bg-destructive/80 text-on-error"
                          : "bg-primary-container text-on-primary-container glow-primary"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                  >
                    {buyExceedsBalance
                      ? t("token.insufficientBalance")
                      : t("token.buyTitle")}
                  </button>
                </div>
              </div>
            </div>
        </SheetContent>
      </Sheet>

      {/* Sell Input Sheet */}
      <Sheet open={showSellInput} onOpenChange={(o) => { if (!o) setShowSellInput(false) }}>
        <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            <div className="w-8" />
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">
              {t("token.sellTitle")} {token.symbol}
            </h1>
            <button onClick={() => setShowSellInput(false)} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-6 h-6 text-foreground" />
            </button>
          </header>

          <div className="flex flex-col flex-1 min-h-0">
            {/* Receive Token Selector */}
            <div className="px-5 pt-3 shrink-0">
              <PaymentMethodSelector
                tokenSymbol={receiveToken.symbol}
                tokenLogo={receiveToken.logo}
                label={t("token.receive")}
                onOpenSelector={() => setShowReceiveTokenSelector(true)}
                settingsValues={settings}
                onSettingsChange={setSettings}
              />
            </div>

            {/* Amount Display - centered */}
            <div className="flex-1 flex items-center justify-center">
              <TradeAmountDisplay
                amount={sellAmount || "0"}
                currencySymbol={currencyInfo.symbol}
                availableBalance={`${formatCurrency(availableTokenFiatValue)} ${t("token.available")}`}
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
                  disabled={!sellAmount || sellTokenAmount <= 0 || sellExceedsBalance}
                  className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                    sellAmount && sellTokenAmount > 0
                      ? sellExceedsBalance
                        ? "bg-destructive/80 text-on-error"
                        : "bg-primary-container text-on-primary-container glow-primary"
                      : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  {sellExceedsBalance
                    ? t("token.insufficientBalance")
                    : t("token.sellTitle")}
                </button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
      
      {/* Trade Flow Sheet (AI check -> Confirm -> Success) */}
      <TradeFlowSheet
        open={showTradeFlow}
        onClose={() => setShowTradeFlow(false)}
        config={{
          type: tradeType,
          paySymbol: tradeType === "buy" ? payToken.symbol : token.symbol,
          // For buy: payAmount is the amount of payToken (calculated from fiat input)
          // For sell: payAmount is the amount of current token
          payAmount: tradeType === "buy" ? buyPayTokenAmount.toFixed(6) : sellTokenAmount.toFixed(6),
          payLogo: tradeType === "buy" ? payToken.logo : token.logo,
          receiveSymbol: tradeType === "buy" ? token.symbol : receiveToken.symbol,
          receiveAmount: tradeType === "buy" ? buyTokenReceive : sellUsdtAmount,
          receiveLogo: tradeType === "buy" ? token.logo : receiveToken.logo,
          exchangeRate: token.priceNum,
          networkFee: "0.0005 USDT",
          slippage: settings.slippage,
          aiRiskControl: settings.aiRiskControl,
          onConfirm: handleTradeConfirm,
        }}
      />

      {/* Pay Token Selector — buying: user pays with tokens they own */}
      <TokenSelectorSheet
        open={showPayTokenSelector}
        onClose={() => setShowPayTokenSelector(false)}
        onSelect={(sym, name, logo) => { setPayToken({ symbol: sym, name, logo }); setBuyAmount("") }}
        title={t("token.youPay")}
        excludeSymbol={token.symbol}
        onlyOwned
        sortPriority="stablecoin-first"
        currentChain={currentChain}
      />

      {/* Receive Token Selector — selling: user receives any token */}
      <TokenSelectorSheet
        open={showReceiveTokenSelector}
        onClose={() => setShowReceiveTokenSelector(false)}
        onSelect={(sym, name, logo) => { setReceiveToken({ symbol: sym, name, logo }); setSellAmount("") }}
        title={t("token.youReceive")}
        excludeSymbol={token.symbol}
      />

      {/* Buy Flow — Cash purchase with MoonPay */}
      <BuyFlow
        open={showBuyFlow}
        onClose={() => setShowBuyFlow(false)}
        preselectedToken={token.symbol}
      />

    </div>
  )
}
