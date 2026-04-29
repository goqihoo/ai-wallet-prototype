"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { 
  ChevronRight, 
  DollarSign, 
  Building2, 
  Send, 
  QrCode, 
  ArrowLeftRight,
  Eye,
  EyeOff,
  Copy,
  X,
  HelpCircle,
  Wallet,
  BarChart3,
  Gift,
  Settings,
  Scan
} from "lucide-react"

// Simulated wallet entry type - in real app this would come from state/context
type WalletEntryType = "new" | "exchange" | "import"

// Token data for imported wallet
const tokens = [
  { symbol: "ETH", name: "Ethereum", amount: "6.37", value: "$22,340.18", icon: "◇", verified: true },
  { symbol: "USDC", name: "USD Coin", amount: "542.00", value: "$542.00", icon: "◎", verified: true },
  { symbol: "DAI", name: "Dai", amount: "120.50", value: "$120.45", icon: "◈", verified: true },
  { symbol: "UNI", name: "Uniswap", amount: "0", value: "$0", icon: "🦄", verified: true },
]

const hiddenTokens = [
  { symbol: "O3", name: "Ethereum", amount: "6.37", value: "", icon: "◆" },
  { symbol: "ChatGPT", name: "USD Coin", amount: "542.00", value: "", icon: "◉" },
]

function BottomTabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#15121b] border-t border-[#2c2832] px-2 pb-6 pt-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {[
          { icon: Wallet,         label: "钱包", href: "#",         active: true  },
          { icon: BarChart3,      label: "行情", href: "/markets",  active: false },
          { icon: ArrowLeftRight, label: "兑换", href: "/swap",     active: false },
          { icon: Gift,           label: "空投", href: "#",         active: false },
          { icon: Settings,       label: "设置", href: "/settings", active: false },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex flex-col items-center gap-1 px-4 py-1 ${
              item.active ? "text-[#a078ff]" : "text-[#958ea0]"
            }`}
          >
            <item.icon className="w-6 h-6" strokeWidth={1.5} />
            <span className="text-[11px]">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

function AirdropBanner({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="mx-5 mb-4 p-4 rounded-[16px] bg-gradient-to-r from-[#a078ff] to-[#7c5ce0] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[8px] bg-white/20 flex items-center justify-center">
            <Gift className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-white">参加空投，赚取奖励</p>
            <p className="text-[12px] text-white/70">完成任务即有机会瓜分百万代币奖励</p>
          </div>
        </div>
        <button className="px-4 py-2 rounded-[8px] bg-white text-[#7c5ce0] text-[13px] font-medium">
          立即参加
        </button>
      </div>
    )
  }

  return (
    <div className="mx-5 mb-4 p-5 rounded-[16px] bg-gradient-to-br from-[#a078ff] to-[#7c5ce0] relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-2 right-2 text-white/20 text-4xl">✦</div>
      <div className="absolute bottom-4 right-8 text-white/10 text-2xl">+</div>
      
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-[12px] bg-white/20 flex items-center justify-center shrink-0">
          <span className="text-white text-lg">✧</span>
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
  )
}

function EmptyWalletHome({ entryType }: { entryType: "new" | "exchange" }) {
  const isFromExchange = entryType === "exchange"
  
  return (
    <>
      {/* Balance Card */}
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <p className="text-[14px] text-[#958ea0] mb-2 text-center">当前总资产</p>
        <p className="text-[36px] font-bold text-[#e7e0ed] text-center tracking-tight">$0.00</p>
      </div>

      {/* Airdrop Banner */}
      <AirdropBanner />

      {/* Primary Action Card */}
      <div className="mx-5 mb-4 p-5 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
        <h3 className="text-[16px] font-semibold text-[#e7e0ed] mb-2">
          {isFromExchange ? "从交易所转账" : "接收钱包转帐"}
        </h3>
        <p className="text-[14px] text-[#958ea0] leading-6 mb-4">
          {isFromExchange 
            ? "去 Binance/OKX 等交易所转账到当前钱包。完成后，你的资产就会出现在这里。"
            : "通过应用分享链接或二维码，朋友可直接转账给你"
          }
        </p>
        <button className="inline-flex items-center gap-1 px-5 py-3 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[14px] font-semibold">
          {isFromExchange ? "开始转帐" : "接收转帐"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Secondary Actions */}
      <div className="mx-5 space-y-3 mb-24">
        <button className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
          <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-[#a078ff]" />
          </div>
          <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">现金买币</span>
          <ChevronRight className="w-5 h-5 text-[#958ea0]" />
        </button>
        
        <button className="w-full flex items-center gap-4 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
          <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
            {isFromExchange 
              ? <QrCode className="w-5 h-5 text-[#a078ff]" />
              : <Building2 className="w-5 h-5 text-[#a078ff]" />
            }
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

function ImportedWalletHome() {
  const [showBalance, setShowBalance] = useState(true)
  const [showHidden, setShowHidden] = useState(true)

  return (
    <>
      {/* Balance Card */}
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <p className="text-[14px] text-[#958ea0]">预估总资产</p>
          <button onClick={() => setShowBalance(!showBalance)}>
            {showBalance 
              ? <Eye className="w-4 h-4 text-[#958ea0]" />
              : <EyeOff className="w-4 h-4 text-[#958ea0]" />
            }
          </button>
        </div>
        <p className="text-[36px] font-bold text-[#e7e0ed] text-center tracking-tight mb-1">
          {showBalance ? "$4,852.35" : "••••••"}
        </p>
        <p className="text-[14px] text-center">
          <span className="text-[#958ea0]">今日盈亏 </span>
          <span className="text-[#e5484d]">-$20 (-2.78%)</span>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mx-5 mb-4 flex gap-3">
        {[
          { icon: Send, label: "发送" },
          { icon: QrCode, label: "收款" },
          { icon: DollarSign, label: "现金购买" },
          { icon: ArrowLeftRight, label: "兑换" },
        ].map((action) => (
          <button
            key={action.label}
            className="flex-1 flex flex-col items-center gap-2 py-4 rounded-[16px] bg-[#211e27] border border-[#2c2832]"
          >
            <div className="w-12 h-12 rounded-[12px] bg-[#2c2832] flex items-center justify-center">
              <action.icon className="w-5 h-5 text-[#a078ff]" />
            </div>
            <span className="text-[12px] text-[#cbc3d7]">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Compact Airdrop Banner */}
      <AirdropBanner compact />

      {/* Token List */}
      <div className="mx-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-[16px] font-semibold text-[#e7e0ed]">我的代币</h3>
          <HelpCircle className="w-4 h-4 text-[#958ea0]" />
        </div>

        <div className="space-y-1">
          {tokens.map((token) => (
            <Link
              key={token.symbol}
              href={`/token/${token.symbol}`}
              className="flex items-center gap-3 p-3 rounded-[12px] hover:bg-[#211e27] transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center text-lg">
                {token.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{token.symbol}</span>
                  {token.verified && (
                    <span className="w-4 h-4 rounded-full bg-[#30a46c] flex items-center justify-center">
                      <span className="text-[10px] text-white">✓</span>
                    </span>
                  )}
                </div>
                <span className="text-[13px] text-[#958ea0]">{token.name}</span>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-medium text-[#e7e0ed]">{token.amount}</p>
                <p className="text-[13px] text-[#958ea0]">{token.value}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Hidden Tokens Notice */}
        {showHidden && (
          <div className="mt-4 pt-4 border-t border-[#2c2832]">
            <button 
              onClick={() => setShowHidden(false)}
              className="flex items-center justify-center gap-2 w-full py-2 text-[14px] text-[#958ea0]"
            >
              已隐藏 2 个代币资产
              <X className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-2 mt-3 p-3 rounded-[12px] bg-[#211e27]">
              <HelpCircle className="w-4 h-4 text-[#958ea0]" />
              <span className="text-[13px] text-[#958ea0]">了解为什么要隐藏一些代币</span>
            </div>

            <div className="mt-3 space-y-1">
              {hiddenTokens.map((token) => (
                <div
                  key={token.symbol}
                  className="flex items-center gap-3 p-3 rounded-[12px] opacity-60"
                >
                  <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center text-lg">
                    {token.icon}
                  </div>
                  <div className="flex-1">
                    <span className="text-[15px] font-medium text-[#e7e0ed]">{token.symbol}</span>
                    <p className="text-[13px] text-[#958ea0]">{token.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[15px] font-medium text-[#e7e0ed]">{token.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom spacing for tab bar */}
      <div className="h-24" />
    </>
  )
}

export default function HomePage() {
  // In real app, this would come from router state or context
  const [entryType, setEntryType] = useState<WalletEntryType>("import")
  
  // Check URL params for entry type (for demo purposes)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const type = params.get("from")
    if (type === "exchange") setEntryType("exchange")
    else if (type === "new") setEntryType("new")
    else setEntryType("import")
  }, [])

  const showAddress = entryType === "import"
  const hasBalance = entryType === "import"

  return (
    <div className="min-h-screen bg-[#15121b] pb-20">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-14 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-[#2c2832] border border-[#494454] flex items-center justify-center">
            <Wallet className="w-5 h-5 text-[#a078ff]" />
          </div>
          <div>
            <p className="text-[16px] font-semibold text-[#e7e0ed]">帐户1</p>
            {showAddress && (
              <div className="flex items-center gap-1">
                <span className="text-[13px] text-[#958ea0]">0xA76c...B897</span>
                <button className="p-0.5">
                  <Copy className="w-3.5 h-3.5 text-[#958ea0]" />
                </button>
              </div>
            )}
          </div>
        </div>
        <button className="w-10 h-10 rounded-full bg-[#2c2832] border border-[#494454] flex items-center justify-center">
          <Scan className="w-5 h-5 text-[#a078ff]" />
        </button>
      </header>

      {/* Content based on entry type */}
      {hasBalance ? (
        <ImportedWalletHome />
      ) : (
        <EmptyWalletHome entryType={entryType as "new" | "exchange"} />
      )}

      {/* Bottom Tab Bar */}
      <BottomTabBar />
    </div>
  )
}
