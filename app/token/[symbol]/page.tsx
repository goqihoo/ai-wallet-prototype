"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ClockIcon, HelpCircle, ShieldCheck, X, ChevronRight, Copy, Check, CheckCircle2, ArrowDownLeft, ArrowDownUp, Info } from "lucide-react"
import { ComposedChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, ReferenceLine } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { useTranslation } from "@/lib/language-context"
import { WHITELIST_TOKENS, isWhitelisted } from "@/lib/whitelist-tokens"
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
const holdings: Record<string, { holding: string; holdingNum: number; holdingValue: string }> = {
  USDC:    { holding: "542.00 USDC",   holdingNum: 542.00,  holdingValue: "$542.00 USDT" },
  WETH:    { holding: "2.14 WETH",     holdingNum: 2.14,    holdingValue: "$4,461.41 USDT" },
  cbBTC:   { holding: "0.024 cbBTC",   holdingNum: 0.024,   holdingValue: "$1,707.07 USDT" },
  AERO:    { holding: "98.00 AERO",    holdingNum: 98.00,   holdingValue: "$85.46 USDT" },
  VIRTUAL: { holding: "31.00 VIRTUAL", holdingNum: 31.00,   holdingValue: "$56.73 USDT" },
}
Object.entries(holdings).forEach(([sym, h]) => {
  if (tokenData[sym]) Object.assign(tokenData[sym], h)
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
  const [showSellConfirm, setShowSellConfirm] = useState(false)
  const [sellStep, setSellStep] = useState<"input" | "confirm">("input")
  const [sellAmount, setSellAmount] = useState("")
  const [showTradeSuccess, setShowTradeSuccess] = useState(false)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [copied, setCopied] = useState(false)
  
  // Mock available balance for trading
  const availableUsdt = 2000.00
  const availableToken = 1.5000

  const chartData = generateCandlestickData(token.priceNum, activePeriod)

  // Mock trade values (buy side - legacy refs for success sheet)
  const buyUsdtAmount = parseFloat(buyAmount) || 0
  const sellTokenAmount = parseFloat(sellAmount) || 0
  const sellUsdtAmount = sellTokenAmount > 0 ? (sellTokenAmount * token.usdtRate).toFixed(2) : "0"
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
    const amount = (availableUsdt * percent / 100).toFixed(2)
    setBuyAmount(amount)
  }
  
  function handleBuyProceed() {
    if (!buyAmount || parseFloat(buyAmount) <= 0) return
    setBuyStep("confirm")
  }
  
  // Computed buy values
  const buyAmountNum = parseFloat(buyAmount) || 0
  const buyTokenReceive = buyAmountNum > 0 ? (buyAmountNum / token.usdtRate).toFixed(6) : "0"
  const buyUsdtEquivalent = buyAmountNum.toFixed(2)

  function handleSellClick() {
    setTradeType("sell")
    setSellStep("input")
    setSellAmount("")
    setShowSellConfirm(true)
  }
  
  function handleSellAmountPercent(percent: number) {
    const amount = (availableToken * percent / 100).toFixed(4)
    setSellAmount(amount)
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
          <div className="w-7 h-7 rounded-full overflow-hidden bg-surface-container-high shrink-0">
            <Image src={token.logo} alt={token.name} width={28} height={28} className="w-full h-full object-cover" />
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
                <span className={`text-sm font-medium ${token.changePositive ? "text-safe" : "text-[#e5484d]"}`}>
                  {token.changePositive ? "↗" : "↘"} {token.change} (今日)
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-on-surface-variant">最高价</p>
              <p className="text-sm font-medium text-foreground">{token.high}</p>
              <p className="text-xs text-on-surface-variant mt-2">最低价</p>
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
                    if (Array.isArray(value)) return [`$${value[0].toFixed(2)} - $${value[1].toFixed(2)}`, "区间"]
                    return [`$${value.toFixed(2)}`, name === "high" ? "最高" : name === "low" ? "最低" : "价格"]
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
              className="flex-1 flex flex-col items-center gap-2.5 py-4 px-2 rounded-xl bg-surface-container-high border border-outline-variant hover:border-outline active:scale-95 transition-all"
            >
              <action.icon className="w-6 h-6 text-primary-container" strokeWidth={1.5} />
              <span className="text-xs font-medium text-[#cbc3d7] leading-tight text-center">{t(action.labelKey)}</span>
            </button>
          ))}
        </div>

        {/* Holdings */}
        <div className="mx-5 mb-5">
          <h2 className="text-base font-semibold text-foreground mb-3">持仓情况</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-surface-container-high border border-outline-variant">
              <p className="text-xs text-on-surface-variant mb-1.5">持仓数量</p>
              <p className="text-base font-semibold text-foreground">{token.holding}</p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-high border border-outline-variant">
              <p className="text-xs text-on-surface-variant mb-1.5">持仓价值</p>
              <p className="text-base font-semibold font-mono text-foreground">{token.holdingValue}</p>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="mx-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-on-surface-variant" />
              <h2 className="text-base font-semibold text-foreground">市场指标</h2>
            </div>
            <span className="text-xs text-on-surface-variant">数据由 CoinGecko 提供</span>
          </div>
          <div className="rounded-xl bg-surface-container-high border border-outline-variant overflow-hidden">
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
                  i < arr.length - 1 ? "border-b border-outline-variant" : ""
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
            <h2 className="text-base font-semibold text-foreground">项目介绍</h2>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">{token.description}</p>
        </div>
      </div>

      {/* Sticky bottom buttons */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-10 pt-4 bg-surface-container border-t border-outline-variant flex gap-4">
        <button
          onClick={handleBuyClick}
          className="flex-1 h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-base font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
        >
          {t("token.buy")}
        </button>
        <button 
          onClick={handleSellClick}
          className="flex-1 h-14 rounded-[12px] bg-transparent border-2 border-[#a078ff] text-primary-container text-base font-semibold transition-all active:scale-[0.98]"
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
      {showBuyConfirm && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowBuyConfirm(false)} />
          <div className="relative bg-surface-container rounded-t-[28px] flex flex-col max-h-[85vh] w-full max-w-[430px]">
            {/* Drag handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-surface-container-highest" />
            
            {buyStep === "input" ? (
              /* ── Step 1: Amount Input ── */
              <div className="flex flex-col h-full">
                {/* Content */}
                <div className="flex-1 px-5 pt-10 pb-4">
                  {/* Title */}
                  <h2 className="text-[22px] font-bold text-foreground mb-6">购买 {token.symbol}</h2>
                  
                  {/* Amount Input Card */}
                  <div className="bg-[#1a1720] border border-outline-variant rounded-2xl p-5 mb-4">
                    {/* Amount Display */}
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={buyAmount}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, "")
                          if (val === "" || /^\d*\.?\d*$/.test(val)) {
                            setBuyAmount(val)
                          }
                        }}
                        placeholder="0"
                        className="flex-1 min-w-0 text-[42px] font-bold text-foreground bg-transparent outline-none placeholder:text-[#494454] leading-none"
                        style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                      />
                      <button className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high border border-outline-variant">
                        <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                        <ArrowDownUp className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                    
                    {/* USDT Equivalent */}
                    <p className="text-sm text-primary-container">
                      ≈ {buyAmountNum > 0 ? buyTokenReceive : "0"} {token.symbol}
                    </p>
                  </div>
                  
                  {/* Percentage Buttons */}
                  <div className="flex items-center gap-2 mb-6">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => handleBuyAmountPercent(pct)}
                        className={`flex-1 py-3 rounded-[12px] text-sm font-medium transition-all ${
                          buyAmount === (availableUsdt * pct / 100).toFixed(2)
                            ? "bg-[#a078ff]/20 text-primary-container border border-[#a078ff]/40"
                            : "bg-surface-container-high text-on-surface-variant border border-outline-variant"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  
                  {/* Info Rows */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-on-surface-variant">可用余额</span>
                      <span className="text-sm font-semibold font-mono text-primary-container">{availableUsdt.toLocaleString()}.00 USDT</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-on-surface-variant">预估手续费</span>
                        <Info className="w-3.5 h-3.5 text-[#494454]" />
                      </div>
                      <span className="text-sm text-foreground">0.0005 {token.symbol}</span>
                    </div>
                  </div>
                </div>
                
                {/* Bottom Button */}
                <div className="px-5 pb-10 pt-4">
                  <button
                    onClick={handleBuyProceed}
                    disabled={!buyAmount || parseFloat(buyAmount) <= 0 || parseFloat(buyAmount) > availableUsdt}
                    className={`w-full h-14 rounded-[12px] text-base font-semibold transition-all active:scale-[0.98] ${
                      buyAmount && parseFloat(buyAmount) > 0 && parseFloat(buyAmount) <= availableUsdt
                        ? "bg-[#a078ff] text-[#1a1425]"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                    style={buyAmount && parseFloat(buyAmount) > 0 && parseFloat(buyAmount) <= availableUsdt ? { boxShadow: "0 0 20px rgba(160,120,255,0.25)" } : {}}
                  >
                    买入
                  </button>
                </div>
              </div>
            ) : (
              /* ── Step 2: Confirm ─�� */
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-8 pb-4">
                  <button onClick={() => setBuyStep("input")} className="w-9 h-9 flex items-center justify-center">
                    <ChevronLeft className="w-5 h-5 text-on-surface-variant" />
                  </button>
                  <h2 className="text-base font-semibold text-foreground">确认买入</h2>
                  <div className="w-9" />
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 pb-6">
                  {/* Expected receive */}
                  <div className="flex flex-col items-center py-6">
                    <p className="text-sm text-on-surface-variant mb-2">预计收到</p>
                    <p className="text-[38px] font-bold text-primary-container">{buyTokenReceive} {token.symbol}</p>
                    <div className="mt-3 px-4 py-1.5 rounded-full bg-[#a078ff]/10 border border-[#a078ff]/30">
                      <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                    </div>
                  </div>

                  {/* Details card */}
                  <div className="bg-surface-container-high border border-outline-variant rounded-[18px] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <Send className="w-4 h-4 text-primary-container rotate-180" />
                        </div>
                        <span className="text-sm text-on-surface-variant">支付金额</span>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold font-mono text-foreground">{buyAmountNum.toLocaleString()} USDT</p>
                        <p className="text-xs text-on-surface-variant">≈ ¥{(buyAmountNum * 7.2).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                          <HelpCircle className="w-4 h-4 text-on-surface-variant" />
                        </div>
                        <span className="text-sm text-on-surface-variant">网络手续费</span>
                      </div>
                      <p className="text-sm text-foreground">0.0005 USDT</p>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4 text-primary-container" />
                        </div>
                        <span className="text-sm text-on-surface-variant">价格保护 (最大滑点)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-primary-container">0.5%</span>
                        <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom buttons */}
                <div className="px-5 pb-10 pt-4 flex flex-col gap-3">
                  <button
                    onClick={handleConfirmTrade}
                    className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-base font-semibold active:scale-[0.98] transition-transform"
                    style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
                  >
                    确认交易
                  </button>
                  <button
                    onClick={() => setShowBuyConfirm(false)}
                    className="w-full h-14 rounded-[12px] bg-surface-container-high border border-outline-variant text-foreground text-base font-semibold active:scale-[0.98] transition-transform"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sell Confirmation Sheet */}
      {/* Sell Flow Sheet - Two Steps: Input -> Confirm */}
      {showSellConfirm && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowSellConfirm(false)} />
          <div className="relative bg-surface-container rounded-t-[28px] flex flex-col max-h-[85vh] w-full max-w-[430px]">
            {/* Drag handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-surface-container-highest" />

            {sellStep === "input" ? (
              /* ── Step 1: Amount Input ── */
              <div className="flex flex-col h-full">
                <div className="flex-1 px-5 pt-10 pb-4">
                  {/* Title */}
                  <h2 className="text-[22px] font-bold text-foreground mb-6">出售 {token.symbol}</h2>

                  {/* Amount Input Card */}
                  <div className="bg-[#1a1720] border border-outline-variant rounded-2xl p-5 mb-4">
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={sellAmount}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, "")
                          if (val === "" || /^\d*\.?\d*$/.test(val)) setSellAmount(val)
                        }}
                        placeholder="0.00"
                        className="flex-1 min-w-0 text-[42px] font-bold text-foreground bg-transparent outline-none placeholder:text-[#494454] leading-none"
                        style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                      />
                      <button className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-high border border-outline-variant">
                        <span className="text-sm font-semibold text-foreground">{token.symbol}</span>
                        <ArrowDownUp className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                    {/* USDT equivalent */}
                    <p className="text-sm text-primary-container">
                      ≈ {sellTokenAmount > 0 ? sellUsdtAmount : "0.00"} USDT
                    </p>
                  </div>

                  {/* Percentage Buttons */}
                  <div className="flex items-center gap-2 mb-6">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => handleSellAmountPercent(pct)}
                        className={`flex-1 py-3 rounded-[12px] text-sm font-medium transition-all ${
                          sellAmount === (availableToken * pct / 100).toFixed(4)
                            ? "bg-[#a078ff]/20 text-primary-container border border-[#a078ff]/40"
                            : "bg-surface-container-high text-on-surface-variant border border-outline-variant"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>

                  {/* Info Rows */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-on-surface-variant">可用余额</span>
                      <span className="text-sm font-semibold text-primary-container">{availableToken.toFixed(4)} {token.symbol}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm text-on-surface-variant">预估手续费</span>
                        <Info className="w-3.5 h-3.5 text-[#494454]" />
                      </div>
                      <span className="text-sm text-foreground">0.0005 {token.symbol}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Button */}
                <div className="px-5 pb-10 pt-4">
                  <button
                    onClick={handleSellProceed}
                    disabled={!sellAmount || parseFloat(sellAmount) <= 0 || parseFloat(sellAmount) > availableToken}
                    className={`w-full h-14 rounded-[12px] text-base font-semibold transition-all active:scale-[0.98] ${
                      sellAmount && parseFloat(sellAmount) > 0 && parseFloat(sellAmount) <= availableToken
                        ? "bg-[#a078ff] text-[#1a1425]"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}
                    style={sellAmount && parseFloat(sellAmount) > 0 && parseFloat(sellAmount) <= availableToken ? { boxShadow: "0 0 20px rgba(160,120,255,0.25)" } : {}}
                  >
                    卖出
                  </button>
                </div>
              </div>
            ) : (
              /* ── Step 2: Confirm ── */
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-8 pb-4">
                  <button onClick={() => setSellStep("input")} className="w-9 h-9 flex items-center justify-center">
                    <ChevronLeft className="w-5 h-5 text-on-surface-variant" />
                  </button>
                  <h2 className="text-base font-semibold text-foreground">确认卖出</h2>
                  <div className="w-9" />
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 pb-6">
                  {/* Expected receive */}
                  <div className="flex flex-col items-center py-6">
                    <p className="text-sm text-on-surface-variant mb-2">预计收到</p>
                    <p className="text-[38px] font-bold font-mono text-primary-container">{sellUsdtAmount} USDT</p>
                    <div className="mt-3 px-4 py-1.5 rounded-full bg-[#a078ff]/10 border border-[#a078ff]/30">
                      <span className="text-xs text-primary-container">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                    </div>
                  </div>

                  {/* Details card */}
                  <div className="bg-surface-container-high border border-outline-variant rounded-[18px] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <Send className="w-4 h-4 text-primary-container rotate-180" />
                        </div>
                        <span className="text-sm text-on-surface-variant">卖出数量</span>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-semibold text-foreground">{sellTokenAmount} {token.symbol}</p>
                        <p className="text-xs text-on-surface-variant">≈ ¥{(parseFloat(sellUsdtAmount) * 7.2).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                          <HelpCircle className="w-4 h-4 text-on-surface-variant" />
                        </div>
                        <span className="text-sm text-on-surface-variant">网络手续费</span>
                      </div>
                      <p className="text-sm text-foreground">0.0005 {token.symbol}</p>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4 text-primary-container" />
                        </div>
                        <span className="text-sm text-on-surface-variant">价格保护 (最大滑点)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-primary-container">0.5%</span>
                        <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom buttons */}
                <div className="px-5 pb-10 pt-4 flex flex-col gap-3">
                  <button
                    onClick={handleConfirmTrade}
                    className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-base font-semibold active:scale-[0.98] transition-transform"
                    style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
                  >
                    确认交易
                  </button>
                  <button
                    onClick={() => setShowSellConfirm(false)}
                    className="w-full h-14 rounded-[12px] bg-surface-container-high border border-outline-variant text-foreground text-base font-semibold active:scale-[0.98] transition-transform"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trade Success Sheet */}
      {showTradeSuccess && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowTradeSuccess(false)} />
          <div className="relative bg-surface-container rounded-t-[28px] flex flex-col max-h-[90vh] w-full max-w-[430px]">
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-surface-container-highest" />
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 pt-10 pb-6">
              {/* Success icon */}
              <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full bg-[#22c55e]/15 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-10 h-10 text-[#22c55e]" />
                </div>
                <h2 className="text-[22px] font-bold text-foreground">交易成功</h2>
                <p className="text-sm text-on-surface-variant mt-1">{txTime}</p>
              </div>

              {/* Summary */}
              <p className="text-sm text-on-surface-variant mb-3">交易摘要</p>
              <div className="bg-surface-container-high border border-outline-variant rounded-[18px] overflow-hidden mb-6">
                <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                      <Send className="w-4 h-4 text-primary-container rotate-180" />
                    </div>
                    <span className="text-sm text-on-surface-variant">发送金额</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {tradeType === "buy" ? `${buyUsdtAmount} USDT` : `${sellTokenAmount} ${token.symbol}`}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      ≈ ¥{tradeType === "buy" ? (buyUsdtAmount * 7.2).toLocaleString() : (parseFloat(sellUsdtAmount) * 7.2).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-4 border-b border-outline-variant">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#22c55e]/10 flex items-center justify-center">
                      <ArrowDownLeft className="w-4 h-4 text-[#22c55e]" />
                    </div>
                    <span className="text-sm text-on-surface-variant">实际收到</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary-container">
                      {tradeType === "buy" ? `${(buyUsdtAmount / token.usdtRate).toFixed(6)} ${token.symbol}` : `${sellUsdtAmount} USDT`}
                    </p>
                    <p className="text-xs text-on-surface-variant">汇率: 1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</p>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                      <HelpCircle className="w-4 h-4 text-on-surface-variant" />
                    </div>
                    <span className="text-sm text-on-surface-variant">网络手续费</span>
                  </div>
                  <p className="text-sm text-foreground">0.0005 USDT</p>
                </div>
              </div>

              {/* TxID */}
              <div>
                <p className="text-sm text-on-surface-variant mb-2">交易哈希 (TxID)</p>
                <div className="flex items-start justify-between gap-2 p-4 bg-surface-container-high border border-outline-variant rounded-[14px]">
                  <p className="text-xs text-foreground break-all leading-relaxed flex-1">{txHash}</p>
                  <button onClick={handleCopy} className="shrink-0 p-1.5 rounded-lg bg-surface-container-highest active:scale-95 transition-transform">
                    {copied ? <Check className="w-4 h-4 text-[#22c55e]" /> : <Copy className="w-4 h-4 text-on-surface-variant" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom button */}
            <div className="px-5 pb-10 pt-4">
              <button
                onClick={() => setShowTradeSuccess(false)}
                className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-base font-semibold active:scale-[0.98] transition-transform"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}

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
