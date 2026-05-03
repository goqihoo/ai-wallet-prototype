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
import { RecipientAddressCard, type RiskLevel } from "@/components/recipient-address-card"
import { AiCheckBanner } from "@/components/ai-check-banner"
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
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showTxDetails, setShowTxDetails] = useState(false)

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1); setSelectedToken(null); setAddress(""); setAddressRisk("safe"); setTransactionRisk("safe")
        setAmount(""); setSearchToken(""); setAiResult(null)
        setAddressChecking(false); setAddressChecked(false)
        setShowInFiat(false); setShowTxDetails(false)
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
    setStep(3)
    // Start address check when entering step 3
    startAddressCheck(contact.address)
  }

  // Start address risk check (called when entering step 3)
  const startAddressCheck = (addr: string) => {
    setAddressChecking(true)
    setAddressChecked(false)
    setTimeout(() => {
      setAddressChecking(false)
      setAddressChecked(true)
      // Check if address exists in contacts
      const knownContact = contacts.find(c => c.address.toLowerCase() === addr.toLowerCase())
      if (knownContact) {
        setAddressRisk(knownContact.status)
        setTransactionRisk(knownContact.txStatus || "safe")
      } else {
        // Unknown address - mark as safe by default
        setAddressRisk("safe")
        setTransactionRisk("safe")
      }
    }, 1200)
  }

  const handleAddressSubmit = () => {
    if (address.length > 0) {
      setStep(3)
      startAddressCheck(address)
    }
  }

  const proceedToAiCheck = () => {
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

  const handleAmountSubmit = () => {
    if (amount.length > 0 && parseFloat(amount) > 0 && addressRisk !== "dangerous") {
      if (addressRisk === "risky") {
        setShowConfirmDialog(true)
      } else {
        proceedToAiCheck()
      }
    }
  }

  const handleConfirmDialog = () => {
    setShowConfirmDialog(false)
    if (step === 4) {
      handleConfirmSend()
    } else {
      proceedToAiCheck()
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
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl mb-3 bg-surface-container-high border border-outline-variant">
                <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
                <input
                  type="text" placeholder={t("send.addressPlaceholder")}
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
              </div>

              <div className="flex gap-3 mb-6">
                <button onClick={() => setAddress("0x742d35Cc6634C0532925a3b844Bc454e4438f44e")}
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
                disabled={!address}
                className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${
                  address
                    ? "bg-primary-container glow-primary text-on-primary-container" 
                    : "bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
                }`}
              >
                {t("send.continue")}
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Input Amount ── */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="px-4 py-2 flex flex-col flex-1 overflow-y-auto">

              {/* Recipient address card */}
              <RecipientAddressCard
                address={address}
                checking={addressChecking}
                checked={addressChecked}
                risk={addressRisk as RiskLevel}
                formatAddress={formatAddress}
              />

              {/* Risky address: warning banner */}
              {addressChecked && addressRisk === "risky" && (
                <AiCheckBanner
                  variant="risky"
                  title={t("send.riskyAddressTitle")}
                  description={t("send.riskyAddressDesc")}
                />
              )}

              {/* Dangerous: AI block banner */}
              {addressChecked && addressRisk === "dangerous" ? (
                <AiCheckBanner
                  variant="dangerous"
                  title={t("send.dangerousBlockTitle")}
                  description={t("send.dangerousBlockDesc")}
                />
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
                  {(() => {
                    const canContinue = !!amount && parseFloat(amount) > 0 && addressChecked && !addressChecking
                    return (
                      <button onClick={handleAmountSubmit}
                        disabled={!canContinue}
                        className={`w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${canContinue ? "bg-primary-container glow-primary text-on-primary-container" : "bg-surface-container-highest text-on-surface-variant"}`}>
                        {t("send.continue")}
                      </button>
                    )
                  })()}
                </div>

                {/* Risk Warning Dialog */}
                {showConfirmDialog && (
                  <div className="absolute inset-0 z-50 flex items-end" style={{ background: "rgba(0,0,0,0.45)" }}>
                    <div className="w-full bg-background rounded-t-3xl px-5 pt-6 pb-8">
                      {/* Handle bar */}
                      <div className="w-10 h-1 rounded-full bg-outline-variant mx-auto mb-5" />

                      {/* Warning icon */}
                      <div className="flex justify-center mb-4">
                        <div
                          className="w-14 h-14 rounded-full flex items-center justify-center"
                          style={{ background: "var(--color-warning-bg)" }}
                        >
                          <AlertTriangle className="w-7 h-7" style={{ color: "var(--color-warning)" }} />
                        </div>
                      </div>

                      <p className="text-lg font-semibold text-center mb-2" style={{ color: "var(--color-warning)" }}>
                        {t("send.riskDialogTitle")}
                      </p>
                      <p className="text-sm text-center text-on-surface-variant mb-5">
                        {t("send.riskDialogDesc")}
                      </p>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowConfirmDialog(false)}
                          className="flex-1 h-14 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground"
                        >
                          {t("send.cancel")}
                        </button>
                        <button
                          onClick={handleConfirmDialog}
                          className="flex-1 h-14 rounded-2xl text-base font-semibold"
                          style={{ background: "var(--color-warning)", color: "white" }}
                        >
                          {t("send.continueAnyway")}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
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

              {/* AI Status Hero */}
              <div className="flex flex-col items-center py-6 mb-5">
                {/* Animated icon */}
                <div className="relative mb-4">
                  {aiResult === "checking" ? (
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      {/* Outer pulse ring */}
                      <div className="absolute inset-0 rounded-full border-2 border-primary-container/40 animate-ping" />
                      <div className="absolute inset-2 rounded-full border-2 border-primary-container/30 animate-ping [animation-delay:0.3s]" />
                      <div className="w-16 h-16 rounded-full bg-primary-container/15 border-2 border-primary-container/50 flex items-center justify-center">
                        <Loader2 className="w-7 h-7 text-primary-container animate-spin" />
                      </div>
                    </div>
                  ) : aiResult === "safe" ? (
                    <div className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]" style={{ background: "var(--color-positive-bg)", border: "2px solid var(--color-positive)" }}>
                      <ShieldCheck className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]" style={{ color: "var(--color-positive)" }} />
                    </div>
                  ) : aiResult === "risky" ? (
                    <div className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]" style={{ background: "var(--color-warning-bg)", border: "2px solid var(--color-warning)" }}>
                      <AlertTriangle className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]" style={{ color: "var(--color-warning)" }} />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-full flex items-center justify-center [animation:scale-in_0.4s_cubic-bezier(0.34,1.56,0.64,1)_both]" style={{ background: "var(--error-container)", border: "2px solid var(--color-error)" }}>
                      <XCircle className="w-9 h-9 [animation:scale-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_0.1s_both]" style={{ color: "var(--color-error)" }} />
                    </div>
                  )}
                </div>

                {/* Title + description */}
                <p className={`text-lg font-bold text-center mb-1 [animation:fade-in-up_0.35s_ease_both] ${
                  aiResult === "safe"      ? "text-[var(--color-positive)]" :
                  aiResult === "risky"     ? "text-[var(--color-warning)]" :
                  aiResult === "dangerous" ? "text-[var(--color-error)]" :
                  "text-foreground"
                }`}>
                  {aiResult === "checking" && t("send.aiChecking")}
                  {aiResult === "safe"      && t("send.aiSafe")}
                  {aiResult === "risky"     && t("send.aiRisky")}
                  {aiResult === "dangerous" && t("send.aiDangerous")}
                </p>
                <p className="text-sm text-on-surface-variant text-center max-w-[260px] leading-relaxed [animation:fade-in-up_0.35s_0.08s_ease_both]">
                  {aiResult === "checking" && t("send.aiCheckingDesc")}
                  {aiResult === "safe"      && t("send.aiSafeDesc")}
                  {aiResult === "risky"     && t("send.aiRiskyDesc")}
                  {aiResult === "dangerous" && t("send.aiDangerousDesc")}
                </p>
              </div>

              {/* Transaction Summary Card - Collapsible */}
              <div className="bg-surface-container-high rounded-2xl mb-4 [animation:fade-in-up_0.3s_0.05s_ease_both] overflow-hidden">
                <button
                  onClick={() => setShowTxDetails(!showTxDetails)}
                  className="w-full flex items-center gap-3 px-4 py-4 text-left"
                >
                  {/* Token logo with neutral bg */}
                  {selectedToken && (
                    <div className="w-11 h-11 rounded-full bg-surface-container-highest flex items-center justify-center shrink-0 overflow-hidden">
                      <Image src={selectedToken.logo} alt={selectedToken.symbol} width={44} height={44} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Label + amount */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-on-surface-variant mb-0.5">{t("send.sendingAmount")}</p>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold text-foreground leading-none tracking-tight">{getTokenAmount()}</span>
                      <span className="text-sm font-semibold text-on-surface-variant">{selectedToken?.symbol}</span>
                    </div>
                  </div>

                  {/* Expand chevron */}
                  <ChevronDown className={`w-4 h-4 text-on-surface-variant shrink-0 transition-transform duration-200 ${showTxDetails ? "rotate-180" : ""}`} />
                </button>

                {/* Expanded details */}
                {showTxDetails && (
                  <div className="mx-4 mb-3 rounded-xl bg-surface-container-highest overflow-hidden animate-fade-in-up">
                    <div className="flex items-center justify-between px-3 py-2.5">
                      <span className="text-xs text-on-surface-variant">{t("send.estimatedValue")}</span>
                      <span className="text-xs font-medium text-foreground">{selectedToken && getSendFiatValue()}</span>
                    </div>
                    <div className="h-px bg-outline-variant/20 mx-3" />
                    <div className="flex items-start justify-between px-3 py-2.5 gap-3">
                      <span className="text-xs text-on-surface-variant shrink-0">{t("send.recipientShort")}</span>
                      <span className="text-xs font-medium text-foreground text-right break-all font-mono">{address}</span>
                    </div>
                    <div className="h-px bg-outline-variant/20 mx-3" />
                    <div className="flex items-center justify-between px-3 py-2.5">
                      <span className="text-xs text-on-surface-variant">{t("send.estimatedFee")}</span>
                      <span className="text-xs font-medium text-foreground">~0.00042 ETH</span>
                    </div>
                  </div>
                )}
              </div>

              {/* AI result banners — animate in */}
              {aiResult === "safe" && (
                <div className="[animation:fade-in-up_0.35s_0.15s_ease_both]">
                  <AiCheckBanner variant="safe" title={t("send.safeConfirmTitle")} description={t("send.safeConfirmDesc")} />
                </div>
              )}
              {aiResult === "risky" && (
                <div className="[animation:fade-in-up_0.35s_0.15s_ease_both]">
                  <AiCheckBanner variant="risky" title={t("send.riskWarningTitle")} description={t("send.riskWarningDesc")} />
                </div>
              )}
              {aiResult === "dangerous" && (
                <div className="[animation:fade-in-up_0.35s_0.15s_ease_both]">
                  <AiCheckBanner variant="dangerous" title={t("send.dangerousTitle")} description={t("send.dangerousDesc")} />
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
                  onClick={aiResult === "risky" ? () => setShowConfirmDialog(true) : handleConfirmSend}
                  disabled={aiResult === "checking"}
                  className={`w-full py-4 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
                    aiResult === "safe" || aiResult === "risky"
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
