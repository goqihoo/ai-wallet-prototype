"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Check, Delete, Copy, Wallet, Search, ShieldCheck } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"

interface BuyFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

const presetAmounts = [10, 100, 200, 500]

// First 2 whitelist tokens as recommended, rest as popular
const allWhitelistTokens = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name:   t.name,
  logo:   t.logo,
  price:  t.priceNum,
}))
const recommendedTokens = allWhitelistTokens.slice(0, 2)
const popularTokens = allWhitelistTokens.slice(2)

const keypadKeys = [
  { key: "1", label: "" },
  { key: "2", label: "ABC" },
  { key: "3", label: "DEF" },
  { key: "4", label: "GHI" },
  { key: "5", label: "JKL" },
  { key: "6", label: "MNO" },
  { key: "7", label: "PQRS" },
  { key: "8", label: "TUV" },
  { key: "9", label: "WXYZ" },
  { key: ".", label: "" },
  { key: "0", label: "" },
  { key: "delete", label: "" },
]

export function BuyFlow({ open, onClose, preselectedToken }: BuyFlowProps) {
  const { t } = useTranslation()
  const allTokens = [...recommendedTokens, ...popularTokens]
  
  // If preselectedToken provided, skip step 1 (token selection)
  const initialToken = preselectedToken ? allTokens.find(t => t.symbol === preselectedToken) || null : null
  const initialStep = preselectedToken && initialToken ? 2 : 1
  
  const [step, setStep] = useState(initialStep)
  const [selectedToken, setSelectedToken] = useState<typeof recommendedTokens[0] | null>(initialToken)
  const [amount, setAmount] = useState("100")
  const [copied, setCopied] = useState(false)
  const [searchToken, setSearchToken] = useState("")

  useEffect(() => {
    if (open) {
      // When opening, initialize based on preselectedToken
      if (preselectedToken && initialToken) {
        setStep(2)
        setSelectedToken(initialToken)
      } else {
        setStep(1)
        setSelectedToken(null)
      }
      setAmount("100")
      setCopied(false)
      setSearchToken("")
    } else {
      // When closing, reset after transition
      setTimeout(() => {
        setStep(preselectedToken && initialToken ? 2 : 1)
        setSelectedToken(preselectedToken && initialToken ? initialToken : null)
        setAmount("100")
        setCopied(false)
        setSearchToken("")
      }, 300)
    }
  }, [open, preselectedToken, initialToken])
  const filteredPopular = popularTokens.filter(t =>
    t.name.toLowerCase().includes(searchToken.toLowerCase()) ||
    t.symbol.toLowerCase().includes(searchToken.toLowerCase())
  )

  const tokenPrice = selectedToken?.price || 3000
  const tokenAmount = amount ? (parseFloat(amount) / tokenPrice).toFixed(4) : "0"
  const orderNumber = "ETH-20231027-9876"
  const transactionTime = "2023-10-27 14:32:45"

  const handleKeyPress = (key: string) => {
    if (key === "delete") {
      setAmount(prev => prev.slice(0, -1) || "0")
    } else if (key === ".") {
      if (!amount.includes(".")) {
        setAmount(prev => (prev || "0") + ".")
      }
    } else {
      setAmount(prev => (prev === "0" ? key : prev + key))
    }
  }

  const handlePresetClick = (value: number) => {
    setAmount(value.toString())
  }

  const handleContinue = () => {
    if (step < 4) setStep(step + 1)
  }

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSelectToken = (token: typeof recommendedTokens[0]) => {
    setSelectedToken(token)
    setStep(2)
  }

  const getTitle = () => {
    if (step === 1) return t("buy.selectToken")
    if (step === 2) return `${t("buy.title")} ${selectedToken?.symbol || "ETH"}`
    if (step === 3) return t("buy.securePayment")
    return ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-[#15121b] rounded-t-[24px] p-0 border-0 outline-none flex flex-col" onOpenAutoFocus={(e) => e.preventDefault()}>

        {/* Shared header — system default close button on Sheet */}
        {step < 4 && (
          <header className="flex items-center gap-3 px-4 py-4 border-b border-[#2c2832] shrink-0">
            {step > 1 ? (
              <button onClick={() => setStep(step - 1)} className="p-1">
                <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-[17px] font-semibold text-[#e7e0ed] flex-1">{getTitle()}</h1>
          </header>
        )}

        {/* Step 1: Select Token */}
        {step === 1 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto px-4 py-4">
              {/* Search */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px] mb-5">
                <Search className="w-5 h-5 text-[#958ea0]" />
                <input
                  type="text"
                  placeholder={t("markets.searchPlaceholder")}
                  value={searchToken}
                  onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-1 bg-transparent text-[15px] text-[#e7e0ed] placeholder:text-[#958ea0] outline-none"
                />
              </div>

              {/* Recommended */}
              <div className="mb-5">
                <p className="text-[13px] text-[#958ea0] mb-3">推荐</p>
                <div className="grid grid-cols-2 gap-3">
                  {recommendedTokens.map((token, i) => (
                    <button
                      key={token.symbol}
                      onClick={() => handleSelectToken(token)}
                      className={`flex items-center gap-3 p-3 rounded-[14px] transition-all ${
                        i === 0
                          ? "bg-[#a078ff]/15 border-2 border-[#a078ff]"
                          : "bg-[#211e27] border border-[#2c2832] hover:border-[#494454]"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-[#211e27] shrink-0">
                        <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1">
                          <p className="text-[15px] font-medium text-[#e7e0ed]">{token.name}</p>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#a078ff] shrink-0" strokeWidth={2} />
                        </div>
                        <p className="text-[13px] text-[#958ea0]">{token.symbol}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular */}
              <div>
                <p className="text-[13px] text-[#958ea0] mb-3">热门</p>
                <div className="bg-[#211e27] border border-[#2c2832] rounded-[16px] overflow-hidden">
                  {filteredPopular.map((token, i) => (
                    <button
                      key={token.symbol}
                      onClick={() => handleSelectToken(token)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[#2c2832] transition-colors text-left ${
                        i < filteredPopular.length - 1 ? "border-b border-[#2c2832]" : ""
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-[#211e27] shrink-0">
                        <Image src={token.logo} alt={token.name} width={40} height={40} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-[15px] font-medium text-[#e7e0ed]">{token.name}</p>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#a078ff] shrink-0" strokeWidth={2} />
                        </div>
                        <p className="text-[13px] text-[#958ea0]">{token.symbol}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Input Amount */}
        {step === 2 && (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Top: Amount Display + Payment Channel */}
            <div className="px-4 pt-6">
              {/* Amount Display */}
              <div className="flex flex-col items-center mb-4">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-[40px] font-semibold text-[#958ea0]">$</span>
                  <span className="text-[48px] font-semibold text-[#e7e0ed] leading-none">{amount || "0"}</span>
                </div>
                <p className="text-[15px] text-[#958ea0]">{tokenAmount} {selectedToken?.symbol || "ETH"}</p>
              </div>

              {/* Payment Channel */}
              <div className="mb-4">
                <p className="text-[13px] text-[#958ea0] mb-2">支付渠道</p>
                <button className="w-full flex items-center justify-between p-3 bg-[#211e27] border border-[#2c2832] rounded-[14px]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[9px] bg-[#a078ff]/20 flex items-center justify-center">
                      <Wallet className="w-4 h-4 text-[#a078ff]" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-medium text-[#e7e0ed]">MoonPay</span>
                      <span className="text-[11px] text-[#a078ff] bg-[#a078ff]/10 px-2 py-0.5 rounded-full">最佳汇率</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#494454]" />
                </button>
              </div>
            </div>

            {/* Middle spacer */}
            <div className="flex-1" />

            {/* Bottom: Preset + Keypad + CTA */}
            <div className="px-4">
              {/* Preset Amounts */}
              <div className="flex gap-2 mb-4">
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => handlePresetClick(preset)}
                    className={`flex-1 py-2 rounded-full text-[14px] font-medium transition-all ${
                      amount === preset.toString()
                        ? "bg-[#a078ff] text-[#340080]"
                        : "bg-[#211e27] border border-[#2c2832] text-[#e7e0ed]"
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-1.5 mb-4">
                {keypadKeys.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className="h-12 rounded-[12px] bg-[#211e27] border border-[#2c2832] flex flex-col items-center justify-center active:bg-[#2c2832] active:scale-95 transition-all"
                  >
                    {key === "delete" ? (
                      <Delete className="w-5 h-5 text-[#958ea0]" />
                    ) : (
                      <>
                        <span className="text-[19px] font-medium text-[#e7e0ed] leading-tight">{key}</span>
                        {label && <span className="text-[9px] text-[#958ea0] leading-none">{label}</span>}
                      </>
                    )}
                  </button>
                ))}
              </div>

              {/* CTA */}
              <div className="pb-6">
                <button
                  onClick={handleContinue}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className={`w-full py-4 rounded-[8px] text-[16px] font-semibold transition-all ${
                    amount && parseFloat(amount) > 0
                      ? "bg-[#a078ff] text-[#340080]"
                      : "bg-[#2c2832] text-[#958ea0]"
                  }`}
                  style={amount && parseFloat(amount) > 0 ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : {}}
                >
                  继续
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Third-party Payment (MoonPay simulation) */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 flex flex-col px-4 py-5 overflow-auto">

              {/* MoonPay branding */}
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-[8px] bg-[#a078ff]/20 flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-[#a078ff]" />
                </div>
                <span className="text-[15px] font-semibold text-[#e7e0ed]">MoonPay</span>
                <span className="ml-auto text-[12px] text-[#22c55e] bg-[#22c55e]/10 px-2 py-0.5 rounded-full">SSL 加密</span>
              </div>

              {/* Order summary */}
              <div className="bg-[#211e27] border border-[#2c2832] rounded-[16px] p-4 mb-4">
                <p className="text-[12px] text-[#958ea0] mb-3">订单摘要</p>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[14px] text-[#cbc3d7]">购买数量</span>
                  <span className="text-[15px] font-semibold text-[#e7e0ed]">{tokenAmount} {selectedToken?.symbol || "ETH"}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[14px] text-[#cbc3d7]">支付金额</span>
                  <span className="text-[15px] font-semibold text-[#e7e0ed]">${amount}.00</span>
                </div>
                <div className="border-t border-[#2c2832] my-3" />
                <div className="flex items-center justify-between">
                  <span className="text-[14px] text-[#cbc3d7]">手续费</span>
                  <span className="text-[14px] text-[#958ea0]">~$2.00</span>
                </div>
              </div>

              {/* Card input simulation */}
              <div className="mb-4">
                <p className="text-[12px] text-[#958ea0] mb-2">卡号</p>
                <div className="flex items-center gap-3 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px]">
                  <div className="flex gap-1">
                    {[0,1,2,3].map(i => (
                      <div key={i} className="flex gap-0.5">
                        {[0,1,2,3].map(j => (
                          <div key={j} className="w-1.5 h-1.5 rounded-full bg-[#494454]" />
                        ))}
                        {i < 3 && <div className="w-2" />}
                      </div>
                    ))}
                  </div>
                  <span className="ml-auto text-[13px] text-[#494454]">•••• 4242</span>
                </div>
              </div>

              <div className="flex gap-3 mb-5">
                <div className="flex-1">
                  <p className="text-[12px] text-[#958ea0] mb-2">有效期</p>
                  <div className="px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px]">
                    <span className="text-[14px] text-[#494454]">MM / YY</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-[12px] text-[#958ea0] mb-2">CVV</p>
                  <div className="px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px]">
                    <span className="text-[14px] text-[#494454]">•••</span>
                  </div>
                </div>
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2 px-3 py-2.5 bg-[#a078ff]/8 border border-[#a078ff]/20 rounded-[10px]">
                <Wallet className="w-4 h-4 text-[#a078ff] shrink-0" />
                <p className="text-[12px] text-[#a078ff]/80 leading-relaxed">您的支付信息通过 256 位 SSL 加密保护，MoonPay 持有合���金融牌照</p>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-3 shrink-0">
              <button
                onClick={handleContinue}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
              >
                确认支付 ${amount}.00
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="flex flex-col flex-1 min-h-0 bg-[#15121b]">

            <div className="flex-1 flex flex-col items-center px-4 py-8">
              {/* Success Icon */}
              <div className="w-16 h-16 rounded-full bg-[#22c55e]/20 flex items-center justify-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#22c55e]/30 flex items-center justify-center">
                  <Check className="w-6 h-6 text-[#22c55e]" />
                </div>
              </div>

              <h2 className="text-[22px] font-semibold text-[#e7e0ed] mb-2">购买成功</h2>
              <p className="text-[14px] text-[#958ea0] mb-8">您已成功购买 {selectedToken?.symbol || "ETH"}，资产已存入您的钱包</p>

              {/* Receipt Card */}
              <div className="w-full bg-[#211e27] border border-[#2c2832] rounded-[20px] p-5">
                {/* Amount Received */}
                <div className="text-center pb-5 border-b border-[#2c2832]">
                  <p className="text-[13px] text-[#958ea0] mb-2">获得数量</p>
                  <p className="text-[32px] font-bold text-[#e7e0ed]">
                    +{tokenAmount} <span className="text-[18px] font-medium text-[#958ea0]">{selectedToken?.symbol || "ETH"}</span>
                  </p>
                </div>

                {/* Details */}
                <div className="pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-[#958ea0]">支付法币</span>
                    <span className="text-[15px] font-medium text-[#e7e0ed]">${amount}.00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-[#958ea0]">订单编号</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-medium text-[#e7e0ed]">{orderNumber}</span>
                      <button onClick={handleCopyOrder} className="p-1 rounded hover:bg-[#2c2832]">
                        <Copy className={`w-4 h-4 ${copied ? "text-[#22c55e]" : "text-[#958ea0]"}`} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-[#958ea0]">交易时间</span>
                    <span className="text-[15px] font-medium text-[#e7e0ed]">{transactionTime}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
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
