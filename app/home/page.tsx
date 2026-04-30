"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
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
  Gift,
  Settings,
  ChevronLeft,
  ShieldCheck,
  ClockIcon,
} from "lucide-react"
import { SendFlow } from "@/components/send-flow"
import { ReceiveSheet } from "@/components/receive-sheet"
import { BuyFlow } from "@/components/buy-flow"
import { ExchangeWithdrawFlow } from "@/components/exchange-withdraw-flow"
import { TransactionHistorySheet } from "@/components/transaction-history-sheet"
import { BackupReminderSheet } from "@/components/backup-reminder-sheet"
import { BackupFlow } from "@/components/backup-flow"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { isWhitelisted } from "@/lib/whitelist-tokens"
import Image from "next/image"

type WalletEntryType = "new" | "exchange" | "import"

// Whitelisted tokens shown in the main asset list
const tokens = [
  { symbol: "USDC",    name: "USD Coin",             amount: "542.00", value: "$542.00",    logo: "/tokens/usdc.png" },
  { symbol: "WETH",    name: "Wrapped Ether",         amount: "2.14",   value: "$4,461.41",  logo: "/tokens/weth.png" },
  { symbol: "cbBTC",   name: "Coinbase Wrapped BTC",  amount: "0.024",  value: "$1,707.07",  logo: "/tokens/cbbtc.png" },
  { symbol: "AERO",    name: "Aerodrome Finance",     amount: "98.00",  value: "$85.46",     logo: "/tokens/aero.png" },
  { symbol: "VIRTUAL", name: "Virtuals Protocol",     amount: "31.00",  value: "$56.73",     logo: "/tokens/virtual.png" },
]

