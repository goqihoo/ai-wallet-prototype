"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft, Star, Send, QrCode, DollarSign, ScrollText, HelpCircle, ShieldCheck, X, ChevronRight, Copy, Check, CheckCircle2, ArrowDownLeft, ArrowDownUp, Info } from "lucide-react"
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { useTranslation } from "@/lib/language-context"

const tokenData: Record<string, {
  name: string
  symbol: string
  price: string
  priceNum: number
  usdtRate: number
  change: string
  changePositive: boolean
  high: string
  low: string
  holding: string
  holdingNum: number
  holdingValue: string
  marketCap: string
  totalSupply: string
  circulation: string
  description: string
  color: string
}> = {
  ETH: {
    name: "Ethereum",
    symbol: "ETH",
    price: "$2,685.42",
    priceNum: 2685.42,
    usdtRate: 2618.52,
    change: "+4.25%",
    changePositive: true,
    high: "$2,745.00",
    low: "$2,550.00",
    holding: "2.45 ETH",
    holdingNum: 2.45,
    holdingValue: "$2,685.42 USDT",
    marketCap: "$325,482,192,405",
    totalSupply: "120,123,456 ETH",
    circulation: "120,123,456 ETH",
    description: `以太坊（Ethereum）是一个开源的有智能合约功能的公共区块链平台。它通过其专用加密货币以太币（Ether，简称 ETH）提供去中心化的以太虚拟机（Ethereum Virtual Machine）来处理点对点合约。以太坊的概念首次在2013至2014年间由维塔利克·布特林受比特币启发后提出，大意为"下一代加密货币与去中心化应用平台"。`,
    color: "#627eea",
  },
  USDC: {
    name: "USD Coin",
    symbol: "USDC",
    price: "$1.00",
    priceNum: 1.00,
    usdtRate: 1.00,
    change: "-0.01%",
    changePositive: false,
    high: "$1.001",
    low: "$0.999",
    holding: "542.00 USDC",
    holdingNum: 542.00,
    holdingValue: "$542.00 USDT",
    marketCap: "$43,200,000,000",
    totalSupply: "43,200,000,000 USDC",
    circulation: "43,200,000,000 USDC",
    description: `USD Coin（USDC）是一种与美元1:1挂钩的稳定币，由Circle和Coinbase联合发行。USDC建立在以太坊区块链上，每一枚USDC均有对应的美元储备支撑，提供透明、可信赖的数字美元。`,
    color: "#2775ca",
  },
  DAI: {
    name: "Dai",
    symbol: "DAI",
    price: "$1.00",
    priceNum: 1.00,
    usdtRate: 1.00,
    change: "-0.01%",
    changePositive: false,
    high: "$1.002",
    low: "$0.998",
    holding: "120.50 DAI",
    holdingNum: 120.50,
    holdingValue: "$120.45 USDT",
    marketCap: "$5,300,000,000",
    totalSupply: "5,300,000,000 DAI",
    circulation: "5,300,000,000 DAI",
    description: `Dai是MakerDAO协议发行的去中心化稳定币，与美元软锚定。与中心化稳定币不同，Dai通过超额抵押加密资产（如ETH）在链上生成，无需信任任何中心化机构。`,
    color: "#f5ac37",
  },
  UNI: {
    name: "Uniswap",
    symbol: "UNI",
    price: "$6.77",
    priceNum: 6.77,
    usdtRate: 6.77,
    change: "-1.32%",
    changePositive: false,
    high: "$7.10",
    low: "$6.55",
    holding: "0 UNI",
    holdingNum: 0,
    holdingValue: "$0 USDT",
    marketCap: "$4,060,000,000",
    totalSupply: "1,000,000,000 UNI",
    circulation: "600,000,000 UNI",
    description: `Uniswap是建立在以太坊上的去中心化交易协议，允许用户无需中介即可交换ERC-20代币。其自动做市商（AMM）机制通过流动性池实现代币互换，UNI是其治理代币。`,
    color: "#ff007a",
  },
}

