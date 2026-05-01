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
  ArrowUpRight,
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
import { useCurrency } from "@/lib/currency-context"
import { useAppTheme } from "@/lib/theme-context"
import { isWhitelisted, isStablecoin } from "@/lib/whitelist-tokens"
import Image from "next/image"

type WalletEntryType = "new" | "exchange" | "import"

// Whitelisted tokens shown in the main asset list - values in USD
const tokens = [
  { symbol: "USDC",    name: "USD Coin",             amount: "542.00",  valueUSD: 542.00,    profit: 0,      logo: "/tokens/usdc.png" },
  { symbol: "USDT",    name: "Tether USD",           amount: "1200.00", valueUSD: 1200.00,   profit: 0,      logo: "/tokens/usdt.png" },
  { symbol: "WETH",    name: "Wrapped Ether",         amount: "2.14",   valueUSD: 4461.41,   profit: -1.44,  logo: "/tokens/weth.png" },
  { symbol: "cbBTC",   name: "Coinbase Wrapped BTC",  amount: "0.024",  valueUSD: 1707.07,   profit: 45.23,  logo: "/tokens/cbbtc.png" },
  { symbol: "AERO",    name: "Aerodrome Finance",     amount: "98.00",  valueUSD: 85.46,     profit: -2.15,  logo: "/tokens/aero.png" },
  { symbol: "VIRTUAL", name: "Virtuals Protocol",     amount: "31.00",  valueUSD: 56.73,     profit: 8.90,   logo: "/tokens/virtual.png" },
]

// Split tokens using whitelist stablecoin flag
const stablecoins = tokens.filter(t => isStablecoin(t.symbol))
const cryptoAssets = tokens.filter(t => !isStablecoin(t.symbol))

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
  const { formatCurrency } = useCurrency()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const isFromExchange = entryType === "exchange"

  return (
    <>
      {/* Balance card */}
      <div className={`mx-5 mb-4 p-6 rounded-2xl ${isLightMode ? "bg-surface-container border border-outline-variant/50 shadow-elevation-1" : "card-premium"}`}>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider font-medium mb-3 text-center">{t("home.totalAssets")}</p>
        <div className="mb-3">
          <p className="text-5xl font-bold text-foreground text-center tracking-tighter">{formatCurrency(0)}</p>
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ backgroundColor: 'var(--color-positive-bg)' }}>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.5} style={{ color: 'var(--color-positive)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--color-positive)' }}>+8.24%</span>
          </div>
        </div>
      </div>

      {/* Airdrop banner */}
      <div 
        className="mx-5 mb-4 p-5 rounded-2xl relative overflow-hidden cursor-pointer active:scale-[0.98] transition-all"
        style={{ background: 'linear-gradient(135deg, var(--primary-container) 0%, var(--inverse-primary) 100%)' }}
      >
        <div className="absolute top-2 right-2 text-white/15 text-4xl">&#10022;</div>
        <div className="absolute bottom-4 right-8 text-white/10 text-2xl">+</div>
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-sm">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white mb-1">{t("home.airdropTitle")}</h3>
            <p className="text-xs text-white/85 leading-5">{t("home.airdropDesc")}</p>
            <p className="text-xs text-white/85 leading-5">{t("home.airdropSubDesc")}</p>
          </div>
        </div>
        <button className="w-full py-3 rounded-xl bg-white text-primary-container text-sm font-semibold hover:bg-white/90 active:scale-[0.98] transition-all">
          {t("home.joinNow")}
        </button>
      </div>

      {/* Main CTA card */}
      <div className={`mx-5 mb-4 p-5 rounded-2xl ${isLightMode ? "bg-surface-container border border-outline-variant/50 shadow-elevation-1" : "phantom-card"}`}>
        <h3 className="text-base font-semibold text-foreground mb-2">
          {isFromExchange ? t("home.exchangeTransferTitle") : t("home.walletTransferTitle")}
        </h3>
        <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
          {isFromExchange
            ? t("home.exchangeTransferDesc")
            : t("home.walletTransferDesc")}
        </p>
        <button 
          onClick={isFromExchange ? onExchangeWithdrawClick : onReceiveClick}
          className="inline-flex items-center gap-1 px-5 py-3 rounded-xl bg-primary-container glow-primary text-primary-foreground text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all btn-elevated"
        >
          {isFromExchange ? t("home.startTransfer") : t("home.receiveTransfer")}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Secondary action rows */}
      <div className="mx-5 space-y-2 mb-24">
        <button 
          onClick={onBuyClick}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${isLightMode ? "bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high" : "phantom-row"}`}
        >
          <div className="icon-container bg-surface-container-highest">
            <DollarSign className="w-5 h-5 text-primary-container" />
          </div>
          <span className="flex-1 text-left text-sm font-medium text-foreground">{t("home.cashBuy")}</span>
          <ChevronRight className="w-5 h-5 text-on-surface-variant" />
        </button>
        <button 
          onClick={onReceiveClick}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${isLightMode ? "bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high" : "phantom-row"}`}
        >
          <div className="icon-container bg-surface-container-highest">
            {isFromExchange
              ? <QrCode className="w-5 h-5 text-primary-container" />
              : <Building2 className="w-5 h-5 text-primary-container" />}
          </div>
          <span className="flex-1 text-left text-sm font-medium text-foreground">
            {isFromExchange ? t("home.receiveQR") : t("home.exchangeTransferTitle")}
          </span>
          <ChevronRight className="w-5 h-5 text-on-surface-variant" />
        </button>
      </div>
    </>
  )
}