// Non-whitelisted tokens shown in the hidden section
const hiddenTokens = [
  { symbol: "O3",      name: "O3 Swap",      amount: "120.00", logo: null },
  { symbol: "XSGD",   name: "XSGD Token",   amount: "45.00",  logo: null },
  { symbol: "PEPE2",  name: "Pepe 2.0",     amount: "88000",  logo: null },
]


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
  const { t } = useTranslation()
  const isFromExchange = entryType === "exchange"
  return (
    <>
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <p className="text-[14px] text-[#958ea0] mb-2 text-center">{t("home.totalAssets")}</p>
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
            <h3 className="text-[16px] font-semibold text-white mb-1">{t("home.airdropTitle")}</h3>
            <p className="text-[13px] text-white/80 leading-5">{t("home.airdropDesc")}</p>
            <p className="text-[13px] text-white/80 leading-5">{t("home.airdropSubDesc")}</p>
          </div>
        </div>
        <button className="w-full py-3 rounded-[12px] bg-white text-[#7c5ce0] text-[15px] font-semibold">
          {t("home.joinNow")}
        </button>
      </div>
      <div className="mx-5 mb-4 p-5 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
        <h3 className="text-[16px] font-semibold text-[#e7e0ed] mb-2">
          {isFromExchange ? t("home.exchangeTransferTitle") : t("home.walletTransferTitle")}
        </h3>
        <p className="text-[14px] text-[#958ea0] leading-6 mb-4">
          {isFromExchange
            ? t("home.exchangeTransferDesc")
            : t("home.walletTransferDesc")}
        </p>
        <button 
          onClick={isFromExchange ? onExchangeWithdrawClick : onReceiveClick}
          className="inline-flex items-center gap-1 px-5 py-3 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[14px] font-semibold"
        >
          {isFromExchange ? t("home.startTransfer") : t("home.receiveTransfer")}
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
          <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">{t("home.cashBuy")}</span>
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
            {isFromExchange ? t("home.receiveQR") : t("home.exchangeTransferTitle")}
          </span>
          <ChevronRight className="w-5 h-5 text-[#958ea0]" />
        </button>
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
            <p className="text-[13px] text-white/80 leading-5">完成指定任务或邀请朋友�����赚取空投代币</p>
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
            ? "去 Binance/OKX 等交易所转账���当前钱包。完成后，你的资产就会出现在这里。"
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

function ImportedWalletHome({ onSendClick, onReceiveClick, onBuyClick, onExchangeWithdrawClick, onHistoryClick, balance = "$4,852.35", hasAssets = true, entryType = "import" }: { onSendClick: () => void; onReceiveClick: () => void; onBuyClick: () => void; onExchangeWithdrawClick?: () => void; onHistoryClick: () => void; balance?: string; hasAssets?: boolean; entryType?: WalletEntryType }) {
  const { t } = useTranslation()
  const [showBalance, setShowBalance] = useState(true)
  const [showHidden, setShowHidden] = useState(false)

  return (
    <>
      <div className="mx-5 mb-4 p-5 rounded-[20px] bg-[#211e27] border border-[#2c2832]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <p className="text-[14px] text-[#958ea0]">{t("home.totalAssets")}</p>
          <button onClick={() => setShowBalance(!showBalance)}>
            {showBalance ? <Eye className="w-4 h-4 text-[#958ea0]" /> : <EyeOff className="w-4 h-4 text-[#958ea0]" />}
          </button>
        </div>
        <p className="text-[36px] font-bold text-[#e7e0ed] text-center tracking-tight mb-1">
          {showBalance ? balance : "••••••"}
        </p>
        {hasAssets && (
          <p className="text-[14px] text-center">
            <span className="text-[#e5484d]">-$20 (-2.78%)</span>
          </p>
        )}
      </div>

      {!hasAssets && (
        <>
          {/* Main guidance card */}
          <div className="mx-5 mb-4 p-5 rounded-[16px] bg-[#211e27] border border-[#2c2832]">
            <h3 className="text-[16px] font-semibold text-[#e7e0ed] mb-2">
              {entryType === "exchange" ? t("home.exchangeTransferTitle") : t("home.walletTransferTitle")}
            </h3>
            <p className="text-[14px] text-[#958ea0] leading-6 mb-4">
              {entryType === "exchange"
                ? t("home.exchangeTransferDesc")
                : t("home.walletTransferDesc")}
            </p>
            <button
              onClick={entryType === "exchange" ? onExchangeWithdrawClick : onReceiveClick}
              className="inline-flex items-center gap-1 px-5 py-3 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[14px] font-semibold"
            >
              {entryType === "exchange" ? t("home.startTransfer") : t("home.receiveTransfer")}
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
              <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">{t("home.cashBuy")}</span>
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
                <span className="flex-1 text-left text-[15px] text-[#e7e0ed]">{t("home.receiveQR")}</span>
                <ChevronRight className="w-5 h-5 text-[#958ea0]" />
              </button>
            )}
          </div>
        </>
      )}

      {hasAssets && <div className="mx-5 mb-6 flex gap-4">
        {[
          { icon: Send, labelKey: "home.send", onClick: onSendClick, href: null },
          { icon: QrCode, labelKey: "home.receive", onClick: onReceiveClick, href: null },
          { icon: DollarSign, labelKey: "home.buy", onClick: onBuyClick, href: null },
          { icon: ClockIcon, labelKey: "home.history", onClick: onHistoryClick, href: null },
        ].map((action) => (
          action.href ? (
            <Link
              key={action.labelKey}
              href={action.href}
              className="flex-1 flex flex-col items-center gap-3 py-4 active:scale-95 transition-transform"
            >
              <div className="w-16 h-16 rounded-[20px] bg-[#211e27] border border-[#2c2832] flex items-center justify-center">
                <action.icon className="w-7 h-7 text-[#a078ff]" />
              </div>
              <span className="text-[14px] font-medium text-[#cbc3d7]">{t(action.labelKey)}</span>
            </Link>
          ) : (
            <button
              key={action.labelKey}
              onClick={action.onClick}
              className="flex-1 flex flex-col items-center gap-3 py-4 active:scale-95 transition-transform"
            >
              <div className="w-16 h-16 rounded-[20px] bg-[#211e27] border border-[#2c2832] flex items-center justify-center">
                <action.icon className="w-7 h-7 text-[#a078ff]" />
              </div>
              <span className="text-[14px] font-medium text-[#cbc3d7]">{t(action.labelKey)}</span>
            </button>
          )
        ))}
      </div>}

      {hasAssets && <div className="mx-5 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-[16px] font-semibold text-[#e7e0ed]">{t("home.myAssets")}</h3>
          <HelpCircle className="w-4 h-4 text-[#958ea0]" />
        </div>
        <div className="space-y-2">
          {tokens.map((token) => (
            <Link
              key={token.symbol}
              href={`/token/${token.symbol}`}
              prefetch={true}
              className="w-full flex items-center gap-3 p-4 rounded-[16px] bg-[#211e27] border border-[#2c2832] hover:border-[#494454] transition-colors"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#2c2832] shrink-0">
                <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{token.symbol}</span>
                  {isWhitelisted(token.symbol) && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#a078ff]" strokeWidth={2} />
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

        <div className="mt-4 pt-4 border-t border-[#2c2832]">
          <button onClick={() => setShowHidden(!showHidden)} className="flex items-center justify-between w-full py-2 text-[14px] text-[#958ea0]">
            <span>{t("home.hiddenTokens")}</span>
            {showHidden
              ? <ChevronLeft className="w-4 h-4 -rotate-90" />
              : <ChevronLeft className="w-4 h-4 rotate-90" />
            }
          </button>
        {showHidden && (
          <div>
            <div className="flex items-center gap-2 mt-3 p-3 rounded-[12px] bg-[#211e27]">
              <HelpCircle className="w-4 h-4 text-[#958ea0]" />
              <span className="text-[13px] text-[#958ea0]">{t("home.learnWhy")}</span>
            </div>
            <div className="mt-3 space-y-1">
              {hiddenTokens.map((token) => (
                <div key={token.symbol} className="flex items-center gap-3 p-3 rounded-[12px] opacity-60">
                  <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center text-white text-[13px] font-bold shrink-0">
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
  const [showSendFlow, setShowSendFlow] = useState(false)
  const [showReceive, setShowReceive] = useState(false)
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [showExchangeWithdraw, setShowExchangeWithdraw] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showBackupReminder, setShowBackupReminder] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const { setOnboardingMethod, setIsBackedUp, setUserType, onboardingMethod, hasBalance: contextHasBalance, isBackedUp } = useWallet()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const type = params.get("from")
    if (type === "exchange") {
      setEntryType("exchange")
      setOnboardingMethod("exchange")
      // Only set initial userType if coming from a different source (first visit)
      if (onboardingMethod !== "exchange") setUserType("beginner")
    } else if (type === "new") {
      setEntryType("new")
      setOnboardingMethod("new")
      if (onboardingMethod !== "new") setUserType("beginner")
    } else {
      setEntryType("import")
      setOnboardingMethod("import")
      setIsBackedUp(true)
      // Import users can switch accounts and networks by default
      if (onboardingMethod !== "import") setUserType("normal")
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const hasAssets = entryType === "import" || contextHasBalance

  return (
    <div className="h-full overflow-y-auto bg-[#15121b] pb-20">
      <WalletHeader />

      <ImportedWalletHome
        onSendClick={() => setShowSendFlow(true)}
        onReceiveClick={() => setShowReceive(true)}
        onBuyClick={() => setShowBuyFlow(true)}
        onHistoryClick={() => setShowHistory(true)}
        onExchangeWithdrawClick={() => {
          // Show backup reminder if not backed up and coming from exchange
          if (entryType === "exchange" && !isBackedUp) {
            setShowBackupReminder(true)
          } else {
            setShowExchangeWithdraw(true)
          }
        }}
        balance={entryType === "import" ? "$4,852.35" : "$0.00"}
        hasAssets={entryType === "import" || contextHasBalance}
        entryType={entryType}
      />

      <BottomNav active="wallet" />

      <TransactionHistorySheet open={showHistory} onClose={() => setShowHistory(false)} symbol="ALL" />
      <SendFlow open={showSendFlow} onClose={() => setShowSendFlow(false)} />
      <ReceiveSheet open={showReceive} onClose={() => setShowReceive(false)} />
      <BuyFlow open={showBuyFlow} onClose={() => setShowBuyFlow(false)} />
      <ExchangeWithdrawFlow open={showExchangeWithdraw} onClose={() => setShowExchangeWithdraw(false)} />
      <BackupReminderSheet 
        open={showBackupReminder} 
        onClose={() => setShowBackupReminder(false)}
        onBackupClick={() => {
          setShowBackupReminder(false)
          setShowBackupFlow(true)
        }}
      />
      <BackupFlow 
        open={showBackupFlow} 
        onClose={() => setShowBackupFlow(false)}
        showWarning={true}
      />
    </div>
  )
}
