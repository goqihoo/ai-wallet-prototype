"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ClockIcon, ShieldCheck, ChevronRight, Info } from "lucide-react"
import { ComposedChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ActionButton } from "@/components/action-button"
import { GroupList } from "@/components/group-list"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"

import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS, isWhitelisted } from "@/lib/whitelist-tokens"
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
  const { tokenBalances } = useWallet()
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

  const chartData = generateCandlestickData(token.priceNum, activePeriod)

  function handleBuyClick() {
    // Navigate to swap page with pre-filled tokens
    // Buy: pay with USDC, receive current token
    router.push(`/swap?pay=USDC&receive=${token.symbol}`)
  }

  function handleSellClick() {
    // Navigate to swap page with pre-filled tokens
    // Sell: pay with current token, receive USDC
    router.push(`/swap?pay=${token.symbol}&receive=USDC`)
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


    </div>
  )
}
