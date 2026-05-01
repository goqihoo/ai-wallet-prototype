"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, Search, Clipboard, QrCode, Clock, Shield, ArrowUpDown, Check, Loader2, Delete, Wallet, AlertTriangle, XCircle, Copy, ChevronDown, ShieldCheck, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { WHITELIST_TOKENS, isStablecoin } from "@/lib/whitelist-tokens"

interface SendFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

type RiskLevel = "safe" | "risky" | "dangerous"

// Holdings for display in send token list — values in USD for conversion
const holdingsMap: Record<string, { balance: string; valueUSD: number }> = {
  ETH:     { balance: "0.00",    valueUSD: 0 },
  USDC:    { balance: "542.00",  valueUSD: 542.00 },
  WETH:    { balance: "2.14",    valueUSD: 4461.41 },
  cbBTC:   { balance: "0.024",   valueUSD: 1707.07 },
  AERO:    { balance: "98.00",   valueUSD: 85.46 },
  VIRTUAL: { balance: "31.00",   valueUSD: 56.73 },
}

const tokens = WHITELIST_TOKENS.map((t) => ({
  symbol:   t.symbol,
  name:     t.name,
  logo:     t.logo,
  price:    t.priceNum,
  balance:  holdingsMap[t.symbol]?.balance  ?? "0.00",
  valueUSD: holdingsMap[t.symbol]?.valueUSD ?? 0,
}))

const contacts = [
  { name: "王小明 (Binance)",   address: "0x742d...f44e1A", shortAddr: "0x742d...f44e1A", risk: "safe"      as RiskLevel, txRisk: "safe"      as RiskLevel },
  { name: "风险地址（测试）",   address: "0x7a59...82AF92", shortAddr: "0x7a59...82AF92", risk: "risky"     as RiskLevel, txRisk: "risky"     as RiskLevel },
  { name: "危险地址（测试）",   address: "0x7a59...83AF92", shortAddr: "0x7a59...83AF92", risk: "dangerous" as RiskLevel, txRisk: "dangerous" as RiskLevel },
  { name: "危险交易（测试）",   address: "0x1234...abcD3C", shortAddr: "0x1234...abcD3C", risk: "safe"      as RiskLevel, txRisk: "dangerous" as RiskLevel },
]

