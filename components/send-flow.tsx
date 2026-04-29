"use client"

import { useState, useEffect } from "react"
import { X, ChevronLeft, Search, Clipboard, QrCode, Clock, Shield, ArrowUpDown, Check, Loader2, Delete } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface SendFlowProps {
  open: boolean
  onClose: () => void
}

const tokens = [
  { symbol: "ETH", name: "Ethereum", balance: "2.45", value: "$5,820.40", color: "#627eea" },
  { symbol: "USDT", name: "Tether", balance: "1,250.00", value: "$1,250.00", color: "#26a17b" },
  { symbol: "USDC", name: "USD Coin", balance: "420.50", value: "$420.50", color: "#2775ca" },
  { symbol: "BNB", name: "Binance Coin", balance: "12.80", value: "$3,840.00", color: "#f3ba2f" },
  { symbol: "SOL", name: "Solana", balance: "85.20", value: "$9,200.00", color: "#9945ff" },
  { symbol: "ADA", name: "Cardano", balance: "1,500.00", value: "$675.00", color: "#0033ad" },
]

const contacts = [
  { name: "王小明 (Binance)", address: "0x742d...f44e1A", avatar: "👤" },
  { name: "风险地址（测试）", address: "0x123f...c2ac2A", avatar: "🏠" },
  { name: "危险地址 (测试)", address: "0x8626...11993A", avatar: "🏢" },
]

