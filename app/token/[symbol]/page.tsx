"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { ChevronLeft, Star, Send, QrCode, DollarSign, ScrollText, HelpCircle, ShieldCheck } from "lucide-react"
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from "recharts"

const tokenData: Record<string, {
  name: string
  symbol: string
  price: string
  priceNum: number
  change: string
  changePositive: boolean
  high: string
  low: string
  holding: string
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
    change: "+4.25%",
    changePositive: true,
    high: "$2,745.00",
    low: "$2,550.00",
    holding: "2.45 ETH",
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
    change: "-0.01%",
    changePositive: false,
    high: "$1.001",
    low: "$0.999",
    holding: "542.00 USDC",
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
    change: "-0.01%",
    changePositive: false,
    high: "$1.002",
    low: "$0.998",
    holding: "120.50 DAI",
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
    change: "-1.32%",
    changePositive: false,
    high: "$7.10",
    low: "$6.55",
    holding: "0 UNI",
    holdingValue: "$0 USDT",
    marketCap: "$4,060,000,000",
    totalSupply: "1,000,000,000 UNI",
    circulation: "600,000,000 UNI",
    description: `Uniswap是建立在以太坊上的去中心化交易协议，允许用户无需中介即可交换ERC-20代币。其自动做市商（AMM）机制通过流动性池实现代币互换，UNI是其治理代币。`,
    color: "#ff007a",
  },
}

// Generate realistic-looking chart data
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
  const symbol = (params.symbol as string).toUpperCase()
  const token = tokenData[symbol] || tokenData["ETH"]
  const [activePeriod, setActivePeriod] = useState("1D")
  const [isStarred, setIsStarred] = useState(false)

  const chartData = generateChartData(token.priceNum, activePeriod)
  const xLabels = ["04:00", "08:00", "12:00", "16:00", "20:00", "23:59"]

  return (
    <div className="min-h-screen bg-[#15121b] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-4 shrink-0">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
        </button>

        <div className="flex items-center gap-2">
          {/* Token icon placeholder */}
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
                <span
                  className="text-[32px] font-bold text-[#e7e0ed] tracking-tight"
                  style={{ fontFamily: "var(--font-manrope), Manrope, sans-serif" }}
                >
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
          {[
            { icon: Send, label: "发送" },
            { icon: QrCode, label: "收款" },
            { icon: DollarSign, label: "现金购买" },
            { icon: ScrollText, label: "交易记录" },
          ].map((action) => (
            <button
              key={action.label}
              className="flex flex-col items-center gap-2 py-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
            >
              <div className="w-11 h-11 rounded-[12px] bg-[#2c2832] flex items-center justify-center">
                <action.icon className="w-5 h-5 text-[#a078ff]" />
              </div>
              <span className="text-[11px] text-[#cbc3d7] leading-tight text-center">{action.label}</span>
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
              { label: "名称", value: token.name },
              { label: "符号", value: token.symbol },
              { label: "市值", value: token.marketCap },
              { label: "总供应量", value: token.totalSupply },
              { label: "流通量", value: token.circulation },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                className={`flex items-center justify-between px-4 py-3.5 ${
                  i < arr.length - 1 ? "border-b border-[#2c2832]" : ""
                }`}
              >
                <span className="text-[14px] text-[#958ea0]">{row.label}</span>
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
          <p className="text-[14px] text-[#cbc3d7] leading-relaxed">{token.description}</p>
        </div>
      </div>

      {/* Sticky bottom buttons */}
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-10 pt-4 bg-[#15121b] border-t border-[#2c2832] flex gap-4">
        <button
          className="flex-1 h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
        >
          买入
        </button>
        <button className="flex-1 h-14 rounded-[12px] bg-transparent border-2 border-[#a078ff] text-[#a078ff] text-[16px] font-semibold transition-all active:scale-[0.98]">
          卖出
        </button>
      </div>
    </div>
  )
}