export function SendFlow({ open, onClose, preselectedToken }: SendFlowProps) {
  const { t } = useTranslation()
  const { currency, convertFromUSD, formatCurrency, formatNative } = useCurrency()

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
    setAddressRisk(contact.risk)
    setTransactionRisk(contact.txRisk)
    setStep(3)
  }

  const handleAddressSubmit = () => {
    if (address.length > 0) {
      setAddressRisk("safe")
      setTransactionRisk("safe")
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

  const handleConfirmSend = () => { setStep(5) }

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
              <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high rounded-2xl">
                <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
                <input
                  type="text" placeholder={t("markets.searchPlaceholder")}
                  value={searchToken} onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-auto px-4 space-y-1 py-2">
              {filteredTokens.map((token) => (
                <button key={token.symbol} onClick={() => handleSelectToken(token)}
                  className="phantom-row w-full flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                    <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-foreground">{token.name}</p>
                      <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
                    </div>
                    <p className="text-xs text-on-surface-variant">{token.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{token.balance}</p>
                    <p className="text-xs text-on-surface-variant">{formatCurrency(token.valueUSD)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Input Address ── */}
        {step === 2 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 overflow-auto px-4 py-4">
              <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high rounded-2xl mb-3">
                <Search className="w-5 h-5 text-on-surface-variant shrink-0" />
                <input
                  type="text" placeholder={t("send.addressPlaceholder")}
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
              </div>
              <div className="flex gap-3 mb-6">
                <button onClick={() => { setAddress("0x742d...f44e1A"); setAddressRisk("safe") }}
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
                <div className="space-y-2">
                  {contacts.map((contact, i) => (
                    <button key={i} onClick={() => handleSelectContact(contact)}
                      className="phantom-row w-full flex items-center gap-3 rounded-2xl px-4 py-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${contact.risk === "dangerous" ? "bg-[#ef4444]/20" : contact.risk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-weak"}`}>
                        {contact.risk === "dangerous"
                          ? <XCircle className="w-5 h-5 text-[#ef4444]" />
                          : contact.risk === "risky"
                          ? <AlertTriangle className="w-5 h-5 text-[#f59e0b]" />
                          : <Wallet className="w-5 h-5 text-primary-container" />
                        }
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-sm font-medium text-foreground truncate">{contact.name}</p>
                        <p className="text-xs text-on-surface-variant truncate">{contact.shortAddr}</p>
                      </div>
                      <ChevronLeft className="w-5 h-5 text-on-surface-variant rotate-180 shrink-0" />
                    </button>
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
              <button onClick={handleAddressSubmit} disabled={!address}
                className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${address ? "bg-primary-container glow-primary text-on-primary-container" : "bg-surface-container-highest text-on-surface-variant"}`}>
                {t("send.continue")}
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Input Amount ── */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="flex-1 px-4 py-2 flex flex-col min-h-0 overflow-y-auto">

              {/* Recipient address card */}
              <div className={`px-4 py-4 bg-surface-container-high rounded-[18px] mb-3 relative overflow-hidden transition-all ${scanBorderClass()}`}>
                {addressChecking && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[18px]">
                    <div className="scan-line absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#a078ff] to-transparent" />
                  </div>
                )}
                <style>{`
                  @keyframes scanLine { 0% { top: 0%; } 100% { top: 100%; } }
                  .scan-line { animation: scanLine 1s linear infinite; }
                `}</style>
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-14 h-14 rounded-[14px] shrink-0 flex items-center justify-center ${addressChecked && addressRisk === "dangerous" ? "bg-[#ef4444]/20" : addressChecked && addressRisk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-container/20"}`}>
                    <Wallet className={`w-7 h-7 ${addressChecked && addressRisk === "dangerous" ? "text-[#ef4444]" : addressChecked && addressRisk === "risky" ? "text-[#f59e0b]" : "text-primary-container"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-on-surface-variant mb-1">{t("send.recipientAddress")}</p>
                    <p className="text-base font-semibold text-foreground break-all leading-relaxed">{address}</p>
                  </div>
                  <div className="shrink-0 text-center">
                    {addressChecking ? (
                      <div className="flex flex-col items-center gap-1 text-primary-container">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-xs">{t("send.checking")}</span>
                      </div>
                    ) : addressChecked && addressRisk === "safe" ? (
                      <div className="flex flex-col items-center gap-1 text-[#22c55e]">
                        <Shield className="w-5 h-5" />
                        <span className="text-xs">{t("send.noRisk")}</span>
                      </div>
                    ) : addressChecked && addressRisk === "risky" ? (
                      <div className="flex flex-col items-center gap-1 text-[#f59e0b]">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="text-xs">{t("send.hasRisk")}</span>
                      </div>
                    ) : null}
                  </div>
                </div>
                {addressChecked && addressRisk === "risky" && (
                  <p className="text-xs text-[#f59e0b] mt-2 flex items-center gap-1.5">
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
                <>
                  {/* Amount title */}
                  <p className="text-xs text-on-surface-variant mt-4 mb-2">{t("send.sendAmount")}</p>
                  {/* Amount input card */}
                  <div className="bg-surface-container-high rounded-2xl p-5 flex items-center gap-3">
                    {/* Left: amount + secondary label stacked */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <p className={`text-[36px] font-semibold leading-none tabular-nums truncate ${!amount ? "text-on-surface-variant/30" : "text-foreground"}`}>
                        {getDisplayAmount()}
                      </p>
                      <p className="text-sm text-on-surface-variant mt-1.5 leading-none">{getSecondaryAmount()}</p>
                    </div>
                    {/* Right: toggle button vertically centered */}
                    {!isStablecoin(selectedToken.symbol) && (
                      <button
                        onClick={() => { setShowInFiat(v => !v); setAmount("") }}
                        className="shrink-0 flex flex-col items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-surface-container-highest active:scale-95 transition-all"
                      >
                        <span className="text-sm font-semibold text-foreground leading-none">{getUnitLabel()}</span>
                        <ArrowUpDown className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Bottom section */}
            <div className="px-4 pb-6 shrink-0">
              {addressChecked && addressRisk === "dangerous" ? (
                <button onClick={handleBack}
                  className="w-full py-4 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground">
                  {t("send.cancelTransfer")}
                </button>
              ) : (
                <>
                  {/* Available balance above keypad */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-on-surface-variant">
                      {selectedToken?.balance} {selectedToken?.symbol} {t("send.available")}
                    </span>
                    <button
                      onClick={() => { if (selectedToken) setAmount(selectedToken.balance) }}
                      className="text-xs text-primary-container font-medium"
                    >
                      {t("send.max")}
                    </button>
                  </div>

                  {/* Keypad */}
                  <div className="grid grid-cols-3 gap-1.5 mb-3">
                    {["1","2","3","4","5","6","7","8","9",".","0","delete"].map((key) => (
                      <button
                        key={key}
                        onClick={() => handleKeyPress(key)}
                        className="h-11 rounded-xl bg-surface-container-high flex items-center justify-center active:bg-surface-container-highest active:scale-95 transition-all"
                      >
                        {key === "delete"
                          ? <Delete className="w-4 h-4 text-on-surface-variant" />
                          : <span className="text-lg font-semibold text-foreground">{key}</span>
                        }
                      </button>
                    ))}
                  </div>

                  {/* CTA */}
                  <button onClick={handleAmountSubmit}
                    disabled={!amount || parseFloat(amount) <= 0}
                    className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${amount && parseFloat(amount) > 0 ? "bg-primary-container glow-primary text-on-primary-container" : "bg-surface-container-highest text-on-surface-variant"}`}>
                    {t("send.continue")}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── Step 4: AI Check ── */}
        {step === 4 && (
          <div className="flex flex-col h-[calc(100%-60px)] overflow-hidden">
            <div className="flex-1 overflow-auto px-5 py-5">
              {/* Status Hero */}
              <div className="flex flex-col items-center mb-6">
                {aiResult === "checking" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-primary-container/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-primary-container/20 flex items-center justify-center">
                        <Loader2 className="w-7 h-7 text-primary-container animate-spin" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">{t("send.aiChecking")}</p>
                    <p className="text-sm text-on-surface-variant">{t("send.aiCheckingDesc")}</p>
                  </>
                )}
                {aiResult === "safe" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#22c55e]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#22c55e]/20 flex items-center justify-center">
                        <ShieldCheck className="w-7 h-7 text-[#22c55e]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">{t("send.aiSafe")}</p>
                    <p className="text-sm text-on-surface-variant">{t("send.aiSafeDesc")}</p>
                  </>
                )}
                {aiResult === "risky" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#f59e0b]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#f59e0b]/20 flex items-center justify-center">
                        <AlertTriangle className="w-7 h-7 text-[#f59e0b]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">{t("send.aiRisky")}</p>
                    <p className="text-sm text-on-surface-variant">{t("send.aiRiskyDesc")}</p>
                  </>
                )}
                {aiResult === "dangerous" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#ef4444]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#ef4444]/20 flex items-center justify-center">
                        <XCircle className="w-7 h-7 text-[#ef4444]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">{t("send.aiDangerous")}</p>
                    <p className="text-sm text-on-surface-variant">{t("send.aiDangerousDesc")}</p>
                  </>
                )}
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

              {/* Risk Warning Banner — risky */}
              {aiResult === "risky" && (
                <div className="rounded-2xl border border-[#f59e0b]/30 overflow-hidden mb-4">
                  <div className="p-4 bg-[#f59e0b]/10">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#f59e0b]/20 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4 text-[#f59e0b]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#f59e0b] mb-1">{t("send.riskWarningTitle")}</p>
                        <p className="text-xs text-[#f59e0b]/80 leading-relaxed">{t("send.riskWarningDesc")}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setRiskAcknowledged(v => !v)}
                    className="w-full flex items-center gap-3 p-4 bg-surface-container-high border-t border-[#f59e0b]/20"
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${riskAcknowledged ? "bg-[#f59e0b] border-[#f59e0b]" : "border-outline-variant"}`}>
                      {riskAcknowledged && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-sm text-foreground">{t("send.riskAcknowledge")}</span>
                  </button>
                </div>
              )}

              {/* Dangerous Reason Banner */}
              {aiResult === "dangerous" && (
                <div className="rounded-2xl border border-[#ef4444]/30 overflow-hidden mb-4">
                  <div className="p-4 bg-[#ef4444]/10">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#ef4444]/20 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4 text-[#ef4444]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#ef4444] mb-1">{t("send.dangerousTitle")}</p>
                        <p className="text-xs text-[#ef4444]/80 leading-relaxed">{t("send.dangerousDesc")}</p>
                      </div>
                    </div>
                  </div>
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

        {/* ── Step 5: Success ── */}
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
