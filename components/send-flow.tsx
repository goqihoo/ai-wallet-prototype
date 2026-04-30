"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, Search, Clipboard, QrCode, Clock, Shield, ArrowUpDown, Check, Loader2, Delete, Wallet, AlertTriangle, XCircle, Copy, ChevronDown, ShieldCheck, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

interface SendFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

type RiskLevel = "safe" | "risky" | "dangerous"

// Holdings for display in send token list
const holdingsMap: Record<string, { balance: string; value: string }> = {
  ETH:     { balance: "0.00",    value: "$0.00" },
  USDC:    { balance: "542.00",  value: "$542.00" },
  WETH:    { balance: "2.14",    value: "$4,461.41" },
  cbBTC:   { balance: "0.024",   value: "$1,707.07" },
  AERO:    { balance: "98.00",   value: "$85.46" },
  VIRTUAL: { balance: "31.00",   value: "$56.73" },
}

const tokens = WHITELIST_TOKENS.map((t) => ({
  symbol:  t.symbol,
  name:    t.name,
  logo:    t.logo,
  price:   t.priceNum,
  balance: holdingsMap[t.symbol]?.balance ?? "0.00",
  value:   holdingsMap[t.symbol]?.value   ?? "$0.00",
}))

const contacts = [
  { name: "王小明 (Binance)",   address: "0x742d...f44e1A", shortAddr: "0x742d...f44e1A", risk: "safe"      as RiskLevel, txRisk: "safe"      as RiskLevel },
  { name: "风险地址（测试）",   address: "0x7a59...82AF92", shortAddr: "0x7a59...82AF92", risk: "risky"     as RiskLevel, txRisk: "risky"     as RiskLevel },
  { name: "危险地址（测试）",   address: "0x7a59...83AF92", shortAddr: "0x7a59...83AF92", risk: "dangerous" as RiskLevel, txRisk: "dangerous" as RiskLevel },
  { name: "危险交易（测试）",   address: "0x1234...abcD3C", shortAddr: "0x1234...abcD3C", risk: "safe"      as RiskLevel, txRisk: "dangerous" as RiskLevel },
]

