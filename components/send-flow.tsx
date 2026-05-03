"use client"

import { useState, useEffect, useMemo } from "react"
import { ChevronLeft, ChevronRight, Search, Clipboard, QrCode, Clock, Shield, ShieldCheck, ArrowUpDown, Check, Loader2, Wallet, AlertTriangle, XCircle, Copy, ChevronDown, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TradeAmountDisplay } from "@/components/trade-amount-display"
import { NumericKeypad } from "@/components/numeric-keypad"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { useWallet } from "@/lib/wallet-context"
import { TokenCard } from "@/components/token-card"
import { ContactItem } from "@/components/contact-item"
import { SearchInput } from "@/components/search-input"
import { loadContacts, formatAddress } from "@/lib/contacts"

interface SendFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

type RiskLevel = "safe" | "risky" | "dangerous"

export function SendFlow({ open, onClose, preselectedToken }: SendFlowProps) {
  const { t } = useTranslation()
  const { currency, convertFromUSD, formatCurrency, formatNative } = useCurrency()
  const { tokenBalances, sellToken } = useWallet()
  const contacts = useMemo(() => loadContacts(), [])

  // Build token list from wallet context — only tokens with balance > 0
  const tokens = useMemo(() => {
    return Object.values(tokenBalances)
      .filter(tb => tb.balance > 0)
      .map(tb => ({
        symbol:   tb.symbol,
        name:     tb.name,
        logo:     tb.icon,
        price:    tb.price,
        balance:  tb.balance.toFixed(tb.balance < 1 ? 6 : 4),
        valueUSD: tb.usdValue,
      }))
  }, [tokenBalances])

  // If preselectedToken provided, skip step 1 (token selection)
  const initialToken = preselectedToken ? tokens.find(t => t.symbol === preselectedToken) || null : null
  const initialStep = preselectedToken && initialToken ? 2 : 1
  
  const [step, setStep] = useState(initialStep)
  const [selectedToken, setSelectedToken] = useState<typeof tokens[0] | null>(initialToken)
  const [address, setAddress] = useState("")
  const [addressRisk, setAddressRisk] = useState<RiskLevel>("safe")
  const [transactionRisk, setTransactionRisk] = useState<RiskLevel>("safe")
  const [amount, setAmount] = useState("")
  const [searchToken, setSearchToken] = useState("")
  const [aiResult, setAiResult] = useState<"checking" | "safe" | "risky" | "dangerous" | null>(null)
  const [addressChecking, setAddressChecking] = useState(false)
  const [addressChecked, setAddressChecked] = useState(false)
  // true = input in fiat (user's selected currency), false = input in token
  const [showInFiat, setShowInFiat] = useState(false)
  const [riskAcknowledged, setRiskAcknowledged] = useState(false)
  const [showTxDetails, setShowTxDetails] = useState(false)

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1); setSelectedToken(null); setAddress(""); setAddressRisk("safe"); setTransactionRisk("safe")
        setAmount(""); setSearchToken(""); setAiResult(null)
        setAddressChecking(false); setAddressChecked(false)
        setShowInFiat(false); setRiskAcknowledged(false); setShowTxDetails(false)
      }, 300)
    } else if (open && preselectedToken && initialToken) {
      // When opening with preselectedToken, initialize to step 2
      setStep(2)
      setSelectedToken(initialToken)
      setAddress("")
      setAddressRisk("safe")
      setTransactionRisk("safe")
      setAmount("")
      setSearchToken("")
      setAiResult(null)
      setAddressChecking(false)
      setAddressChecked(false)
      setShowInFiat(false)
      setRiskAcknowledged(false)
      setShowTxDetails(false)
    }
  }, [open, preselectedToken, initialToken])

  // Address scanning animation when entering step 3
  useEffect(() => {
    if (step === 3) {
      setAddressChecked(false)
      setAddressChecking(true)
      const t = setTimeout(() => { setAddressChecking(false); setAddressChecked(true) }, 1800)
      return () => clearTimeout(t)
    }
  }, [step])

  const handleSelectToken = (token: typeof tokens[0]) => {
    setSelectedToken(token)
    setStep(2)
  }

  const handleSelectContact = (contact: typeof contacts[0]) => {
    setAddress(contact.address)
    setAddressRisk(contact.status)
    // For demo: "风险地址" has risky address but safe tx, "危险地址" has dangerous for both
    setTransactionRisk(contact.status === "dangerous" ? "dangerous" : "safe")
    setAddressChecking(false)
    setAddressChecked(true)
  }

  // Check address risk based on contacts database or address pattern
  const checkAddressRisk = (addr: string) => {
    setAddress(addr)
    if (addr.length >= 10) {
      setAddressChecking(true)
      setAddressChecked(false)
      setTimeout(() => {
        setAddressChecking(false)
        setAddressChecked(true)
        // First check if address exists in contacts
        const knownContact = contacts.find(c => c.address.toLowerCase() === addr.toLowerCase())
        if (knownContact) {
          setAddressRisk(knownContact.status)
          setTransactionRisk(knownContact.status === "dangerous" ? "dangerous" : "safe")
        } else {
          // Unknown address - mark as safe by default
          setAddressRisk("safe")
          setTransactionRisk("safe")
        }
      }, 800)
    } else {
      setAddressChecking(false)
      setAddressChecked(false)
      setAddressRisk("safe")
    }
  }

  const handleAddressSubmit = () => {
    if (address.length > 0 && addressChecked && addressRisk !== "dangerous") {
      setStep(3)
    }
  }

  const handleAmountSubmit = () => {
    if (amount.length > 0 && parseFloat(amount) > 0 && addressRisk !== "dangerous") {
      setStep(4)
      setAiResult("checking")
      setTimeout(() => {
        if (transactionRisk === "dangerous") {
          setAiResult("dangerous")
        } else if (addressRisk === "risky" || transactionRisk === "risky") {
          setAiResult("risky")
        } else {
          setAiResult("safe")
        }
      }, 2200)
    }
  }

  const handleConfirmSend = () => {
    if (selectedToken) {
      const tokenAmt = parseFloat(getTokenAmount())
      const usdValue = tokenAmt * selectedToken.price
      sellToken(selectedToken.symbol, tokenAmt, usdValue)
    }
    setStep(5)
  }

  const handleKeyPress = (key: string) => {
    if (addressRisk === "dangerous") return
    if (key === "delete") { setAmount(p => p.slice(0, -1)) }
    else if (key === ".") { if (!amount.includes(".")) setAmount(p => p + key) }
    else { setAmount(p => p + key) }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
      if (step === 4) { setAiResult(null) }
      if (step === 3) { setAddressChecking(false); setAddressChecked(false) }
    }
  }

  // Filter tokens for searching/display
  const filteredTokens = tokens.filter(t =>
    t.name.toLowerCase().includes(searchToken.toLowerCase()) ||
    t.symbol.toLowerCase().includes(searchToken.toLowerCase())
  )

  // Price of the selected token in the user's fiat currency
  const tokenFiatPrice = selectedToken ? convertFromUSD(selectedToken.price) : 0

  // When inputting in token units: display as-is; convert to fiat for secondary
  // When inputting in fiat units: display as-is; convert to token for secondary
  const getDisplayAmount = () => {
    if (!amount) return "0"
    return amount
  }

  const getSecondaryAmount = () => {
    const num = parseFloat(amount)
    if (!amount || isNaN(num) || !selectedToken) {
      return showInFiat
        ? `≈ 0 ${selectedToken?.symbol || ""}`
        : `≈ ${formatNative(0)}`
    }
    if (showInFiat) {
      // user typed fiat amount → show equivalent token count
      const tokenEquiv = tokenFiatPrice > 0 ? num / tokenFiatPrice : 0
      return `≈ ${tokenEquiv.toFixed(6)} ${selectedToken.symbol}`
    } else {
      // user typed token count → show equivalent fiat amount (already native)
      return `≈ ${formatNative(num * tokenFiatPrice)}`
    }
  }

  // The token amount in token units (used for step 4 / 5 summary)
  const getTokenAmount = () => {
    const num = parseFloat(amount) || 0
    if (showInFiat) {
      return tokenFiatPrice > 0 ? (num / tokenFiatPrice).toFixed(6) : "0"
    }
    return amount || "0"
  }

  // Fiat value of the token amount being sent (already in native currency)
  const getSendFiatValue = () => {
    return formatNative(parseFloat(getTokenAmount()) * tokenFiatPrice)
  }

  // Label shown on the toggle button
  const getUnitLabel = () => showInFiat ? currency : (selectedToken?.symbol || "")

  const getTitle = () => step === 1 ? t("send.selectToken") : `${selectedToken?.symbol || ""} ${t("send.title")}`

  // Risk styling helpers
  const riskBorderClass = () => {
    if (!addressChecked) return "border border-outline-variant"
    if (addressRisk === "dangerous") return "border-2 border-[#ef4444]"
    if (addressRisk === "risky") return "border-2 border-[#f59e0b]"
    return "border border-outline-variant"
  }

  const scanBorderClass = () => {
    if (addressChecking) return "border-2 border-primary-container"
    return riskBorderClass()
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30">
          {step > 1 && step < 5 ? (
            <button onClick={handleBack} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">{getTitle()}</h1>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* ── Step 1: Select Token ── */}
        {step === 1 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="px-4 py-3">
              <SearchInput
                value={searchToken}
                onChange={setSearchToken}
                placeholder={t("markets.searchPlaceholder")}
              />
            </div>
            <div className="flex-1 overflow-auto px-4 space-y-2 py-2">
              {filteredTokens.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <Wallet className="w-12 h-12 text-on-surface-variant/30" />
                  <p className="text-sm text-on-surface-variant">{t("send.noTokensToSend")}</p>
                </div>
              )}
              {filteredTokens.map((token) => (
                <TokenCard
                  key={token.symbol}
                  token={{ ...token, verified: true }}
                  quantity={token.balance}
                  onClick={() => handleSelectToken(token)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Input Address ── */}
        {step === 2 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 overflow-auto px-4 py-4">
              <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl mb-2 transition-all ${
                addressChecking ? "bg-surface-container-high border-2 border-primary-container" :
                addressChecked && addressRisk === "dangerous" ? "bg-surface-container-high border-2 border-[#ef4444]" :
                addressChecked && addressRisk === "risky" ? "bg-surface-container-high border-2 border-[#f59e0b]" :
                addressChecked && addressRisk === "safe" ? "bg-surface-container-high border-2 border-[#22c55e]" :
                "bg-surface-container-high border border-outline-variant"
              }`}>
                <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
                <input
                  type="text" placeholder={t("send.addressPlaceholder")}
                  value={address} onChange={(e) => checkAddressRisk(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
                {addressChecking && <Loader2 className="w-4 h-4 text-primary-container animate-spin shrink-0" />}
                {addressChecked && addressRisk === "safe" && <ShieldCheck className="w-4 h-4 text-[#22c55e] shrink-0" />}
                {addressChecked && addressRisk === "risky" && <AlertTriangle className="w-4 h-4 text-[#f59e0b] shrink-0" />}
                {addressChecked && addressRisk === "dangerous" && <XCircle className="w-4 h-4 text-[#ef4444] shrink-0" />}
              </div>

              {/* Address check result under input */}
              {addressChecked && addressRisk === "safe" && (
                <div className="flex items-start gap-2.5 px-3 py-2.5 mb-3 rounded-xl" style={{ background: "color-mix(in srgb, var(--color-positive) 10%, transparent)" }}>
                  <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--color-positive)" }} />
                  <div>
                    <p className="text-xs font-medium mb-0.5" style={{ color: "var(--color-positive)" }}>{t("send.safeAddressTitle")}</p>
                    <p className="text-xs leading-relaxed" style={{ color: "color-mix(in srgb, var(--color-positive) 80%, var(--foreground))" }}>{t("send.safeAddressDesc")}</p>
                  </div>
                </div>
              )}
              {addressChecked && addressRisk === "risky" && (
                <div className="flex items-start gap-2.5 px-3 py-2.5 mb-3 rounded-xl bg-[#f59e0b]/10">
                  <AlertTriangle className="w-4 h-4 mt-0.5 text-[#f59e0b] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#f59e0b] mb-0.5">{t("send.riskyAddressTitle")}</p>
                    <p className="text-xs text-[#f59e0b]/90 leading-relaxed">{t("send.riskyAddressDesc")}</p>
                  </div>
                </div>
              )}
              {addressChecked && addressRisk === "dangerous" && (
                <div className="flex items-start gap-2.5 px-3 py-2.5 mb-3 rounded-xl bg-[#ef4444]/10">
                  <XCircle className="w-4 h-4 mt-0.5 text-[#ef4444] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#ef4444] mb-0.5">{t("send.dangerousAddressTitle")}</p>
                    <p className="text-xs text-[#ef4444]/90 leading-relaxed">{t("send.dangerousAddressDesc")}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mb-6">
                <button onClick={() => checkAddressRisk("0x742d35Cc6634C0532925a3b844Bc454e4438f44e")}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-surface-container-high hover:bg-surface-container-highest active:scale-95 transition-all">
                  <Clipboard className="w-4 h-4 text-primary-container" />
                  <span className="text-sm text-foreground">{t("send.paste")}</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-surface-container-high hover:bg-surface-container-highest active:scale-95 transition-all">
                  <QrCode className="w-4 h-4 text-primary-container" />
                  <span className="text-sm text-foreground">{t("send.scan")}</span>
                </button>
              </div>

              {/* Frequent Contacts - click directly goes to step 3 */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-on-surface-variant" />
                  <span className="text-sm text-on-surface-variant">{t("send.frequentContacts")}</span>
                </div>
                <div className="flex flex-col gap-2">
                  {contacts.map((contact, i) => (
                    <ContactItem
                      key={contact.id}
                      contact={contact}
                      isLast={i === contacts.length - 1}
                      onCopy={() => {}}
                      onEdit={() => {}}
                      onClick={() => handleSelectContact({ ...contact, shortAddr: contact.address })}
                      right={<ChevronRight className="w-5 h-5 text-on-surface-variant shrink-0" strokeWidth={1.5} />}
                    />
                  ))}
                </div>
              </div>

              {/* Security Tip */}
              <div className="flex gap-3 p-4 bg-primary-weak rounded-2xl">
                <Shield className="w-5 h-5 text-primary-container shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">{t("send.securityTipTitle")}</p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{t("send.securityTipDesc")}</p>
                </div>
              </div>
            </div>
            <div className="px-4 pb-8 pt-4">
              <button 
                onClick={handleAddressSubmit} 
                disabled={!address || !addressChecked || addressRisk === "dangerous" || addressChecking}
                className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${
                  address && addressChecked && addressRisk !== "dangerous" && !addressChecking
                    ? "bg-primary-container glow-primary text-on-primary-container" 
                    : "bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
                }`}
              >
                {addressChecking ? t("send.checking") : addressRisk === "dangerous" ? t("send.blocked") : t("send.continue")}
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Input Amount ── */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="px-4 py-2 flex flex-col flex-1 overflow-y-auto">

              {/* Recipient address card */}
              <div className={`px-4 py-4 bg-surface-container-high rounded-[18px] mb-8 relative overflow-visible transition-all min-h-[80px] flex flex-col justify-center ${scanBorderClass()}`}>
                {addressChecking && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[18px]">
                    {/* scan line */}
                    <div className="scan-line absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[var(--color-primary-container)] to-transparent opacity-90" />
                    {/* glow trail */}
                    <div className="scan-trail absolute left-0 right-0 h-16 bg-gradient-to-b from-[var(--color-primary-container)]/20 to-transparent" />
                    {/* top & bottom edge pulse */}
                    <div className="absolute inset-x-0 top-0 h-[1px] bg-[var(--color-primary-container)]/40 scan-pulse" />
                    <div className="absolute inset-x-0 bottom-0 h-[1px] bg-[var(--color-primary-container)]/40 scan-pulse" />
                  </div>
                )}
                <style>{`
                  @keyframes scanLine {
                    0%   { top: -4px; opacity: 0; }
                    5%   { opacity: 1; }
                    95%  { opacity: 1; }
                    100% { top: calc(100% + 4px); opacity: 0; }
                  }
                  @keyframes scanTrail {
                    0%   { top: -64px; }
                    100% { top: 100%; }
                  }
                  @keyframes scanPulse {
                    0%, 100% { opacity: 0.2; }
                    50%      { opacity: 0.7; }
                  }
                  .scan-line  { animation: scanLine  1.4s cubic-bezier(0.4,0,0.6,1) infinite; }
                  .scan-trail { animation: scanTrail 1.4s cubic-bezier(0.4,0,0.6,1) infinite; }
                  .scan-pulse { animation: scanPulse 1.4s ease-in-out infinite; }
                `}</style>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-[12px] shrink-0 flex items-center justify-center ${addressChecked && addressRisk === "dangerous" ? "bg-[#ef4444]/20" : addressChecked && addressRisk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-container/20"}`}>
                    <Wallet className={`w-6 h-6 ${addressChecked && addressRisk === "dangerous" ? "text-[#ef4444]" : addressChecked && addressRisk === "risky" ? "text-[#f59e0b]" : "text-primary-container"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs text-on-surface-variant">{t("send.recipientAddress")}</p>
                      {addressChecked && addressRisk === "safe" ? (
                        <div className="flex items-center gap-1 text-[#22c55e]">
                          <Shield className="w-4 h-4" />
                          <span className="text-xs">{t("send.noRisk")}</span>
                        </div>
                      ) : null}
                    </div>
                    <p className="text-sm font-medium text-foreground font-mono">{formatAddress(address)}</p>
                  </div>
                </div>
                {/* Risk warning - floats below the box */}
                {addressChecked && addressRisk === "risky" && (
                  <p className="absolute top-full left-0 right-0 text-xs text-[#f59e0b] flex items-center gap-1.5 pt-2 px-1 z-10">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    {t("send.riskyAddressWarning")}
                  </p>
                )}
              </div>

              {/* Dangerous: AI block banner */}
              {addressChecked && addressRisk === "dangerous" ? (
                <div className="p-4 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#ef4444]/20 flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5 text-[#ef4444]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#ef4444] mb-1">{t("send.dangerousBlockTitle")}</p>
                      <p className="text-xs text-[#ef4444]/80 leading-relaxed">{t("send.dangerousBlockDesc")}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <TradeAmountDisplay
                  amount={getDisplayAmount()}
                  currencySymbol={showInFiat ? (currency.length <= 1 ? currency : "") : ""}
                  availableBalance={selectedToken ? `${selectedToken.balance} ${selectedToken.symbol} ${t("send.available")}` : ""}
                />
              )}
            </div>

            {/* Bottom section */}
            {!(addressChecked && addressRisk === "dangerous") && (
              <div className="flex flex-col">
                <div className="px-5">
                  <NumericKeypad onKeyPress={handleKeyPress} />
                </div>

                <div className="px-5 pb-6 pt-3">
                  <button onClick={handleAmountSubmit}
                    disabled={!amount || parseFloat(amount) <= 0}
                    className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${amount && parseFloat(amount) > 0 ? "bg-primary-container glow-primary text-on-primary-container" : "bg-surface-container-highest text-on-surface-variant"}`}>
                    {t("send.continue")}
                  </button>
                </div>
              </div>
            )}

            {addressChecked && addressRisk === "dangerous" && (
              <div className="px-5 pb-6">
                <button onClick={handleBack}
                  className="w-full h-14 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground">
                  {t("send.cancelTransfer")}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Step 4: AI Check ── */}
        {step === 4 && (
          <div className="flex flex-col h-[calc(100%-60px)] overflow-hidden">
            <div className="flex-1 overflow-auto px-5 py-5">
              {/* Status Header */}
              <div className="flex items-center gap-2 mb-5">
                {aiResult === "checking" && <Loader2 className="w-5 h-5 text-primary-container animate-spin shrink-0" />}
                {aiResult === "safe" && <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: "var(--color-positive)" }} />}
                {aiResult === "risky" && <AlertTriangle className="w-5 h-5 shrink-0" style={{ color: "var(--color-warning)" }} />}
                {aiResult === "dangerous" && <XCircle className="w-5 h-5 shrink-0" style={{ color: "var(--color-negative)" }} />}
                <div>
                  <p className="text-base font-semibold text-foreground leading-tight">
                    {aiResult === "checking" && t("send.aiChecking")}
                    {aiResult === "safe" && t("send.aiSafe")}
                    {aiResult === "risky" && t("send.aiRisky")}
                    {aiResult === "dangerous" && t("send.aiDangerous")}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {aiResult === "checking" && t("send.aiCheckingDesc")}
                    {aiResult === "safe" && t("send.aiSafeDesc")}
                    {aiResult === "risky" && t("send.aiRiskyDesc")}
                    {aiResult === "dangerous" && t("send.aiDangerousDesc")}
                  </p>
                </div>
              </div>

              {/* Transaction Summary Card */}
              <div className="bg-surface-container-high rounded-2xl p-4 mb-4">
                <div className="flex items-center gap-3 mb-4">
                  {selectedToken && (
                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                      <Image src={selectedToken.logo} alt={selectedToken.symbol} width={40} height={40} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-on-surface-variant">{t("send.sendingAmount")}</p>
                    <p className="text-xl font-bold text-foreground">{getTokenAmount()} {selectedToken?.symbol}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {selectedToken && getSendFiatValue()}
                    </p>
                  </div>
                </div>
                <div className="h-px bg-outline-variant/30 mb-3" />
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs text-on-surface-variant shrink-0">{t("send.recipientShort")}</span>
                    <span className="text-xs text-foreground text-right break-all">{address}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-on-surface-variant">{t("send.estimatedFee")}</span>
                    <span className="text-xs text-foreground">~0.00042 ETH</span>
                  </div>
                </div>
              </div>

              {/* Safe Confirmation Banner */}
              {aiResult === "safe" && (
                <div className="rounded-2xl p-4 mb-4" style={{ background: "color-mix(in srgb, var(--color-positive) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--color-positive) 25%, transparent)" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "color-mix(in srgb, var(--color-positive) 20%, transparent)" }}>
                      <ShieldCheck className="w-5 h-5" style={{ color: "var(--color-positive)" }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--color-positive)" }}>{t("send.safeConfirmTitle")}</p>
                      <p className="text-xs leading-relaxed" style={{ color: "color-mix(in srgb, var(--color-positive) 80%, var(--foreground))" }}>{t("send.safeConfirmDesc")}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Risk Warning Banner — risky */}
              {aiResult === "risky" && (
                <div className="rounded-2xl p-4 mb-4" style={{ background: "color-mix(in srgb, var(--color-warning) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--color-warning) 25%, transparent)" }}>
                  <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--color-warning)" }}>{t("send.riskWarningDesc")}</p>
                  <button
                    onClick={() => setRiskAcknowledged(v => !v)}
                    className="flex items-center gap-2"
                  >
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all shrink-0`} style={riskAcknowledged ? { background: "var(--color-warning)", borderColor: "var(--color-warning)" } : { borderColor: "var(--color-warning)" }}>
                      {riskAcknowledged && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-sm text-foreground">{t("send.riskAcknowledge")}</span>
                  </button>
                </div>
              )}

              {/* Dangerous Reason Banner */}
              {aiResult === "dangerous" && (
                <div className="rounded-2xl p-4 mb-4" style={{ background: "color-mix(in srgb, var(--color-negative) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--color-negative) 25%, transparent)" }}>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--color-negative)" }}>{t("send.dangerousDesc")}</p>
                </div>
              )}
            </div>

            {/* Bottom CTA */}
            <div className="px-5 pb-8 pt-3 shrink-0">
              {aiResult === "dangerous" ? (
                <button
                  onClick={handleBack}
                  className="w-full py-4 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground">
                  {t("send.goBack")}
                </button>
              ) : (
                <button
                  onClick={handleConfirmSend}
                  disabled={aiResult === "checking" || (aiResult === "risky" && !riskAcknowledged)}
                  className={`w-full py-4 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                    aiResult === "safe" || (aiResult === "risky" && riskAcknowledged)
                      ? "bg-primary-container glow-primary text-on-primary-container"
                      : "bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
                  }`}>
                  {t("send.confirmSend2")}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ��─ Step 5: Success ── */}
        {step === 5 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 flex flex-col items-center px-4 py-10 overflow-y-auto">
              <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center mb-4">
                <Check className="w-10 h-10 text-primary-container" />
              </div>
              <p className="text-[20px] font-semibold text-primary-container mb-6">{t("send.transferSuccess")}</p>
              <p className="text-[40px] font-bold text-foreground mb-1">
                {getTokenAmount()} <span className="text-[24px] font-medium text-on-surface-variant">{selectedToken?.symbol}</span>
              </p>
              <p className="text-sm text-on-surface-variant mb-5">
                {selectedToken && getSendFiatValue()}
              </p>
              <button
                onClick={() => setShowTxDetails(v => !v)}
                className="flex items-center gap-1 text-sm text-on-surface-variant mb-6"
              >
                {t("send.viewDetails")}
                <ChevronDown className={`w-4 h-4 transition-transform ${showTxDetails ? "rotate-180" : ""}`} />
              </button>

              {/* Expandable Transaction Details */}
              {showTxDetails && (
                <div className="w-full bg-surface-container-high rounded-2xl p-4 space-y-3">
                  <div>
                    <p className="text-xs text-primary-container mb-2">{t("send.fromAddress")}</p>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-foreground break-words flex-1">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</p>
                      <button className="p-1.5 rounded-full hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div>
                    <p className="text-xs text-primary-container mb-2">{t("send.toAddress")}</p>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-foreground break-words flex-1">0x3A12b456Eb7ab88b098defB751B7401B5f6d89123</p>
                      <button className="p-1.5 rounded-full hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-on-surface-variant shrink-0">{t("send.txTime")}</p>
                    <p className="text-xs font-medium text-foreground">2024-05-20 14:30:45</p>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-on-surface-variant shrink-0">{t("send.networkFeeLabel")}</p>
                    <p className="text-xs font-medium text-foreground">0.00042 ETH</p>
                  </div>
                </div>
              )}
            </div>
            <div className="px-4 pb-8 pt-4 shrink-0">
              <button onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container">
                {t("send.done")}
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
