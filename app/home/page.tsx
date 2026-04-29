"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronRight,
  DollarSign,
  Building2,
  Send,
  QrCode,
  ArrowLeftRight,
  Eye,
  EyeOff,
  X,
  HelpCircle,
  Wallet,
  BarChart3,
  Gift,
  Settings,
  ChevronLeft,
  Star,
  ScrollText,
  ShieldCheck,
} from "lucide-react"
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from "recharts"
import { SendFlow } from "@/components/send-flow"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { ExchangeWithdrawFlow } from "@/components/exchange-withdraw-flow"
import { WalletHeader } from "@/components/wallet-header"
import { useWallet } from "@/lib/wallet-context"

type WalletEntryType = "new" | "exchange" | "import"

const tokens = [
  { symbol: "ETH",  name: "Ethereum", amount: "6.37",   value: "$22,340.18", color: "#627eea" },
  { symbol: "USDC", name: "USD Coin", amount: "542.00", value: "$542.00",    color: "#2775ca" },
  { symbol: "DAI",  name: "Dai",      amount: "120.50", value: "$120.45",    color: "#f5ac37" },
  { symbol: "UNI",  name: "Uniswap",  amount: "0",      value: "$0",         color: "#ff007a" },
]

const hiddenTokens = [
  { symbol: "O3",      name: "Ethereum", amount: "6.37",   color: "#627eea" },
  { symbol: "ChatGPT", name: "USD Coin", amount: "542.00", color: "#2775ca" },
]

const tokenDetails: Record<string, {
  price: string; priceNum: number; change: string; changePositive: boolean
  high: string; low: string; holding: string; holdingValue: string
  marketCap: string; totalSupply: string; circulation: string; description: string
}> = {
  ETH: {
    price: "$2,685.42", priceNum: 2685.42, change: "+4.25%", changePositive: true,
    high: "$2,745.00", low: "$2,550.00", holding: "2.45 ETH", holdingValue: "$2,685.42 USDT",
    marketCap: "$325,482,192,405", totalSupply: "120,123,456 ETH", circulation: "120,123,456 ETH",
    description: `以太坊（Ethereum）是一个开源的有智能合约功能的公共区块链平台。它通过其专用加密货币以太币提供去中心化的以太虚拟机来处理点对点合约。以太坊的概念首次在2013至2014年间由维塔利克·布特林受比特币启发后提出，大意为"下一代加密货币与去中心化应用平台"。`,
  },
  USDC: {
    price: "$1.00", priceNum: 1.00, change: "-0.01%", changePositive: false,
    high: "$1.001", low: "$0.999", holding: "542.00 USDC", holdingValue: "$542.00 USDT",
    marketCap: "$43,200,000,000", totalSupply: "43,200,000,000 USDC", circulation: "43,200,000,000 USDC",
    description: `USD Coin（USDC）是一种与美元1:1挂钩的稳定币，由Circle和Coinbase联合发行。USDC建立在以太坊区块链上，每一枚USDC均有对应的美元储备支撑，提供透明、可信赖的数字美元。`,
  },
  DAI: {
    price: "$1.00", priceNum: 1.00, change: "-0.01%", changePositive: false,
    high: "$1.002", low: "$0.998", holding: "120.50 DAI", holdingValue: "$120.45 USDT",
    marketCap: "$5,300,000,000", totalSupply: "5,300,000,000 DAI", circulation: "5,300,000,000 DAI",
    description: `Dai是MakerDAO协议发行的去中心化稳定币，与美元软锚定。与中心化稳定币不同，Dai通过超额抵押加密资产在链上生成，无需信任任何中心化机构。`,
  },
  UNI: {
    price: "$6.77", priceNum: 6.77, change: "-1.32%", changePositive: false,
    high: "$7.10", low: "$6.55", holding: "0 UNI", holdingValue: "$0 USDT",
    marketCap: "$4,060,000,000", totalSupply: "1,000,000,000 UNI", circulation: "600,000,000 UNI",
    description: `Uniswap是建立在以太坊上的去中心化交易协议，允许用户无需中介即可交换ERC-20代币。其自动做市商机制通过流动性池实现代币互换，UNI是其治理代币。`,
  },
}