export function SendFlow({ open, onClose, preselectedToken }: SendFlowProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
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
  const [showInUSD, setShowInUSD] = useState(false)
  const [riskAcknowledged, setRiskAcknowledged] = useState(false)
  const [showTxDetails, setShowTxDetails] = useState(false)

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1); setSelectedToken(null); setAddress(""); setAddressRisk("safe"); setTransactionRisk("safe")
        setAmount(""); setSearchToken(""); setAiResult(null)
        setAddressChecking(false); setAddressChecked(false)
        setShowInUSD(false); setRiskAcknowledged(false); setShowTxDetails(false)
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
      setShowInUSD(false)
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

  const getDisplayAmount = () => {
    if (!amount) return "0"
    if (showInUSD && selectedToken) return (parseFloat(amount) * selectedToken.price).toFixed(2)
    return amount
  }

  const getSecondaryAmount = () => {
    if (!amount || !selectedToken) return showInUSD ? `≈ 0 ${selectedToken?.symbol || ""}` : "≈ $0.00"
    if (showInUSD) return `≈ ${(parseFloat(amount) / selectedToken.price).toFixed(6)} ${selectedToken.symbol}`
    return `≈ $${(parseFloat(amount) * selectedToken.price).toFixed(2)}`
  }

  const getUnitLabel = () => showInUSD ? "USDT" : (selectedToken?.symbol || "")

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
      <SheetContent side="bottom" className={`h-[92vh] ${isLightMode ? "bg-background" : "bg-surface-container"} rounded-t-[24px] p-0 border-0 outline-none`}>
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant">
          {step > 1 && step < 5 ? (
            <button onClick={handleBack} className="p-1">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground flex-1">{getTitle()}</h1>
        </header>

        {/* ── Step 1: Select Token ── */}
        {step === 1 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high border border-outline-variant rounded-[12px]">
                <Search className="w-5 h-5 text-on-surface-variant" />
                <input
                  type="text" placeholder={t("markets.searchPlaceholder")}
                  value={searchToken} onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
              </div>
            </div>
            <div className={isLightMode ? "flex-1 overflow-auto px-4 space-y-0 py-2" : "flex-1 overflow-auto px-4 space-y-2 py-2"}>
              {filteredTokens.map((token) => (
                <button key={token.symbol} onClick={() => handleSelectToken(token)}
                  className={
                    isLightMode
                      ? "w-full flex items-center gap-3 px-1 py-3.5 border-b border-outline-variant/30 last:border-b-0 transition-colors hover:bg-surface-container/40"
                      : "w-full flex items-center gap-3 p-4 rounded-xl bg-surface-container-high border border-outline-variant hover:border-outline transition-colors"
                  }>
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-container-highest shrink-0">
                    <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-foreground">{token.name}</p>
                      <ShieldCheck className="w-3.5 h-3.5 text-primary-container shrink-0" strokeWidth={2} />
                    </div>
                    <p className="text-xs text-on-surface-variant">{token.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{token.balance}</p>
                    <p className="text-xs text-on-surface-variant">{token.value}</p>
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
              <div className="flex items-center gap-2 px-4 py-3 bg-surface-container-high border border-outline-variant rounded-[12px] mb-3">
                <Search className="w-5 h-5 text-on-surface-variant" />
                <input
                  type="text" placeholder={t("send.addressPlaceholder")}
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant outline-none"
                />
              </div>
              <div className="flex gap-3 mb-6">
                <button onClick={() => { setAddress("0x742d...f44e1A"); setAddressRisk("safe") }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-outline-variant bg-surface-container-high active:scale-95 transition-transform">
                  <Clipboard className="w-4 h-4 text-primary-container" />
                  <span className="text-sm text-foreground">粘贴地址</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-outline-variant bg-surface-container-high active:scale-95 transition-transform">
                  <QrCode className="w-4 h-4 text-primary-container" />
                  <span className="text-sm text-foreground">扫码识别</span>
                </button>
              </div>

              {/* Frequent Contacts - click directly goes to step 3 */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-on-surface-variant" />
                  <span className="text-sm text-on-surface-variant">常用联系人</span>
                </div>
                <div className="bg-surface-container-high border border-outline-variant rounded-xl overflow-hidden">
                  {contacts.map((contact, i) => (
                    <button key={i} onClick={() => handleSelectContact(contact)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-container-highest transition-colors text-left ${i < contacts.length - 1 ? "border-b border-outline-variant" : ""}`}>
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${contact.risk === "dangerous" ? "bg-[#ef4444]/20" : contact.risk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-container/20"}`}>
                        {contact.risk === "dangerous"
                          ? <XCircle className="w-5 h-5 text-[#ef4444]" />
                          : contact.risk === "risky"
                          ? <AlertTriangle className="w-5 h-5 text-[#f59e0b]" />
                          : <Wallet className="w-5 h-5 text-primary-container" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{contact.name}</p>
                        <p className="text-xs text-on-surface-variant truncate">{contact.shortAddr}</p>
                      </div>
                      <ChevronLeft className="w-5 h-5 text-[#494454] rotate-180 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Security Tip */}
              <div className="flex gap-3 p-4 bg-primary-container glow-primary/8 border border-primary-container/20 rounded-xl">
                <div className="w-9 h-9 rounded-lg bg-primary-container glow-primary/20 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-primary-container" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">{t("send.securityTipTitle")}</p>
                  <p className="text-xs text-[#cbc3d7] leading-relaxed">{t("send.securityTipDesc")}</p>
                </div>
              </div>
            </div>
            <div className="px-4 pb-8 pt-4">
              <button onClick={handleAddressSubmit} disabled={!address}
                className={`w-full py-4 rounded-lg text-base font-semibold transition-all ${address ? "bg-primary-container text-[#340080]" : "bg-surface-container-highest text-on-surface-variant"}`}
                style={address ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : {}}>
                继续
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Input Amount ── */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 px-4 py-2 flex flex-col min-h-0">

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
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-14 h-14 rounded-[14px] shrink-0 flex items-center justify-center ${addressRisk === "dangerous" ? "bg-[#ef4444]/20" : addressRisk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-container/20"}`}>
                    <Wallet className={`w-7 h-7 ${addressRisk === "dangerous" ? "text-[#ef4444]" : addressRisk === "risky" ? "text-[#f59e0b]" : "text-primary-container"}`} />
                  </div>
                  <div className="flex-1 min-w-0 py-1">
                    <p className="text-xs text-on-surface-variant mb-1">收款方地址</p>
                    <p className="text-base font-semibold text-foreground break-all leading-relaxed">{address}</p>
                  </div>
                  <div className="shrink-0 text-center">
                    {addressChecking ? (
                      <div className="flex flex-col items-center gap-1 text-primary-container">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-xs">检测中</span>
                      </div>
                    ) : addressChecked && addressRisk === "safe" ? (
                      <div className="flex flex-col items-center gap-1 text-[#22c55e]">
                        <Shield className="w-5 h-5" />
                        <span className="text-xs">未发现风险</span>
                      </div>
                    ) : addressChecked && addressRisk === "risky" ? (
                      <div className="flex flex-col items-center gap-1 text-[#f59e0b]">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="text-xs">存在风险</span>
                      </div>
                    ) : addressChecked && addressRisk === "dangerous" ? (
                      <div className="flex flex-col items-center gap-1 text-[#ef4444]">
                        <XCircle className="w-5 h-5" />
                        <span className="text-xs">危险地址</span>
                      </div>
                    ) : null}
                  </div>
                </div>
                {addressChecked && addressRisk === "risky" && (
                  <p className="text-xs text-[#f59e0b] mt-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    该地址近期有可疑交易记录，请谨慎操作
                  </p>
                )}
                {addressChecked && addressRisk === "dangerous" && (
                  <p className="text-xs text-[#ef4444] mt-2 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                    该地址已被标记为诈骗地址，请勿转账
                  </p>
                )}
              </div>

              {/* Dangerous: AI block banner */}
              {addressChecked && addressRisk === "dangerous" ? (
                <div className="p-4 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#ef4444]/20 flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5 text-[#ef4444]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#ef4444] mb-1">AI 检测：该地址存在高风险，已阻止交易</p>
                      <p className="text-xs text-[#ef4444]/80 leading-relaxed">安全库记录显示此地址近期涉及多起钓鱼和欺诈活动。为保障您的资金安全，系统已强制拦截此次转账。</p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Amount title */}
                  <p className="text-xs text-on-surface-variant mt-6 mb-2">发送数量</p>
                  {/* Amount input card */}
                  <div className="bg-[#1a1720] border border-outline-variant rounded-3xl p-5 mb-4 flex flex-col items-center justify-center">
                  <div className="flex items-center gap-3 w-full">
                    <p className={`flex-1 min-w-0 text-[56px] font-semibold leading-none tabular-nums truncate ${!amount ? "text-[#2e2a38]" : "text-foreground"}`}>
                      {getDisplayAmount()}
                    </p>
                    <button onClick={() => setShowInUSD(v => !v)}
                      className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-high border border-outline-variant active:scale-95 transition-all">
                      <span className="text-sm font-semibold text-foreground">{getUnitLabel()}</span>
                      <ArrowUpDown className="w-4 h-4 text-on-surface-variant" />
                    </button>
                  </div>
                  <p className="text-sm text-on-surface-variant mt-3 self-start">{getSecondaryAmount()}</p>
                </div>
                </>
              )}
            </div>

            {/* Bottom section */}
            <div className="px-4 pb-6 shrink-0">
              {addressChecked && addressRisk === "dangerous" ? (
                <button onClick={handleBack}
                  className="w-full py-4 rounded-lg text-base font-semibold bg-surface-container-high border border-outline-variant text-foreground">
                  取消转帐
                </button>
              ) : (
                <>
                  {/* Available balance above keypad */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-on-surface-variant">
                      {selectedToken?.balance} {selectedToken?.symbol} 可用
                    </span>
                    <button
                      onClick={() => { if (selectedToken) setAmount(selectedToken.balance) }}
                      className="text-xs text-primary-container font-medium"
                    >
                      全部
                    </button>
                  </div>

                  {/* Keypad */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {["1","2","3","4","5","6","7","8","9",".","0","delete"].map((key) => (
                      <button key={key} onClick={() => handleKeyPress(key)}
                        className="h-13 py-3 rounded-[12px] bg-surface-container-high border border-outline-variant flex items-center justify-center text-[20px] font-medium text-foreground active:bg-surface-container-highest active:scale-95 transition-all">
                        {key === "delete" ? <Delete className="w-6 h-6 text-on-surface-variant" /> : key}
                      </button>
                    ))}
                  </div>

                  {/* CTA */}
                  <button onClick={handleAmountSubmit}
                    disabled={!amount || parseFloat(amount) <= 0}
                    className={`w-full py-4 rounded-lg text-base font-semibold transition-all ${amount && parseFloat(amount) > 0 ? "bg-primary-container text-[#340080]" : "bg-surface-container-highest text-on-surface-variant"}`}
                    style={amount && parseFloat(amount) > 0 ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : {}}>
                    继续
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── Step 4: AI Check ── */}
        {step === 4 && (
          <div className="flex flex-col h-[calc(100%-60px)] overflow-hidden">
            <div className="flex-1 flex flex-col items-center justify-between px-4 py-6 min-h-0">

              {/* Top: Status icon + label */}
              <div className="flex flex-col items-center">
                {aiResult === "checking" && (
                  <>
                    <div className="w-20 h-20 rounded-lg bg-primary-container glow-primary/10 flex items-center justify-center mb-3">
                      <Loader2 className="w-10 h-10 text-primary-container animate-spin" />
                    </div>
                    <p className="text-[18px] font-semibold text-primary-container">AI 检测中...</p>
                  </>
                )}
                {aiResult === "safe" && (
                  <>
                    <div className="w-20 h-20 rounded-lg bg-primary-container glow-primary/10 flex items-center justify-center mb-3">
                      <div className="w-14 h-14 rounded-lg border-2 border-primary-container flex items-center justify-center">
                        <Shield className="w-7 h-7 text-primary-container" />
                      </div>
                    </div>
                    <p className="text-[18px] font-semibold text-primary-container">正常交易</p>
                  </>
                )}
                {aiResult === "risky" && (
                  <>
                    <div className="w-20 h-20 rounded-lg bg-[#f59e0b]/10 flex items-center justify-center mb-3">
                      <div className="w-14 h-14 rounded-lg border-2 border-[#f59e0b] flex items-center justify-center">
                        <AlertTriangle className="w-7 h-7 text-[#f59e0b]" />
                      </div>
                    </div>
                    <p className="text-[18px] font-semibold text-[#f59e0b]">检测到风险</p>
                  </>
                )}
                {aiResult === "dangerous" && (
                  <>
                    <div className="w-20 h-20 rounded-lg bg-[#ef4444]/10 flex items-center justify-center mb-3">
                      <div className="w-14 h-14 rounded-lg border-2 border-[#ef4444] flex items-center justify-center">
                        <Shield className="w-7 h-7 text-[#ef4444]" />
                      </div>
                    </div>
                    <p className="text-[18px] font-semibold text-[#ef4444]">危险交易</p>
                  </>
                )}
              </div>

              {/* Middle: Risk banners + transaction summary */}
              <div className="w-full flex flex-col gap-3 my-4">
                {/* Risk detail banner — risky */}
                {aiResult === "risky" && (
                  <div className="w-full p-4 bg-[#f59e0b]/10 border border-[#f59e0b]/30 rounded-xl">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#f59e0b] mb-1">AI 发现该地址存在风险</p>
                        <p className="text-xs text-[#f59e0b]/80 leading-relaxed">该地址近期���可疑交易记录。继续转账将由您自行承担风险。</p>
                      </div>
                    </div>
                    <label className="flex items-center gap-2 mt-4 cursor-pointer">
                      <div onClick={() => setRiskAcknowledged(v => !v)}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${riskAcknowledged ? "bg-[#f59e0b] border-[#f59e0b]" : "border-[#f59e0b]/50"}`}>
                        {riskAcknowledged && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className="text-xs text-[#f59e0b]">我知晓风险，仍要继续</span>
                    </label>
                  </div>
                )}

                {/* Transaction Summary — no network fee */}
                <div className="w-full p-4 bg-surface-container-high border border-outline-variant rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-highest flex items-center justify-center shrink-0">
                      <ArrowUpDown className="w-5 h-5 text-on-surface-variant" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-on-surface-variant mb-1">你正在向</p>
                      <p className="text-sm font-medium text-foreground mb-1.5 truncate">{address}</p>
                      <p className="text-base font-semibold text-foreground">发送 {amount} {selectedToken?.symbol}</p>
                    </div>
                  </div>
                </div>

                {/* Dangerous reason banner */}
                {aiResult === "dangerous" && (
                  <div className="w-full p-4 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-xl">
                    <p className="text-sm font-semibold text-[#ef4444] mb-1.5">为什么危险？</p>
                    <p className="text-xs text-[#ef4444]/80 leading-relaxed">该交易存在高风险，检测到异常交易模式与已知诈骗高度吻合。</p>
                  </div>
                )}
              </div>

              {/* Bottom: Powered by label */}
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#494454]" />
                <span className="text-xs text-on-surface-variant">Omniporta AI 实时提供安全防护</span>
              </div>
            </div>

            <div className="px-4 pb-8 pt-2 shrink-0">
              {aiResult === "dangerous" ? (
                <button
                  onClick={handleBack}
                  className="w-full py-4 rounded-lg text-base font-semibold bg-primary-container glow-primary text-[#340080] btn-elevated"
                  >
                  返回修改
                </button>
              ) : (
                <button
                  onClick={handleConfirmSend}
                  disabled={aiResult === "checking" || (aiResult === "risky" && !riskAcknowledged)}
                  className={`w-full py-4 rounded-lg text-base font-semibold transition-all ${
                    aiResult === "safe" || (aiResult === "risky" && riskAcknowledged)
                      ? "bg-primary-container text-[#340080]"
                      : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                  style={aiResult === "safe" || (aiResult === "risky" && riskAcknowledged) ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : {}}>
                  确认发送
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Step 5: Success ── */}
        {step === 5 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 flex flex-col items-center px-4 py-10 overflow-auto">
              <div className="w-20 h-20 rounded-lg border-2 border-primary-container flex items-center justify-center mb-4" >
                <Check className="w-10 h-10 text-primary-container" />
              </div>
              <p className="text-[20px] font-semibold text-primary-container mb-6">转账成功</p>
              <p className="text-[40px] font-bold text-foreground mb-2">
                {amount} <span className="text-[24px] font-medium text-on-surface-variant">{selectedToken?.symbol}</span>
              </p>
              <button 
                onClick={() => setShowTxDetails(v => !v)}
                className="flex items-center gap-1 text-sm text-on-surface-variant mb-6"
              >
                点击查看详情
                <ChevronDown className={`w-4 h-4 transition-transform ${showTxDetails ? "rotate-180" : ""}`} />
              </button>
              
              {/* Expandable Transaction Details */}
              {showTxDetails && (
                <div className="w-full bg-surface-container-high border border-outline-variant rounded-xl p-4 space-y-4">
                  <div>
                    <p className="text-xs text-primary-container mb-2">发款地址 (From)</p>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground break-all leading-relaxed">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</p>
                      <button className="p-1.5 rounded-[6px] hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant" />
                  <div>
                    <p className="text-xs text-primary-container mb-2">收款地址 (To)</p>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground break-all leading-relaxed">0x3A12b456Eb7ab88b098defB751B7401B5f6d89123</p>
                      <button className="p-1.5 rounded-[6px] hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant" />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-on-surface-variant">交易时间</p>
                    <p className="text-sm font-medium text-foreground">2024-05-20 14:30:45</p>
                  </div>
                  <div className="border-t border-outline-variant" />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-on-surface-variant">网络手续费</p>
                    <p className="text-sm font-medium text-foreground">0.00042 ETH</p>
                  </div>
                </div>
              )}
            </div>
            <div className="px-4 pb-8 pt-4">
              <button onClick={onClose}
                className="w-full py-4 rounded-lg text-base font-semibold bg-primary-container glow-primary text-[#340080] btn-elevated"
                >
                完成
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