function generateChartData(basePrice: number, period: string) {
  const points = period === "1H" ? 12 : period === "1D" ? 24 : period === "1W" ? 28 : 30
  const labels1D = ["04:00", "08:00", "12:00", "16:00", "20:00", "23:59"]
  const data = []
  let price = basePrice * 0.95
  for (let i = 0; i < points; i++) {
    price = price + (Math.random() - 0.45) * basePrice * 0.015
    data.push({
      time: period === "1D" ? labels1D[Math.floor(i / (points / labels1D.length))] || "" : `${i}`,
      price: Math.max(price, basePrice * 0.85),
    })
  }
  return data
}

const periods = ["1H", "1D", "1W", "1M", "YTD", "ALL"]

export default function TokenDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t } = useTranslation()
  const symbol = (params.symbol as string).toUpperCase()
  const token = tokenData[symbol] || tokenData["ETH"]
  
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

  const chartData = generateChartData(token.priceNum, activePeriod)
  const xLabels = ["04:00", "08:00", "12:00", "16:00", "20:00", "23:59"]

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
    { icon: ScrollText, labelKey: "home.history", onClick: () => setShowTxHistory(true) },
  ]

  return (
    <div className="min-h-screen bg-[#15121b] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-4 shrink-0">
        <button
          onClick={() => router.push("/home")}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
        </button>

        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[13px] font-bold"
            style={{ backgroundColor: token.color }}
          >
            {symbol[0]}
          </div>
          <span className="text-[17px] font-semibold text-[#e7e0ed]">{token.name}</span>
          <ShieldCheck className="w-4 h-4 text-[#30a46c]" />
        </div>

        <button
          onClick={() => setIsStarred(!isStarred)}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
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
                <span className="text-[32px] font-bold text-[#e7e0ed] tracking-tight">
                  {token.price}
                </span>
                <span className="text-[15px] text-[#958ea0]">USDT</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <span className={`text-[14px] font-medium ${token.changePositive ? "text-[#30a46c]" : "text-[#e5484d]"}`}>
                  {token.changePositive ? "↗" : "↘"} {token.change} (今日)
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[12px] text-[#958ea0]">最高价</p>
              <p className="text-[14px] font-medium text-[#e7e0ed]">{token.high}</p>
              <p className="text-[12px] text-[#958ea0] mt-2">最低价</p>
              <p className="text-[14px] font-medium text-[#e7e0ed]">{token.low}</p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="mx-5 mb-3 p-4 rounded-[16px] bg-[#1a1720] border border-[#2c2832]">
          <div className="h-[160px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a078ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a078ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  ticks={xLabels}
                  tick={{ fill: "#958ea0", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <Tooltip
                  contentStyle={{ background: "#2c2832", border: "1px solid #494454", borderRadius: 8 }}
                  labelStyle={{ color: "#958ea0", fontSize: 12 }}
                  itemStyle={{ color: "#e7e0ed", fontSize: 13 }}
                  formatter={(v: number) => [`$${v.toFixed(2)}`, "价格"]}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#a078ff"
                  strokeWidth={2}
                  fill="url(#priceGradient)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Period tabs */}
          <div className="flex items-center justify-between mt-3 px-1">
            {periods.map((p) => (
              <button
                key={p}
                onClick={() => setActivePeriod(p)}
                className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-all ${
                  activePeriod === p
                    ? "bg-[#a078ff]/20 text-[#a078ff]"
                    : "text-[#958ea0] hover:text-[#cbc3d7]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mx-5 mb-5 grid grid-cols-4 gap-3">
          {actionButtons.map((action) => (
            <button
              key={action.labelKey}
              onClick={action.onClick}
              className="flex flex-col items-center gap-3 py-4 rounded-[20px] active:scale-95 transition-transform"
            >
              <div className="w-14 h-14 rounded-[16px] bg-[#2c2832] flex items-center justify-center">
                <action.icon className="w-6 h-6 text-[#a078ff]" strokeWidth={1.5} />
              </div>
              <span className="text-[12px] text-[#cbc3d7] leading-tight text-center">{t(action.labelKey)}</span>
            </button>
          ))}
        </div>

        {/* Holdings */}
        <div className="mx-5 mb-5">
          <h2 className="text-[16px] font-semibold text-[#e7e0ed] mb-3">持仓情况</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
              <p className="text-[12px] text-[#958ea0] mb-1.5">持仓数量</p>
              <p className="text-[16px] font-semibold text-[#e7e0ed]">{token.holding}</p>
            </div>
            <div className="p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
              <p className="text-[12px] text-[#958ea0] mb-1.5">持仓价值</p>
              <p className="text-[16px] font-semibold text-[#e7e0ed]">{token.holdingValue}</p>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="mx-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#958ea0]" />
              <h2 className="text-[16px] font-semibold text-[#e7e0ed]">市场指标</h2>
            </div>
            <span className="text-[12px] text-[#958ea0]">数据由 CoinGecko 提供</span>
          </div>
          <div className="rounded-[16px] bg-[#211e27] border border-[#2c2832] overflow-hidden">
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
                  i < arr.length - 1 ? "border-b border-[#2c2832]" : ""
                }`}
              >
                <span className="text-[14px] text-[#958ea0]">{t(row.labelKey)}</span>
                <span className="text-[14px] font-medium text-[#e7e0ed]">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project Description */}
        <div className="mx-5 mb-5">
          <div className="flex items-center gap-1.5 mb-3">
            <HelpCircle className="w-4 h-4 text-[#958ea0]" />
            <h2 className="text-[16px] font-semibold text-[#e7e0ed]">项目介绍</h2>
          </div>
          <p className="text-[13px] text-[#958ea0] leading-relaxed">{token.description}</p>
        </div>
      </div>

      {/* Sticky bottom buttons */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-10 pt-4 bg-[#15121b] border-t border-[#2c2832] flex gap-4">
        <button
          onClick={handleBuyClick}
          className="flex-1 h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
        >
          {t("token.buy")}
        </button>
        <button 
          onClick={handleSellClick}
          className="flex-1 h-14 rounded-[12px] bg-transparent border-2 border-[#a078ff] text-[#a078ff] text-[16px] font-semibold transition-all active:scale-[0.98]"
        >
          {t("token.sell")}
        </button>
      </div>

      {/* Send Flow */}
      <SendFlow
        isOpen={showSendFlow}
        onClose={() => setShowSendFlow(false)}
        preselectedToken={{ symbol: token.symbol, name: token.name, balance: token.holdingNum.toString(), value: token.holdingValue, change: token.change, changePositive: token.changePositive, color: token.color }}
      />

      {/* Receive Sheet */}
      <ReceiveSheet
        isOpen={showReceiveSheet}
        onClose={() => setShowReceiveSheet(false)}
      />

      {/* Buy Flow */}
      <BuyFlow
        isOpen={showBuyFlow}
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
          <div className="relative bg-[#15121b] rounded-t-[28px] flex flex-col max-h-[85vh] w-full max-w-[430px]">
            {/* Drag handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-[#2c2832]" />
            
            {buyStep === "input" ? (
              /* ── Step 1: Amount Input ── */
              <div className="flex flex-col h-full">
                {/* Content */}
                <div className="flex-1 px-5 pt-10 pb-4">
                  {/* Title */}
                  <h2 className="text-[22px] font-bold text-[#e7e0ed] mb-6">购买 {token.symbol}</h2>
                  
                  {/* Amount Input Card */}
                  <div className="bg-[#1a1720] border border-[#2c2832] rounded-[20px] p-5 mb-4">
                    {/* Amount Display */}
                    <div className="flex items-center justify-between mb-2">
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
                        className="flex-1 text-[42px] font-bold text-[#e7e0ed] bg-transparent outline-none placeholder:text-[#494454]"
                        style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                      />
                      <button className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#211e27] border border-[#2c2832]">
                        <span className="text-[15px] font-semibold text-[#e7e0ed]">{token.symbol}</span>
                        <ArrowDownUp className="w-4 h-4 text-[#958ea0]" />
                      </button>
                    </div>
                    
                    {/* USDT Equivalent */}
                    <p className="text-[15px] text-[#a078ff]">
                      ≈ {buyAmountNum > 0 ? buyTokenReceive : "0"} {token.symbol}
                    </p>
                  </div>
                  
                  {/* Percentage Buttons */}
                  <div className="flex items-center gap-2 mb-6">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => handleBuyAmountPercent(pct)}
                        className={`flex-1 py-3 rounded-[12px] text-[14px] font-medium transition-all ${
                          buyAmount === (availableUsdt * pct / 100).toFixed(2)
                            ? "bg-[#a078ff]/20 text-[#a078ff] border border-[#a078ff]/40"
                            : "bg-[#211e27] text-[#958ea0] border border-[#2c2832]"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  
                  {/* Info Rows */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] text-[#958ea0]">可用余额</span>
                      <span className="text-[14px] font-semibold text-[#a078ff]">{availableUsdt.toLocaleString()}.00 USDT</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] text-[#958ea0]">预估手续费</span>
                        <Info className="w-3.5 h-3.5 text-[#494454]" />
                      </div>
                      <span className="text-[14px] text-[#e7e0ed]">0.0005 {token.symbol}</span>
                    </div>
                  </div>
                </div>
                
                {/* Bottom Button */}
                <div className="px-5 pb-10 pt-4">
                  <button
                    onClick={handleBuyProceed}
                    disabled={!buyAmount || parseFloat(buyAmount) <= 0 || parseFloat(buyAmount) > availableUsdt}
                    className={`w-full h-14 rounded-[12px] text-[16px] font-semibold transition-all active:scale-[0.98] ${
                      buyAmount && parseFloat(buyAmount) > 0 && parseFloat(buyAmount) <= availableUsdt
                        ? "bg-[#a078ff] text-[#1a1425]"
                        : "bg-[#2c2832] text-[#958ea0]"
                    }`}
                    style={buyAmount && parseFloat(buyAmount) > 0 && parseFloat(buyAmount) <= availableUsdt ? { boxShadow: "0 0 20px rgba(160,120,255,0.25)" } : {}}
                  >
                    买入
                  </button>
                </div>
              </div>
            ) : (
              /* ── Step 2: Confirm ── */
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-8 pb-4">
                  <button onClick={() => setBuyStep("input")} className="w-9 h-9 flex items-center justify-center">
                    <ChevronLeft className="w-5 h-5 text-[#958ea0]" />
                  </button>
                  <h2 className="text-[17px] font-semibold text-[#e7e0ed]">确认买入</h2>
                  <div className="w-9" />
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 pb-6">
                  {/* Expected receive */}
                  <div className="flex flex-col items-center py-6">
                    <p className="text-[14px] text-[#958ea0] mb-2">预计收到</p>
                    <p className="text-[38px] font-bold text-[#a078ff]">{buyTokenReceive} {token.symbol}</p>
                    <div className="mt-3 px-4 py-1.5 rounded-full bg-[#a078ff]/10 border border-[#a078ff]/30">
                      <span className="text-[13px] text-[#a078ff]">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                    </div>
                  </div>

                  {/* Details card */}
                  <div className="bg-[#211e27] border border-[#2c2832] rounded-[18px] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <Send className="w-4 h-4 text-[#a078ff] rotate-180" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">支付金额</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[16px] font-semibold text-[#e7e0ed]">{buyAmountNum.toLocaleString()} USDT</p>
                        <p className="text-[12px] text-[#958ea0]">≈ ¥{(buyAmountNum * 7.2).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                          <HelpCircle className="w-4 h-4 text-[#958ea0]" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">网络手续费</span>
                      </div>
                      <p className="text-[14px] text-[#e7e0ed]">0.0005 USDT</p>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4 text-[#a078ff]" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">价格保护 (最大滑点)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[14px] text-[#a078ff]">0.5%</span>
                        <ChevronRight className="w-4 h-4 text-[#958ea0]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom buttons */}
                <div className="px-5 pb-10 pt-4 flex flex-col gap-3">
                  <button
                    onClick={handleConfirmTrade}
                    className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold active:scale-[0.98] transition-transform"
                    style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
                  >
                    确认交易
                  </button>
                  <button
                    onClick={() => setShowBuyConfirm(false)}
                    className="w-full h-14 rounded-[12px] bg-[#211e27] border border-[#2c2832] text-[#e7e0ed] text-[16px] font-semibold active:scale-[0.98] transition-transform"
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
          <div className="relative bg-[#15121b] rounded-t-[28px] flex flex-col max-h-[85vh] w-full max-w-[430px]">
            {/* Drag handle */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-[#2c2832]" />

            {sellStep === "input" ? (
              /* ── Step 1: Amount Input ── */
              <div className="flex flex-col h-full">
                <div className="flex-1 px-5 pt-10 pb-4">
                  {/* Title */}
                  <h2 className="text-[22px] font-bold text-[#e7e0ed] mb-6">出售 {token.symbol}</h2>

                  {/* Amount Input Card */}
                  <div className="bg-[#1a1720] border border-[#2c2832] rounded-[20px] p-5 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={sellAmount}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9.]/g, "")
                          if (val === "" || /^\d*\.?\d*$/.test(val)) setSellAmount(val)
                        }}
                        placeholder="0.00"
                        className="flex-1 text-[42px] font-bold text-[#e7e0ed] bg-transparent outline-none placeholder:text-[#494454]"
                        style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                      />
                      <button className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#211e27] border border-[#2c2832]">
                        <span className="text-[15px] font-semibold text-[#e7e0ed]">{token.symbol}</span>
                        <ArrowDownUp className="w-4 h-4 text-[#958ea0]" />
                      </button>
                    </div>
                    {/* USDT equivalent */}
                    <p className="text-[15px] text-[#a078ff]">
                      ≈ {sellTokenAmount > 0 ? sellUsdtAmount : "0.00"} USDT
                    </p>
                  </div>

                  {/* Percentage Buttons */}
                  <div className="flex items-center gap-2 mb-6">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => handleSellAmountPercent(pct)}
                        className={`flex-1 py-3 rounded-[12px] text-[14px] font-medium transition-all ${
                          sellAmount === (availableToken * pct / 100).toFixed(4)
                            ? "bg-[#a078ff]/20 text-[#a078ff] border border-[#a078ff]/40"
                            : "bg-[#211e27] text-[#958ea0] border border-[#2c2832]"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>

                  {/* Info Rows */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] text-[#958ea0]">可用余额</span>
                      <span className="text-[14px] font-semibold text-[#a078ff]">{availableToken.toFixed(4)} {token.symbol}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] text-[#958ea0]">预估手续费</span>
                        <Info className="w-3.5 h-3.5 text-[#494454]" />
                      </div>
                      <span className="text-[14px] text-[#e7e0ed]">0.0005 {token.symbol}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Button */}
                <div className="px-5 pb-10 pt-4">
                  <button
                    onClick={handleSellProceed}
                    disabled={!sellAmount || parseFloat(sellAmount) <= 0 || parseFloat(sellAmount) > availableToken}
                    className={`w-full h-14 rounded-[12px] text-[16px] font-semibold transition-all active:scale-[0.98] ${
                      sellAmount && parseFloat(sellAmount) > 0 && parseFloat(sellAmount) <= availableToken
                        ? "bg-[#a078ff] text-[#1a1425]"
                        : "bg-[#2c2832] text-[#958ea0]"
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
                    <ChevronLeft className="w-5 h-5 text-[#958ea0]" />
                  </button>
                  <h2 className="text-[17px] font-semibold text-[#e7e0ed]">确认卖出</h2>
                  <div className="w-9" />
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 pb-6">
                  {/* Expected receive */}
                  <div className="flex flex-col items-center py-6">
                    <p className="text-[14px] text-[#958ea0] mb-2">预计收到</p>
                    <p className="text-[38px] font-bold text-[#a078ff]">{sellUsdtAmount} USDT</p>
                    <div className="mt-3 px-4 py-1.5 rounded-full bg-[#a078ff]/10 border border-[#a078ff]/30">
                      <span className="text-[13px] text-[#a078ff]">1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</span>
                    </div>
                  </div>

                  {/* Details card */}
                  <div className="bg-[#211e27] border border-[#2c2832] rounded-[18px] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <Send className="w-4 h-4 text-[#a078ff] rotate-180" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">卖出数量</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[16px] font-semibold text-[#e7e0ed]">{sellTokenAmount} {token.symbol}</p>
                        <p className="text-[12px] text-[#958ea0]">≈ ¥{(parseFloat(sellUsdtAmount) * 7.2).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                          <HelpCircle className="w-4 h-4 text-[#958ea0]" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">网络手续费</span>
                      </div>
                      <p className="text-[14px] text-[#e7e0ed]">0.0005 {token.symbol}</p>
                    </div>

                    <div className="flex items-center justify-between px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4 text-[#a078ff]" />
                        </div>
                        <span className="text-[14px] text-[#958ea0]">价格保护 (最大滑点)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[14px] text-[#a078ff]">0.5%</span>
                        <ChevronRight className="w-4 h-4 text-[#958ea0]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom buttons */}
                <div className="px-5 pb-10 pt-4 flex flex-col gap-3">
                  <button
                    onClick={handleConfirmTrade}
                    className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold active:scale-[0.98] transition-transform"
                    style={{ boxShadow: "0 0 20px rgba(160,120,255,0.25)" }}
                  >
                    确认交易
                  </button>
                  <button
                    onClick={() => setShowSellConfirm(false)}
                    className="w-full h-14 rounded-[12px] bg-[#211e27] border border-[#2c2832] text-[#e7e0ed] text-[16px] font-semibold active:scale-[0.98] transition-transform"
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
          <div className="relative bg-[#15121b] rounded-t-[28px] flex flex-col max-h-[90vh] w-full max-w-[430px]">
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-[#2c2832]" />
            
            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 pt-10 pb-6">
              {/* Success icon */}
              <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full bg-[#22c55e]/15 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-10 h-10 text-[#22c55e]" />
                </div>
                <h2 className="text-[22px] font-bold text-[#e7e0ed]">交易成功</h2>
                <p className="text-[14px] text-[#958ea0] mt-1">{txTime}</p>
              </div>

              {/* Summary */}
              <p className="text-[14px] text-[#958ea0] mb-3">交易摘要</p>
              <div className="bg-[#211e27] border border-[#2c2832] rounded-[18px] overflow-hidden mb-6">
                <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
                      <Send className="w-4 h-4 text-[#a078ff] rotate-180" />
                    </div>
                    <span className="text-[14px] text-[#958ea0]">发送金额</span>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold text-[#e7e0ed]">
                      {tradeType === "buy" ? `${buyUsdtAmount} USDT` : `${sellTokenAmount} ${token.symbol}`}
                    </p>
                    <p className="text-[12px] text-[#958ea0]">
                      ≈ ¥{tradeType === "buy" ? (buyUsdtAmount * 7.2).toLocaleString() : (parseFloat(sellUsdtAmount) * 7.2).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#22c55e]/10 flex items-center justify-center">
                      <ArrowDownLeft className="w-4 h-4 text-[#22c55e]" />
                    </div>
                    <span className="text-[14px] text-[#958ea0]">实际收到</span>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-semibold text-[#a078ff]">
                      {tradeType === "buy" ? `${buyTokenAmount} ${token.symbol}` : `${sellUsdtAmount} USDT`}
                    </p>
                    <p className="text-[12px] text-[#958ea0]">汇率: 1 {token.symbol} = {token.usdtRate.toLocaleString()} USDT</p>
                  </div>
                </div>

                <div className="flex items-center justify-between px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#958ea0]/10 flex items-center justify-center">
                      <HelpCircle className="w-4 h-4 text-[#958ea0]" />
                    </div>
                    <span className="text-[14px] text-[#958ea0]">网络手续费</span>
                  </div>
                  <p className="text-[14px] text-[#e7e0ed]">0.0005 USDT</p>
                </div>
              </div>

              {/* TxID */}
              <div>
                <p className="text-[14px] text-[#958ea0] mb-2">交易哈希 (TxID)</p>
                <div className="flex items-start justify-between gap-2 p-4 bg-[#211e27] border border-[#2c2832] rounded-[14px]">
                  <p className="text-[13px] text-[#e7e0ed] break-all leading-relaxed flex-1">{txHash}</p>
                  <button onClick={handleCopy} className="shrink-0 p-1.5 rounded-[8px] bg-[#2c2832] active:scale-95 transition-transform">
                    {copied ? <Check className="w-4 h-4 text-[#22c55e]" /> : <Copy className="w-4 h-4 text-[#958ea0]" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom button */}
            <div className="px-5 pb-10 pt-4">
              <button
                onClick={() => setShowTradeSuccess(false)}
                className="w-full h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold active:scale-[0.98] transition-transform"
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
