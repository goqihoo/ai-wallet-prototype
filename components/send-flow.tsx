"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, Search, Clipboard, QrCode, Clock, Shield, ArrowUpDown, Check, Loader2, Delete, Wallet, AlertTriangle, XCircle, Copy, ChevronDown, ShieldCheck, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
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
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none">
        {/* Header */}
        <header className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant/30">
          {step > 1 && step < 5 ? (
            <button onClick={handleBack} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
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
                  <span className="text-sm text-foreground">粘贴地址</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-surface-container-high hover:bg-surface-container-highest active:scale-95 transition-all">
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
                继续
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
                <div className="flex items-start gap-4 flex-1">
                  <div className={`w-14 h-14 rounded-[14px] shrink-0 flex items-center justify-center ${addressChecked && addressRisk === "dangerous" ? "bg-[#ef4444]/20" : addressChecked && addressRisk === "risky" ? "bg-[#f59e0b]/20" : "bg-primary-container/20"}`}>
                    <Wallet className={`w-7 h-7 ${addressChecked && addressRisk === "dangerous" ? "text-[#ef4444]" : addressChecked && addressRisk === "risky" ? "text-[#f59e0b]" : "text-primary-container"}`} />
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
                  <p className="text-xs text-on-surface-variant mt-4 mb-2">发送数量</p>
                  {/* Amount input card */}
                  <div className="bg-surface-container-high rounded-2xl p-5 flex flex-col">
                    <div className="flex items-center gap-3 w-full">
                      <p className={`flex-1 min-w-0 text-[48px] font-semibold leading-none tabular-nums truncate ${!amount ? "text-on-surface-variant/30" : "text-foreground"}`}>
                        {getDisplayAmount()}
                      </p>
                      <button onClick={() => setShowInUSD(v => !v)}
                        className="shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-highest active:scale-95 transition-all">
                        <span className="text-sm font-semibold text-foreground">{getUnitLabel()}</span>
                        <ArrowUpDown className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                    <p className="text-sm text-on-surface-variant mt-2">{getSecondaryAmount()}</p>
                  </div>
                </>
              )}
            </div>

            {/* Bottom section */}
            <div className="px-4 pb-6 shrink-0">
              {addressChecked && addressRisk === "dangerous" ? (
                <button onClick={handleBack}
                  className="w-full py-4 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground">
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
                        className="h-13 py-3 rounded-2xl bg-surface-container-high flex items-center justify-center text-[20px] font-medium text-foreground active:bg-surface-container-highest active:scale-95 transition-all">
                        {key === "delete" ? <Delete className="w-6 h-6 text-on-surface-variant" /> : key}
                      </button>
                    ))}
                  </div>

                  {/* CTA */}
                  <button onClick={handleAmountSubmit}
                    disabled={!amount || parseFloat(amount) <= 0}
                    className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${amount && parseFloat(amount) > 0 ? "bg-primary-container glow-primary text-on-primary-container" : "bg-surface-container-highest text-on-surface-variant"}`}>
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
                    <p className="text-lg font-bold text-foreground mb-1">AI 安全检测中</p>
                    <p className="text-sm text-on-surface-variant">正在分析交易风险...</p>
                  </>
                )}
                {aiResult === "safe" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#22c55e]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#22c55e]/20 flex items-center justify-center">
                        <ShieldCheck className="w-7 h-7 text-[#22c55e]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">交易安全</p>
                    <p className="text-sm text-on-surface-variant">未检测到风险，可放心发送</p>
                  </>
                )}
                {aiResult === "risky" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#f59e0b]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#f59e0b]/20 flex items-center justify-center">
                        <AlertTriangle className="w-7 h-7 text-[#f59e0b]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">检测到风险</p>
                    <p className="text-sm text-on-surface-variant">请仔细核对后再操作</p>
                  </>
                )}
                {aiResult === "dangerous" && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#ef4444]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full bg-[#ef4444]/20 flex items-center justify-center">
                        <XCircle className="w-7 h-7 text-[#ef4444]" />
                      </div>
                    </div>
                    <p className="text-lg font-bold text-foreground mb-1">高危交易</p>
                    <p className="text-sm text-on-surface-variant">已阻止此交易</p>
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
                    <p className="text-xs text-on-surface-variant">发送金额</p>
                    <p className="text-xl font-bold text-foreground">{amount} {selectedToken?.symbol}</p>
                  </div>
                </div>
                <div className="h-px bg-outline-variant/30 mb-3" />
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs text-on-surface-variant shrink-0">收款地址</span>
                    <span className="text-xs text-foreground text-right break-all">{address}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-on-surface-variant">预估手续费</span>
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
                        <p className="text-sm font-semibold text-[#f59e0b] mb-1">收款地址存在风险</p>
                        <p className="text-xs text-[#f59e0b]/80 leading-relaxed">该地址近期有可疑交易记录，继续转账将由您自行承担风险。</p>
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
                    <span className="text-sm text-foreground">我已了解风险，仍要继续</span>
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
                        <p className="text-sm font-semibold text-[#ef4444] mb-1">收款地址高度危险</p>
                        <p className="text-xs text-[#ef4444]/80 leading-relaxed">检测到异常交易模式，与已知诈骗行为高度吻合。为保障您的资产安全，系统已自动拦截此交易。</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Powered Badge */}
              <div className="flex items-center justify-center gap-2 py-2">
                <Shield className="w-3.5 h-3.5 text-on-surface-variant/50" />
                <span className="text-[11px] text-on-surface-variant/70">Omniporta AI 实时安全防护</span>
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="px-5 pb-8 pt-3 shrink-0">
              {aiResult === "dangerous" ? (
                <button
                  onClick={handleBack}
                  className="w-full py-4 rounded-2xl text-base font-semibold bg-surface-container-high text-foreground">
                  返回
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
                  确认发送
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
                <div className="w-full bg-surface-container-high rounded-2xl p-4 space-y-3">
                  <div>
                    <p className="text-xs text-primary-container mb-2">发款地址 (From)</p>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-foreground break-words flex-1">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</p>
                      <button className="p-1.5 rounded-full hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div>
                    <p className="text-xs text-primary-container mb-2">收款地址 (To)</p>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs text-foreground break-words flex-1">0x3A12b456Eb7ab88b098defB751B7401B5f6d89123</p>
                      <button className="p-1.5 rounded-full hover:bg-surface-container-highest shrink-0">
                        <Copy className="w-4 h-4 text-on-surface-variant" />
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-on-surface-variant shrink-0">交易时间</p>
                    <p className="text-xs font-medium text-foreground">2024-05-20 14:30:45</p>
                  </div>
                  <div className="border-t border-outline-variant/30" />
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-on-surface-variant shrink-0">网络手续费</p>
                    <p className="text-xs font-medium text-foreground">0.00042 ETH</p>
                  </div>
                </div>
              )}
            </div>
            <div className="px-4 pb-8 pt-4 shrink-0">
              <button onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container">
                完成
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
