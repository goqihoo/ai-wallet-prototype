"use client"

import { useState, useEffect } from "react"
import { X, ChevronLeft, ChevronRight, Check, Delete, Copy, Wallet } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface BuyFlowProps {
  open: boolean
  onClose: () => void
}

const presetAmounts = [10, 100, 200, 500]
const ethPrice = 3000 // Mock ETH price in USD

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

export function BuyFlow({ open, onClose }: BuyFlowProps) {
  const [step, setStep] = useState(1)
  const [amount, setAmount] = useState("100")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1)
        setAmount("100")
        setCopied(false)
      }, 300)
    }
  }, [open])

  const ethAmount = amount ? (parseFloat(amount) / ethPrice).toFixed(4) : "0"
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
    if (step < 3) setStep(step + 1)
  }

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getTitle = () => {
    if (step === 1) return "购买 ETH"
    if (step === 2) return ""
    return ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-[#15121b] rounded-t-[24px] p-0 border-0 outline-none">
        
        {/* Step 1: Input Amount */}
        {step === 1 && (
          <div className="flex flex-col h-full">
            {/* Header — left is empty placeholder, right is the only close button */}
            <header className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
              <div className="w-8" />
              <h1 className="text-[17px] font-semibold text-[#e7e0ed]">{getTitle()}</h1>
              <button onClick={onClose} className="p-1">
                <X className="w-6 h-6 text-[#e7e0ed]" />
              </button>
            </header>

            <div className="flex-1 flex flex-col px-4 py-4 min-h-0">
              {/* Amount Display */}
              <div className="flex flex-col items-center mb-4">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-[40px] font-semibold text-[#958ea0]">$</span>
                  <span className="text-[48px] font-semibold text-[#e7e0ed] leading-none">{amount || "0"}</span>
                </div>
                <p className="text-[15px] text-[#958ea0]">{ethAmount} ETH</p>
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
              <div className="grid grid-cols-3 gap-1.5">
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
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-3 shrink-0">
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
        )}

        {/* Step 2: Third-party Payment */}
        {step === 2 && (
          <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <header className="flex items-center justify-end px-4 py-4 border-b border-[#e5e5e5]">
              <button onClick={onClose} className="p-1">
                <X className="w-6 h-6 text-[#333]" />
              </button>
            </header>

            <div className="flex-1 flex flex-col items-center justify-center px-8">
              <p className="text-[16px] text-[#999] text-center leading-relaxed">
                第三方支付平台<br />的操作页面<br />及流程
              </p>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleContinue}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
              >
                继续
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="flex flex-col h-full bg-[#15121b]">
            {/* Header spacer */}
            <div className="h-4" />

            <div className="flex-1 flex flex-col items-center px-4 py-8">
              {/* Success Icon */}
              <div className="w-16 h-16 rounded-full bg-[#22c55e]/20 flex items-center justify-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[#22c55e]/30 flex items-center justify-center">
                  <Check className="w-6 h-6 text-[#22c55e]" />
                </div>
              </div>

              <h2 className="text-[22px] font-semibold text-[#e7e0ed] mb-2">购买成功</h2>
              <p className="text-[14px] text-[#958ea0] mb-8">您已成功购买 ETH，资产已存入您的钱包</p>

              {/* Receipt Card */}
              <div className="w-full bg-[#211e27] border border-[#2c2832] rounded-[20px] p-5">
                {/* Amount Received */}
                <div className="text-center pb-5 border-b border-[#2c2832]">
                  <p className="text-[13px] text-[#958ea0] mb-2">获得数量</p>
                  <p className="text-[32px] font-bold text-[#e7e0ed]">
                    +{ethAmount} <span className="text-[18px] font-medium text-[#958ea0]">ETH</span>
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