const periods = ["1H", "1D", "1W", "1M", "YTD", "ALL"]

function generateChartData(basePrice: number) {
  let price = basePrice * 0.95
  return Array.from({ length: 24 }, (_, i) => {
    price = price + (Math.random() - 0.45) * basePrice * 0.015
    return { time: i, price: Math.max(price, basePrice * 0.85) }
  })
}

const xTicks = ["04:00", "08:00", "12:00", "16:00", "20:00", "23:59"]

function TokenBottomSheet({
  symbol,
  name,
  color,
  onClose,
}: {
  symbol: string
  name: string
  color: string
  onClose: () => void
}) {
  const detail = tokenDetails[symbol] || tokenDetails["ETH"]
  const [activePeriod, setActivePeriod] = useState("1D")
  const [isStarred, setIsStarred] = useState(false)
  const [chartData] = useState(() => generateChartData(detail.priceNum))

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#1a1720] rounded-t-[24px] flex flex-col"
        style={{ maxHeight: "90vh" }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-[#494454]" />
        </div>

        {/* Sheet header */}
        <div className="flex items-center justify-between px-5 py-3 shrink-0">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-[#e7e0ed]" />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[13px] font-bold"
              style={{ backgroundColor: color }}
            >
              {symbol[0]}
            </div>
            <span className="text-[17px] font-semibold text-[#e7e0ed]">{name}</span>
            <ShieldCheck className="w-4 h-4 text-[#30a46c]" />
          </div>
          <button
            onClick={() => setIsStarred(!isStarred)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#211e27] transition-colors"
          >
            <Star
              className="w-5 h-5 transition-colors"
              fill={isStarred ? "#a078ff" : "none"}
              stroke={isStarred ? "#a078ff" : "#958ea0"}
            />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto pb-28">
          {/* Price */}
          <div className="px-5 mb-5 mt-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[30px] font-bold text-[#e7e0ed] tracking-tight">
                    {detail.price}
                  </span>
                  <span className="text-[14px] text-[#958ea0]">USDT</span>
                </div>
                <span className={`text-[14px] font-medium mt-1 block ${detail.changePositive ? "text-[#30a46c]" : "text-[#e5484d]"}`}>
                  {detail.changePositive ? "↗" : "↘"} {detail.change} (今日)
                </span>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#958ea0]">最高价</p>
                <p className="text-[13px] font-medium text-[#e7e0ed]">{detail.high}</p>
                <p className="text-[11px] text-[#958ea0] mt-2">最低���</p>
                <p className="text-[13px] font-medium text-[#e7e0ed]">{detail.low}</p>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="mx-5 mb-4 p-4 rounded-[16px] bg-[#15121b] border border-[#2c2832]">
            <div className="h-[140px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a078ff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#a078ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    ticks={[0, 4, 8, 12, 16, 20, 23]}
                    tickFormatter={(v) => xTicks[Math.floor(v / 4)] || ""}
                    tick={{ fill: "#958ea0", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ background: "#2c2832", border: "1px solid #494454", borderRadius: 8 }}
                    labelStyle={{ color: "#958ea0", fontSize: 11 }}
                    itemStyle={{ color: "#e7e0ed", fontSize: 12 }}
                    formatter={(v: number) => [`$${v.toFixed(2)}`, "价格"]}
                  />
                  <Area type="monotone" dataKey="price" stroke="#a078ff" strokeWidth={2} fill="url(#tokenGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-between mt-2 px-1">
              {periods.map((p) => (
                <button
                  key={p}
                  onClick={() => setActivePeriod(p)}
                  className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium transition-all ${
                    activePeriod === p ? "bg-[#a078ff]/20 text-[#a078ff]" : "text-[#958ea0]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="mx-5 mb-5 grid grid-cols-4 gap-3">
            {[
              { icon: Send, label: "发送" },
              { icon: QrCode, label: "收款" },
              { icon: DollarSign, label: "现金购买" },
              { icon: ScrollText, label: "交易记录" },
            ].map((a) => (
              <button
                key={a.label}
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-14 h-14 rounded-[20px] bg-[#a078ff]/10 flex items-center justify-center">
                  <a.icon className="w-6 h-6 text-[#a078ff]" strokeWidth={1.5} />
                </div>
                <span className="text-[12px] text-[#cbc3d7] text-center">{a.label}</span>
              </button>
            ))}
          </div>

          {/* Holdings */}
          <div className="mx-5 mb-5">
            <h2 className="text-[15px] font-semibold text-[#e7e0ed] mb-3">持仓情况</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
                <p className="text-[11px] text-[#958ea0] mb-1">持仓数量</p>
                <p className="text-[15px] font-semibold text-[#e7e0ed]">{detail.holding}</p>
              </div>
              <div className="p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
                <p className="text-[11px] text-[#958ea0] mb-1">持仓价值</p>
                <p className="text-[14px] font-semibold text-[#e7e0ed]">{detail.holdingValue}</p>
              </div>
            </div>
          </div>

          {/* Market Stats */}
          <div className="mx-5 mb-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#958ea0]" />
                <h2 className="text-[15px] font-semibold text-[#e7e0ed]">市场指标</h2>
              </div>
              <span className="text-[11px] text-[#958ea0]">数据由 CoinGecko 提供</span>
            </div>
            <div className="rounded-[16px] bg-[#211e27] border border-[#2c2832] overflow-hidden">
              {[
                { label: "名称", value: name },
                { label: "符号", value: symbol },
                { label: "市值", value: detail.marketCap },
                { label: "总供应量", value: detail.totalSupply },
                { label: "流通量", value: detail.circulation },
              ].map((row, i, arr) => (
                <div
                  key={row.label}
                  className={`flex items-center justify-between px-4 py-3 ${i < arr.length - 1 ? "border-b border-[#2c2832]" : ""}`}
                >
                  <span className="text-[13px] text-[#958ea0]">{row.label}</span>
                  <span className="text-[13px] font-medium text-[#e7e0ed]">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="mx-5 mb-5">
            <div className="flex items-center gap-1.5 mb-3">
              <HelpCircle className="w-4 h-4 text-[#958ea0]" />
              <h2 className="text-[15px] font-semibold text-[#e7e0ed]">项目介绍</h2>
            </div>
            <p className="text-[13px] text-[#cbc3d7] leading-relaxed">{detail.description}</p>
          </div>
        </div>

        {/* Buy / Sell sticky footer */}
        <div className="shrink-0 px-5 pb-8 pt-4 bg-[#1a1720] border-t border-[#2c2832] flex gap-4">
          <button
            className="flex-1 h-14 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[16px] font-semibold active:scale-[0.98] transition-all"
            style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
          >
            买入
          </button>
          <button className="flex-1 h-14 rounded-[12px] border-2 border-[#a078ff] text-[#a078ff] text-[16px] font-semibold active:scale-[0.98] transition-all">
            卖出
          </button>
        </div>
      </div>
    </>
  )
}

function BottomTabBar() {
  const { onboardingMethod } = useWallet()
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#15121b] border-t border-[#2c2832] px-2 pb-6 pt-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {[
          { icon: Wallet,         label: "钱包", href: `/home?from=${onboardingMethod ?? 'import'}`, active: true  },
          { icon: BarChart3,      label: "行情", href: "/markets",  active: false },
          { icon: ArrowLeftRight, label: "兑换", href: "/swap",     active: false },
          { icon: Gift,           label: "空投", href: "/airdrop",  active: false },
          { icon: Settings,       label: "设置", href: "/settings", active: false },
        ].map((item) => (
          <Link key={item.label} href={item.href}
            className={`flex flex-col items-center gap-1 px-4 py-1 ${item.active ? "text-[#a078ff]" : "text-[#958ea0]"}`}
          >
            <item.icon className="w-6 h-6" strokeWidth={1.5} />
            <span className="text-[11px]">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

function EmptyWalletHome({ 
  entryType, 
  onReceiveClick, 
  onBuyClick,
  onExchangeWithdrawClick
}: { 
  entryType: "new" | "exchange"
  onReceiveClick: () => void
  onBuyClick: () => void
  onExchangeWithdrawClick: () => void
}) {
  const router = useRouter()
  const isFromExchange = entryType === "exchange"
  return (
    <>
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <p className="text-[14px] text-[#958ea0] mb-2 text-center">当前总资产</p>
        <p className="text-[36px] font-bold text-[#e7e0ed] text-center tracking-tight">$0.00</p>
      </div>
      {/* Airdrop banner with click handler */}
      <div 
        onClick={() => router.push("/airdrop")}
        className="mx-5 mb-4 p-5 rounded-[16px] bg-gradient-to-br from-[#a078ff] to-[#7c5ce0] relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform"
      >
        <div className="absolute top-2 right-2 text-white/20 text-4xl">✦</div>
        <div className="absolute bottom-4 right-8 text-white/10 text-2xl">+</div>
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-[12px] bg-white/20 flex items-center justify-center shrink-0">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-white mb-1">新用户专属空投计划</h3>
            <p className="text-[13px] text-white/80 leading-5">参与活动，获得奖励</p>
            <p className="text-[13px] text-white/80 leading-5">完成指定任务或邀请朋友，赚取空投代币</p>
          </div>
        </div>
        <button className="w-full py-3 rounded-[12px] bg-white text-[#7c5ce0] text-[15px] font-semibold">
          立即参加
        </button>
      </div>
      <div className="mx-5 mb-4 p-5 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
        <h3 className="text-[16px] font-semibold text-[#e7e0ed] mb-2">
          {isFromExchange ? "从交易所转账" : "接收钱包转帐"}
        </h3>
        <p className="text-[14px] text-[#958ea0] leading-6 mb-4">
          {isFromExchange
            ? "去 Binance/OKX 等交易所转账到当前钱包。完成后，你的资产就会出现在这里。"
            : "通过应用分享链接或二维码，朋友可直接转账给你"}
        </p>
        <button 
          onClick={isFromExchange ? onExchangeWithdrawClick : onReceiveClick}
          className="inline-flex items-center gap-1 px-5 py-3 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[14px] font-semibold"
        >
          {isFromExchange ? "开始转帐" : "接收转帐"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="mx-5 space-y-3 mb-24">
        <button 
          onClick={onBuyClick}
          className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
        >
          <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-[#a078ff]" />
          </div>
          <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">现金买币</span>
          <ChevronRight className="w-5 h-5 text-[#958ea0]" />
        </button>
        <button 
          onClick={onReceiveClick}
          className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
        >
          <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
            {isFromExchange
              ? <QrCode className="w-5 h-5 text-[#a078ff]" />
              : <Building2 className="w-5 h-5 text-[#a078ff]" />}
          </div>
          <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">
            {isFromExchange ? "接收钱包转帐" : "从交易所转账"}
          </span>
          <ChevronRight className="w-5 h-5 text-[#958ea0]" />
        </button>
      </div>
    </>
  )
}

function ImportedWalletHome({ onTokenClick, onSendClick, onReceiveClick, onBuyClick, onExchangeWithdrawClick, balance = "$4,852.35", hasAssets = true, entryType = "import" }: { onTokenClick: (t: typeof tokens[0]) => void; onSendClick: () => void; onReceiveClick: () => void; onBuyClick: () => void; onExchangeWithdrawClick?: () => void; balance?: string; hasAssets?: boolean; entryType?: WalletEntryType }) {
  const router = useRouter()
  const [showBalance, setShowBalance] = useState(true)
  const [showHidden, setShowHidden] = useState(false)

  return (
    <>
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <p className="text-[14px] text-[#958ea0]">预估总资产</p>
          <button onClick={() => setShowBalance(!showBalance)}>
            {showBalance ? <Eye className="w-4 h-4 text-[#958ea0]" /> : <EyeOff className="w-4 h-4 text-[#958ea0]" />}
          </button>
        </div>
        <p className="text-[36px] font-bold text-[#e7e0ed] text-center tracking-tight mb-1">
          {showBalance ? balance : "••••••"}
        </p>
        {hasAssets && (
          <p className="text-[14px] text-center">
            <span className="text-[#958ea0]">今日盈亏 </span>
            <span className="text-[#e5484d]">-$20 (-2.78%)</span>
          </p>
        )}
      </div>

      {!hasAssets && (
        <>
          {/* Main guidance card */}
          <div className="mx-5 mb-4 p-5 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
            <h3 className="text-[16px] font-semibold text-[#e7e0ed] mb-2">
              {entryType === "exchange" ? "从交易所转账" : "接收钱包转帐"}
            </h3>
            <p className="text-[14px] text-[#958ea0] leading-6 mb-4">
              {entryType === "exchange"
                ? "去 Binance/OKX 等交易所转账到当前钱包。完成后，你的资产就会出现在这里。"
                : "通过应用分享链接或二维码，朋友可直接转账给你"}
            </p>
            <button
              onClick={entryType === "exchange" ? onExchangeWithdrawClick : onReceiveClick}
              className="inline-flex items-center gap-1 px-5 py-3 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[14px] font-semibold"
            >
              {entryType === "exchange" ? "开始转帐" : "接收转帐"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {/* Secondary entries */}
          <div className="mx-5 space-y-3 mb-4">
            <button
              onClick={onBuyClick}
              className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
            >
              <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-[#a078ff]" />
              </div>
              <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">现金买币</span>
              <ChevronRight className="w-5 h-5 text-[#958ea0]" />
            </button>
            {entryType === "exchange" && (
              <button
                onClick={onReceiveClick}
                className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
              >
                <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-[#a078ff]" />
                </div>
                <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">收款码收款</span>
                <ChevronRight className="w-5 h-5 text-[#958ea0]" />
              </button>
            )}
          </div>
        </>
      )}

      {hasAssets && <div className="mx-5 mb-4 flex gap-3">
        {[
          { icon: Send, label: "发送", onClick: onSendClick },
          { icon: QrCode, label: "收款", onClick: onReceiveClick },
          { icon: DollarSign, label: "现金购买", onClick: onBuyClick },
          { icon: ArrowLeftRight, label: "兑换", onClick: () => router.push("/swap") },
        ].map((action) => (
          <button
            key={action.label}
            onClick={action.onClick}
            className="flex-1 flex flex-col items-center gap-2 py-4 rounded-[16px] bg-[#211e27] border border-[#2c2832] active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 rounded-[12px] bg-[#2c2832] flex items-center justify-center">
              <action.icon className="w-5 h-5 text-[#a078ff]" />
            </div>
            <span className="text-[12px] text-[#cbc3d7]">{action.label}</span>
          </button>
        ))}
      </div>}

      {hasAssets && <div className="mx-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-[16px] font-semibold text-[#e7e0ed]">我的代币</h3>
          <HelpCircle className="w-4 h-4 text-[#958ea0]" />
        </div>
        <div className="space-y-1">
          {tokens.map((token) => (
            <button
              key={token.symbol}
              onClick={() => onTokenClick(token)}
              className="w-full flex items-center gap-3 p-3 rounded-[12px] hover:bg-[#211e27] transition-colors"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0"
                style={{ backgroundColor: token.color }}
              >
                {token.symbol[0]}
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-1">
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{token.symbol}</span>
                  <span className="w-4 h-4 rounded-full bg-[#30a46c] flex items-center justify-center">
                    <span className="text-[10px] text-white">✓</span>
                  </span>
                </div>
                <span className="text-[13px] text-[#958ea0]">{token.name}</span>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-medium text-[#e7e0ed]">{token.amount}</p>
                <p className="text-[13px] text-[#958ea0]">{token.value}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-[#2c2832]">
          <button onClick={() => setShowHidden(!showHidden)} className="flex items-center justify-between w-full py-2 text-[14px] text-[#958ea0]">
            <span>已隐藏 2 个代币资产</span>
            {showHidden
              ? <ChevronLeft className="w-4 h-4 -rotate-90" />
              : <ChevronLeft className="w-4 h-4 rotate-90" />
            }
          </button>
        {showHidden && (
          <div>
            <div className="flex items-center gap-2 mt-3 p-3 rounded-[12px] bg-[#211e27]">
              <HelpCircle className="w-4 h-4 text-[#958ea0]" />
              <span className="text-[13px] text-[#958ea0]">了解为什么要隐藏一些代币</span>
            </div>
            <div className="mt-3 space-y-1">
              {hiddenTokens.map((token) => (
                <div key={token.symbol} className="flex items-center gap-3 p-3 rounded-[12px] opacity-60">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0"
                    style={{ backgroundColor: token.color }}
                  >
                    {token.symbol[0]}
                  </div>
                  <div className="flex-1">
                    <span className="text-[15px] font-medium text-[#e7e0ed]">{token.symbol}</span>
                    <p className="text-[13px] text-[#958ea0]">{token.name}</p>
                  </div>
                  <p className="text-[15px] font-medium text-[#e7e0ed]">{token.amount}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>}

      <div className="h-24" />
    </>
  )
}

export default function HomePage() {
  const [entryType, setEntryType] = useState<WalletEntryType>("import")
  const [activeToken, setActiveToken] = useState<typeof tokens[0] | null>(null)
  const [showSendFlow, setShowSendFlow] = useState(false)
  const [showReceive, setShowReceive] = useState(false)
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [showExchangeWithdraw, setShowExchangeWithdraw] = useState(false)
  const { setOnboardingMethod, setUserType, setIsBackedUp, hasBalance: contextHasBalance } = useWallet()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const type = params.get("from")
    if (type === "exchange") {
      setEntryType("exchange")
      setOnboardingMethod("exchange")
      setUserType("beginner") // Exchange users start as beginners
    } else if (type === "new") {
      setEntryType("new")
      setOnboardingMethod("new")
      setUserType("beginner") // New wallet users start as beginners
    } else {
      setEntryType("import")
      setOnboardingMethod("import")
      setUserType("normal") // Import users are normal level (can select account/network)
      setIsBackedUp(true) // Import users already have backup (they used mnemonic to import)
    }
  }, [setOnboardingMethod, setUserType, setIsBackedUp])

  const hasAssets = entryType === "import" || contextHasBalance

  return (
    <div className="min-h-screen bg-[#15121b] pb-20">
      <WalletHeader />

      <ImportedWalletHome
        onTokenClick={setActiveToken}
        onSendClick={() => setShowSendFlow(true)}
        onReceiveClick={() => setShowReceive(true)}
        onBuyClick={() => setShowBuyFlow(true)}
        onExchangeWithdrawClick={() => setShowExchangeWithdraw(true)}
        balance={entryType === "import" ? "$4,852.35" : "$0.00"}
        hasAssets={entryType === "import" || contextHasBalance}
        entryType={entryType}
      />

      <BottomTabBar />

      {activeToken && (
        <TokenBottomSheet
          symbol={activeToken.symbol}
          name={activeToken.name}
          color={activeToken.color}
          onClose={() => setActiveToken(null)}
        />
      )}

      <SendFlow open={showSendFlow} onClose={() => setShowSendFlow(false)} />
      <ReceiveSheet open={showReceive} onClose={() => setShowReceive(false)} />
      <BuyFlow open={showBuyFlow} onClose={() => setShowBuyFlow(false)} />
      <ExchangeWithdrawFlow open={showExchangeWithdraw} onClose={() => setShowExchangeWithdraw(false)} />
    </div>
  )
}
