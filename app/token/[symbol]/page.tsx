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
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [copied, setCopied] = useState(false)
  
  const chartData = generateCandlestickData(token.priceNum, activePeriod)

  const actionButtons = [
    { icon: Send, labelKey: "home.send", onClick: () => setShowSendFlow(true) },
    { icon: QrCode, labelKey: "home.receive", onClick: () => setShowReceiveSheet(true) },
    { icon: ArrowRightLeft, labelKey: "home.swap", onClick: () => router.push(`/swap?from=${token.symbol}`) },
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

      {/* Sticky bottom button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-10 pt-4 bg-background border-t border-outline-variant/30">
        <button
          onClick={() => setShowBuyFlow(true)}
          className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold transition-all active:scale-[0.98] glow-primary"
        >
          {t("home.buy")}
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