export function SendFlow({ open, onClose }: SendFlowProps) {
  const [step, setStep] = useState(1)
  const [selectedToken, setSelectedToken] = useState<typeof tokens[0] | null>(null)
  const [address, setAddress] = useState("")
  const [amount, setAmount] = useState("")
  const [searchToken, setSearchToken] = useState("")
  const [aiChecking, setAiChecking] = useState(false)
  const [aiResult, setAiResult] = useState<"safe" | "checking" | null>(null)

  // Reset state when closed
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(1)
        setSelectedToken(null)
        setAddress("")
        setAmount("")
        setSearchToken("")
        setAiChecking(false)
        setAiResult(null)
      }, 300)
    }
  }, [open])

  const handleSelectToken = (token: typeof tokens[0]) => {
    setSelectedToken(token)
    setStep(2)
  }

  const handleAddressSubmit = () => {
    if (address.length > 0) {
      setStep(3)
    }
  }

  const handleAmountSubmit = () => {
    if (amount.length > 0 && parseFloat(amount) > 0) {
      setStep(4)
      setAiChecking(true)
      setAiResult("checking")
      // Simulate AI check
      setTimeout(() => {
        setAiChecking(false)
        setAiResult("safe")
      }, 2000)
    }
  }

  const handleConfirmSend = () => {
    setStep(5)
  }

  const handleKeyPress = (key: string) => {
    if (key === "delete") {
      setAmount(prev => prev.slice(0, -1))
    } else if (key === ".") {
      if (!amount.includes(".")) {
        setAmount(prev => prev + key)
      }
    } else {
      setAmount(prev => prev + key)
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
      if (step === 4) {
        setAiChecking(false)
        setAiResult(null)
      }
    }
  }

  const filteredTokens = tokens.filter(t => 
    t.name.toLowerCase().includes(searchToken.toLowerCase()) ||
    t.symbol.toLowerCase().includes(searchToken.toLowerCase())
  )

  const getTitle = () => {
    if (step === 1) return "选择代币"
    return `${selectedToken?.symbol || ""} 转帐`
  }

  const usdValue = selectedToken && amount 
    ? `≈ $${(parseFloat(amount || "0") * parseFloat(selectedToken.value.replace(/[$,]/g, "")) / parseFloat(selectedToken.balance.replace(/,/g, ""))).toFixed(2)}`
    : "≈ $0.00"

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent 
        side="bottom" 
        className="h-[92vh] bg-[#ffffff] rounded-t-[24px] p-0 border-0"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-[#f0f0f0]">
          {step > 1 ? (
            <button onClick={handleBack} className="p-1">
              <ChevronLeft className="w-6 h-6 text-[#1a1a1a]" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-[17px] font-semibold text-[#1a1a1a]">{getTitle()}</h1>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-[#1a1a1a]" />
          </button>
        </header>

        {/* Step 1: Select Token */}
        {step === 1 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            {/* Search */}
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 px-4 py-3 bg-[#f5f5f5] rounded-[12px]">
                <Search className="w-5 h-5 text-[#999]" />
                <input
                  type="text"
                  placeholder="搜索代币名称"
                  value={searchToken}
                  onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-1 bg-transparent text-[15px] text-[#1a1a1a] placeholder:text-[#999] outline-none"
                />
              </div>
            </div>

            {/* Token List */}
            <div className="flex-1 overflow-auto px-4">
              {filteredTokens.map((token) => (
                <button
                  key={token.symbol}
                  onClick={() => handleSelectToken(token)}
                  className={`w-full flex items-center gap-3 p-4 rounded-[16px] mb-2 transition-all ${
                    selectedToken?.symbol === token.symbol 
                      ? "bg-[#f8f5ff] border-2 border-[#a078ff]" 
                      : "hover:bg-[#f5f5f5] border-2 border-transparent"
                  }`}
                >
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-[14px] font-bold"
                    style={{ backgroundColor: token.color }}
                  >
                    {token.symbol.slice(0, 1)}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-[16px] font-medium text-[#1a1a1a]">{token.name}</p>
                    <p className="text-[14px] text-[#999]">{token.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[16px] font-medium text-[#1a1a1a]">{token.balance}</p>
                    <p className="text-[14px] text-[#999]">{token.value}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Input Address */}
        {step === 2 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 overflow-auto px-4 py-4">
              {/* Address Input */}
              <div className="flex items-center gap-2 px-4 py-3 bg-[#f5f5f5] rounded-[12px] mb-3">
                <Search className="w-5 h-5 text-[#999]" />
                <input
                  type="text"
                  placeholder="输入或粘贴钱包地址"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 bg-transparent text-[15px] text-[#1a1a1a] placeholder:text-[#999] outline-none"
                />
              </div>

              {/* Quick Actions */}
              <div className="flex gap-3 mb-6">
                <button 
                  onClick={() => setAddress("0x7a59...8F1A92")}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-[#e5e5e5]"
                >
                  <Clipboard className="w-4 h-4 text-[#666]" />
                  <span className="text-[14px] text-[#1a1a1a]">粘贴地址</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-[#e5e5e5]">
                  <QrCode className="w-4 h-4 text-[#666]" />
                  <span className="text-[14px] text-[#1a1a1a]">扫码识别</span>
                </button>
              </div>

              {/* Frequent Contacts */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-[#999]" />
                  <span className="text-[14px] text-[#999]">常用联系人</span>
                </div>
                {contacts.map((contact, i) => (
                  <button
                    key={i}
                    onClick={() => setAddress(contact.address)}
                    className="w-full flex items-center gap-3 p-3 rounded-[12px] hover:bg-[#f5f5f5] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#f0f0f0] flex items-center justify-center text-[18px]">
                      {contact.avatar}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[15px] font-medium text-[#1a1a1a]">{contact.name}</p>
                      <p className="text-[13px] text-[#999]">{contact.address}</p>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-[#ccc] rotate-180" />
                  </button>
                ))}
              </div>

              {/* Security Tip */}
              <div className="flex gap-3 p-4 bg-[#f8f5ff] rounded-[16px]">
                <div className="w-10 h-10 rounded-full bg-[#a078ff]/20 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-[#a078ff]" />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-[#1a1a1a] mb-1">安全支付提示</p>
                  <p className="text-[13px] text-[#666] leading-relaxed">
                    转账前请务必仔细核对收款地址。Omniporta AI 会在下一步自动为您检交易安全性。
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleAddressSubmit}
                disabled={!address}
                className={`w-full py-4 rounded-[12px] text-[16px] font-semibold transition-all ${
                  address 
                    ? "bg-[#a078ff] text-white" 
                    : "bg-[#e5e5e5] text-[#999]"
                }`}
              >
                继续
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Input Amount */}
        {step === 3 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 px-4 py-4">
              {/* Recipient Card */}
              <div className="p-4 bg-[#f5f5f5] rounded-[16px] mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] text-[#999]">收款方地址</span>
                  <div className="flex items-center gap-1 text-[#22c55e]">
                    <Shield className="w-4 h-4" />
                    <span className="text-[13px]">未发现风险</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[8px] bg-[#a078ff]/20 flex items-center justify-center">
                    <Clipboard className="w-4 h-4 text-[#a078ff]" />
                  </div>
                  <span className="text-[15px] font-medium text-[#1a1a1a]">{address}</span>
                </div>
              </div>

              {/* Amount Input */}
              <div className="flex items-center justify-center gap-3 mb-2">
                <div className="text-center">
                  <p className="text-[48px] font-semibold text-[#1a1a1a] leading-none">
                    {amount || "0"}
                  </p>
                  <p className="text-[14px] text-[#999] mt-2">{usdValue}</p>
                </div>
                <button className="p-2">
                  <ArrowUpDown className="w-5 h-5 text-[#999]" />
                </button>
              </div>

              {/* Available Balance */}
              <div className="text-center mb-6 py-3 border-t border-[#f0f0f0]">
                <span className="text-[14px] text-[#999]">
                  {selectedToken?.balance} {selectedToken?.symbol} 可用
                </span>
              </div>

              {/* Number Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"].map((key) => (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className="h-14 rounded-[12px] bg-[#f5f5f5] flex items-center justify-center text-[20px] font-medium text-[#1a1a1a] active:bg-[#e5e5e5] transition-colors"
                  >
                    {key === "delete" ? <Delete className="w-6 h-6" /> : key}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleAmountSubmit}
                disabled={!amount || parseFloat(amount) <= 0}
                className={`w-full py-4 rounded-[12px] text-[16px] font-semibold transition-all ${
                  amount && parseFloat(amount) > 0
                    ? "bg-[#a078ff] text-white" 
                    : "bg-[#e5e5e5] text-[#999]"
                }`}
              >
                继续
              </button>
            </div>
          </div>
        )}

        {/* Step 4: AI Check */}
        {step === 4 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 flex flex-col items-center px-4 py-8">
              {/* AI Status */}
              <div className="flex flex-col items-center mb-8">
                {aiResult === "checking" ? (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#f8f5ff] flex items-center justify-center mb-4">
                      <Loader2 className="w-10 h-10 text-[#a078ff] animate-spin" />
                    </div>
                    <p className="text-[18px] font-semibold text-[#a078ff]">AI检测中...</p>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#f0fdf4] flex items-center justify-center mb-4">
                      <div className="w-12 h-12 rounded-full border-2 border-[#a078ff] flex items-center justify-center">
                        <Check className="w-6 h-6 text-[#a078ff]" />
                      </div>
                    </div>
                    <p className="text-[18px] font-semibold text-[#a078ff]">正常交易</p>
                  </>
                )}
              </div>

              {/* Transaction Summary */}
              <div className="w-full p-4 bg-[#f5f5f5] rounded-[16px] mb-auto">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                    <ArrowUpDown className="w-5 h-5 text-[#666]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] text-[#999] mb-1">你正在向</p>
                    <p className="text-[15px] font-medium text-[#1a1a1a] mb-2">{address}</p>
                    <p className="text-[17px] font-semibold text-[#1a1a1a]">
                      发送 {amount} {selectedToken?.symbol}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[#e5e5e5]">
                  <p className="text-[13px] text-[#999]">
                    网络手续费从你的 ETH 余额中扣除，约 $0.01
                  </p>
                </div>
              </div>

              {/* AI Footer */}
              <div className="flex items-center gap-2 mt-6">
                <div className="w-5 h-5 rounded-full border border-[#ccc] flex items-center justify-center">
                  <span className="text-[10px] text-[#999]">AI</span>
                </div>
                <span className="text-[13px] text-[#999]">Omniporta AI 实时提供安全防护</span>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleConfirmSend}
                disabled={aiResult !== "safe"}
                className={`w-full py-4 rounded-[12px] text-[16px] font-semibold transition-all ${
                  aiResult === "safe"
                    ? "bg-[#a078ff] text-white" 
                    : "bg-[#e5e5e5] text-[#999]"
                }`}
              >
                确认发送
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Success */}
        {step === 5 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            <div className="flex-1 flex flex-col items-center justify-center px-4">
              {/* Success Icon */}
              <div className="w-20 h-20 rounded-full border-2 border-[#a078ff] flex items-center justify-center mb-4">
                <Check className="w-10 h-10 text-[#a078ff]" />
              </div>
              <p className="text-[20px] font-semibold text-[#a078ff] mb-6">转账成功</p>

              {/* Amount */}
              <p className="text-[40px] font-bold text-[#1a1a1a] mb-2">
                {amount} <span className="text-[24px] font-medium text-[#999]">{selectedToken?.symbol}</span>
              </p>

              {/* View Details */}
              <button className="flex items-center gap-1 text-[14px] text-[#999]">
                点击查看详情
                <ChevronLeft className="w-4 h-4 rotate-[-90deg]" />
              </button>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-[12px] text-[16px] font-semibold bg-[#a078ff] text-white"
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