function ImportedWalletHome({ onSendClick, onReceiveClick, onBuyClick, onExchangeWithdrawClick, onHistoryClick, balance = 4852.35, hasAssets = true, entryType = "import" }: { onSendClick: () => void; onReceiveClick: () => void; onBuyClick: () => void; onExchangeWithdrawClick?: () => void; onHistoryClick: () => void; balance?: number; hasAssets?: boolean; entryType?: WalletEntryType }) {
  const { currentDef } = useAppTheme()
  const { formatCurrency } = useCurrency()
  const isLightMode = currentDef?.mode === 'light'
  const { t } = useTranslation()
  const [showBalance, setShowBalance] = useState(true)
  const [showHidden, setShowHidden] = useState(false)
  const [helpDialog, setHelpDialog] = useState<"stable" | "investment" | null>(null)

  return (
    <>
      <div className={`mx-5 mb-4 p-6 rounded-2xl ${isLightMode ? "bg-surface-container border border-outline-variant/50 shadow-elevation-1" : "card-premium"}`}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <p className="text-sm text-on-surface-variant">{t("home.totalAssets")}</p>
          <button onClick={() => setShowBalance(!showBalance)} className="hover:opacity-80 transition-opacity">
            {showBalance ? <Eye className="w-4 h-4 text-on-surface-variant" /> : <EyeOff className="w-4 h-4 text-on-surface-variant" />}
          </button>
        </div>
        <p className="text-4xl font-bold text-foreground text-center tracking-tight mb-1">
          {showBalance ? formatCurrency(balance) : "••••••"}
        </p>
        {hasAssets && (
          <p className="text-sm text-center" style={{ color: 'var(--color-positive)' }}>
            {formatCurrency(245)} (+5.05%)
          </p>
        )}
      </div>

      {!hasAssets && (
        <>
          {/* Main guidance card */}
          <div className={`mx-5 mb-4 p-5 rounded-2xl ${isLightMode ? "bg-surface-container border border-outline-variant/50 shadow-elevation-1" : "phantom-card"}`}>
            <h3 className="text-base font-semibold text-foreground mb-2">
              {entryType === "exchange" ? t("home.exchangeTransferTitle") : t("home.walletTransferTitle")}
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
              {entryType === "exchange"
                ? t("home.exchangeTransferDesc")
                : t("home.walletTransferDesc")}
            </p>
            <button
              onClick={entryType === "exchange" ? onExchangeWithdrawClick : onReceiveClick}
              className="inline-flex items-center gap-1 px-5 py-3 rounded-xl bg-primary-container glow-primary text-primary-foreground text-sm font-semibold hover:brightness-110 active:scale-[0.98] transition-all btn-elevated"
            >
              {entryType === "exchange" ? t("home.startTransfer") : t("home.receiveTransfer")}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {/* Secondary entries */}
          <div className="mx-5 space-y-2 mb-4">
            <button
              onClick={onBuyClick}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${isLightMode ? "bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high" : "phantom-row"}`}
            >
              <div className="icon-container bg-surface-container-highest">
                <DollarSign className="w-5 h-5 text-primary-container" />
              </div>
              <span className="flex-1 text-left text-sm font-medium text-foreground">{t("home.cashBuy")}</span>
              <ChevronRight className="w-5 h-5 text-on-surface-variant" />
            </button>
            {entryType === "exchange" && (
              <button
                onClick={onReceiveClick}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${isLightMode ? "bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high" : "phantom-row"}`}
              >
                <div className="icon-container bg-surface-container-highest">
                  <QrCode className="w-5 h-5 text-primary-container" />
                </div>
                <span className="flex-1 text-left text-sm font-medium text-foreground">{t("home.receiveQR")}</span>
                <ChevronRight className="w-5 h-5 text-on-surface-variant" />
              </button>
            )}
          </div>
        </>
      )}

      {hasAssets && <div className="mx-5 mb-6 flex gap-3">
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
              className={`flex-1 ${isLightMode ? "flex flex-col items-center gap-2.5 py-4 px-2 rounded-2xl bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high active:scale-95 transition-all" : "phantom-action-btn"}`}
            >
              <action.icon className="w-6 h-6 text-primary-container" />
              <span className="text-xs font-medium text-on-surface-variant">{t(action.labelKey)}</span>
            </Link>
          ) : (
            <button
              key={action.labelKey}
              onClick={action.onClick}
              className={`flex-1 ${isLightMode ? "flex flex-col items-center gap-2.5 py-4 px-2 rounded-2xl bg-surface-container border border-outline-variant/50 hover:bg-surface-container-high active:scale-95 transition-all" : "phantom-action-btn"}`}
            >
              <action.icon className="w-6 h-6 text-primary-container" />
              <span className="text-xs font-medium text-on-surface-variant">{t(action.labelKey)}</span>
            </button>
          )
        ))}
      </div>}

      {hasAssets && <div className="mx-5 mb-4">
        {/* Stable Assets Section */}
        {stablecoins.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-base font-semibold text-foreground leading-none">{t("home.stableAssets")}</h3>
              <button onClick={() => setHelpDialog("stable")} className="flex items-center">
                <HelpCircle className="w-4 h-4 text-on-surface-variant" />
              </button>
            </div>
            <div className={isLightMode ? "space-y-0 mb-5" : "space-y-2 mb-5"}>
              {stablecoins.map((token) => (
                <Link
                  key={token.symbol}
                  href={`/token/${token.symbol}`}
                  prefetch={true}
                  className={
                    isLightMode
                      ? "w-full flex items-center justify-between gap-4 px-4 py-4 border-b border-outline-variant/30 last:border-b-0 transition-colors hover:bg-surface-container/40"
                      : "phantom-row w-full flex items-center justify-between gap-4 px-4 py-4"
                  }
                >
                  {/* Left: Icon + Name + Amount */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Image src={token.logo} alt={token.name} width={44} height={44} className="w-11 h-11 rounded-full object-cover shrink-0" />
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-sm font-bold text-foreground truncate">{token.name}</span>
                        {isWhitelisted(token.symbol) && (
                          <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 flex-shrink-0" strokeWidth={1.5} />
                        )}
                      </div>
                      <span className="text-xs text-on-surface-variant">{token.amount} {token.symbol}</span>
                    </div>
                  </div>

                  {/* Right: Value only (no profit for stablecoins) */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-foreground">{formatCurrency(token.valueUSD)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Investment Assets Section */}
        {cryptoAssets.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-base font-semibold text-foreground leading-none">{t("home.investmentAssets")}</h3>
              <button onClick={() => setHelpDialog("investment")} className="flex items-center">
                <HelpCircle className="w-4 h-4 text-on-surface-variant" />
              </button>
            </div>
            <div className={isLightMode ? "space-y-0" : "space-y-2"}>
              {cryptoAssets.map((token) => (
                <Link
                  key={token.symbol}
                  href={`/token/${token.symbol}`}
                  prefetch={true}
                  className={
                    isLightMode
                      ? "w-full flex items-center justify-between gap-4 px-4 py-4 border-b border-outline-variant/30 last:border-b-0 transition-colors hover:bg-surface-container/40"
                      : "phantom-row w-full flex items-center justify-between gap-4 px-4 py-4"
                  }
                >
                  {/* Left: Icon + Name + Amount */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Image src={token.logo} alt={token.name} width={44} height={44} className="w-11 h-11 rounded-full object-cover shrink-0" />
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-sm font-bold text-foreground truncate">{token.name}</span>
                        {isWhitelisted(token.symbol) && (
                          <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 flex-shrink-0" strokeWidth={1.5} />
                        )}
                      </div>
                      <span className="text-xs text-on-surface-variant">{token.amount} {token.symbol}</span>
                    </div>
                  </div>

                  {/* Right: Value + Profit/Loss */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-foreground mb-1">{formatCurrency(token.valueUSD)}</p>
                    <p className="text-xs font-medium h-4">
                      {token.profit !== 0 && (
                        <span style={{ color: token.profit > 0 ? 'var(--color-positive)' : 'var(--color-negative)' }}>
                          {token.profit > 0 ? '+' : '-'}{formatCurrency(Math.abs(token.profit))}
                        </span>
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="mt-4 pt-4">
          <button onClick={() => setShowHidden(!showHidden)} className="flex items-center justify-center gap-1.5 w-full py-2 text-xs text-on-surface-variant/60 hover:text-on-surface-variant transition-colors">
            <span>{t("home.hiddenTokens")}</span>
            <ChevronLeft className={`w-3.5 h-3.5 transition-transform ${showHidden ? '-rotate-90' : 'rotate-90'}`} />
          </button>
        {showHidden && (
          <div>
            <div className="flex items-center gap-2 mt-3 p-3 rounded-lg bg-surface-container">
              <HelpCircle className="w-4 h-4 text-on-surface-variant" />
              <span className="text-xs text-on-surface-variant">{t("home.learnWhy")}</span>
            </div>
            <div className={`mt-3 ${isLightMode ? "space-y-0" : "space-y-2"}`}>
              {hiddenTokens.map((token) => (
                <div
                  key={token.symbol}
                  className={`flex items-center justify-between gap-4 px-4 py-4 opacity-50 hover:opacity-80 transition-opacity ${
                    isLightMode
                      ? "border-b border-outline-variant/30 last:border-b-0"
                      : "phantom-row"
                  }`}
                >
                  {/* Left: Icon + Name + Amount */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-surface-container-highest flex items-center justify-center text-sm font-bold text-on-surface-variant shrink-0">
                      {token.symbol[0]}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <span className="text-sm font-bold text-foreground block mb-1">{token.name}</span>
                      <span className="text-xs text-on-surface-variant">{token.amount} {token.symbol}</span>
                    </div>
                  </div>

                  {/* Right: placeholder height to align with asset list */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold mb-1 h-5" />
                    <p className="h-4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>}

      <div className="h-24" />

      {/* Asset type help dialog */}
      {helpDialog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setHelpDialog(null)}>
          <div className="absolute inset-0 bg-black/50" />
          <div
            className={`relative w-full max-w-lg rounded-t-3xl p-6 pb-10 ${isLightMode ? "bg-background" : "bg-surface-container-high"}`}
            onClick={e => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="flex justify-center mb-5">
              <div className="w-10 h-1 rounded-full bg-outline-variant" />
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-primary-container/15 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 text-primary-container" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {helpDialog === "stable" ? t("home.stableAssets") : t("home.investmentAssets")}
              </h3>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {helpDialog === "stable" ? t("home.stableAssetsHelp") : t("home.investmentAssetsHelp")}
            </p>
            <button
              onClick={() => setHelpDialog(null)}
              className="mt-5 w-full py-3 rounded-xl bg-surface-container-highest text-sm font-medium text-foreground"
            >
              {t("common.close") || "Close"}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default function HomePage() {
  const searchParams = useSearchParams()
  const fromParam = searchParams.get("from")
  const [entryType, setEntryType] = useState<WalletEntryType>("import")
  const [showSendFlow, setShowSendFlow] = useState(false)
  const [showReceive, setShowReceive] = useState(false)
  const [showBuyFlow, setShowBuyFlow] = useState(false)
  const [showExchangeWithdraw, setShowExchangeWithdraw] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [showBackupReminder, setShowBackupReminder] = useState(false)
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [pendingActionAfterBackup, setPendingActionAfterBackup] = useState<"buy" | "withdraw" | null>(null)
  const { setOnboardingMethod, setIsBackedUp, setUserType, onboardingMethod, hasBalance: contextHasBalance, isBackedUp } = useWallet()
  const { formatCurrency } = useCurrency()

  useEffect(() => {
    if (fromParam === "exchange") {
      setEntryType("exchange")
      setOnboardingMethod("exchange")
      if (onboardingMethod !== "exchange") setUserType("beginner")
    } else if (fromParam === "new") {
      setEntryType("new")
      setOnboardingMethod("new")
      if (onboardingMethod !== "new") setUserType("beginner")
    } else if (fromParam === "import") {
      setEntryType("import")
      setOnboardingMethod("import")
      setIsBackedUp(true)
      if (onboardingMethod !== "import") setUserType("normal")
    }
    // If no fromParam, keep the current entryType (e.g. navigating back from settings)
  }, [fromParam]) // eslint-disable-line react-hooks/exhaustive-deps

  const hasAssets = entryType === "import" || contextHasBalance

  // Calculate total balance from tokens
  const displayTokens = hasAssets ? tokens : []
  const totalBalanceUSD = displayTokens.reduce((sum, token) => sum + token.valueUSD, 0)

  return (
    <div className="h-full overflow-y-auto bg-background pb-20">
      <WalletHeader />

      <ImportedWalletHome
        onSendClick={() => setShowSendFlow(true)}
        onReceiveClick={() => setShowReceive(true)}
        onBuyClick={() => {
          // Show backup reminder if not backed up
          if (!isBackedUp) {
            setPendingActionAfterBackup("buy")
            setShowBackupReminder(true)
          } else {
            setShowBuyFlow(true)
          }
        }}
        onHistoryClick={() => setShowHistory(true)}
        balance={totalBalanceUSD}
        hasAssets={hasAssets}
        entryType={entryType}
        onExchangeWithdrawClick={() => {
          // Show backup reminder if not backed up and coming from exchange
          if (entryType === "exchange" && !isBackedUp) {
            setPendingActionAfterBackup("withdraw")
            setShowBackupReminder(true)
          } else {
            setShowExchangeWithdraw(true)
          }
        }}
      />

      <BottomNav active="wallet" />

      <TransactionHistorySheet isOpen={showHistory} onClose={() => setShowHistory(false)} tokenSymbol="ALL" />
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
        onClose={() => {
          setShowBackupFlow(false)
          // After backup completes, open the pending action flow
          if (pendingActionAfterBackup === "buy") {
            setShowBuyFlow(true)
          } else if (pendingActionAfterBackup === "withdraw") {
            setShowExchangeWithdraw(true)
          }
          setPendingActionAfterBackup(null)
        }}
        showWarning={true}
      />
    </div>
  )
}
