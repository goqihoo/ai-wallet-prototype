"use client"

import { useState, useEffect } from "react"
import { X, ChevronLeft, Search, Clipboard, QrCode, Clock, Shield, ArrowUpDown, Check, Loader2, Delete, Wallet } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface SendFlowProps {
  open: boolean
  onClose: () => void
}

const tokens = [
  { symbol: "ETH", name: "Ethereum", balance: "2.45", value: "$5,820.40", price: 2375.67, color: "#627eea" },
  { symbol: "USDT", name: "Tether", balance: "1,250.00", value: "$1,250.00", price: 1, color: "#26a17b" },
  { symbol: "USDC", name: "USD Coin", balance: "420.50", value: "$420.50", price: 1, color: "#2775ca" },
  { symbol: "BNB", name: "Binance Coin", balance: "12.80", value: "$3,840.00", price: 300, color: "#f3ba2f" },
  { symbol: "SOL", name: "Solana", balance: "85.20", value: "$9,200.00", price: 108, color: "#9945ff" },
  { symbol: "ADA", name: "Cardano", balance: "1,500.00", value: "$675.00", price: 0.45, color: "#0033ad" },
]

const contacts = [
  { name: "王小明 (Binance)", address: "0x742d...f44e1A", avatar: "👤", safe: true },
  { name: "风险地址（测试）", address: "0x123f...c2ac2A", avatar: "🏠", safe: false },
  { name: "危险地址 (测试)", address: "0x8626...11993A", avatar: "🏢", safe: false },
]

export function SendFlow({ open, onClose }: SendFlowProps) {
  const [step, setStep] = useState(1)
  const [selectedToken, setSelectedToken] = useState<typeof tokens[0] | null>(null)
  const [address, setAddress] = useState("")
  const [amount, setAmount] = useState("")
  const [searchToken, setSearchToken] = useState("")
  const [aiChecking, setAiChecking] = useState(false)
  const [aiResult, setAiResult] = useState<"safe" | "checking" | null>(null)
  const [addressChecking, setAddressChecking] = useState(false)
  const [addressSafe, setAddressSafe] = useState(false)
  const [showInUSD, setShowInUSD] = useState(false)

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
        setAddressChecking(false)
        setAddressSafe(false)
        setShowInUSD(false)
      }, 300)
    }
  }, [open])

  // Simulate address checking when address changes
  useEffect(() => {
    if (address.length > 8) {
      setAddressChecking(true)
      setAddressSafe(false)
      const timer = setTimeout(() => {
        setAddressChecking(false)
        setAddressSafe(true)
      }, 1500)
      return () => clearTimeout(timer)
    } else {
      setAddressChecking(false)
      setAddressSafe(false)
    }
  }, [address])

  const handleSelectToken = (token: typeof tokens[0]) => {
    setSelectedToken(token)
    setStep(2)
  }

  const handleAddressSubmit = () => {
    if (address.length > 0 && addressSafe) {
      setStep(3)
    }
  }

  const handleAmountSubmit = () => {
    if (amount.length > 0 && parseFloat(amount) > 0) {
      setStep(4)
      setAiChecking(true)
      setAiResult("checking")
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

  const toggleUnit = () => {
    setShowInUSD(!showInUSD)
  }

  const filteredTokens = tokens.filter(t => 
    t.name.toLowerCase().includes(searchToken.toLowerCase()) ||
    t.symbol.toLowerCase().includes(searchToken.toLowerCase())
  )

  const getTitle = () => {
    if (step === 1) return "选择代币"
    return `${selectedToken?.symbol || ""} 转帐`
  }

  // Calculate display values based on unit toggle
  const getDisplayAmount = () => {
    if (!amount) return "0"
    if (showInUSD && selectedToken) {
      return (parseFloat(amount) * selectedToken.price).toFixed(2)
    }
    return amount
  }

  const getSecondaryAmount = () => {
    if (!amount || !selectedToken) return "≈ $0.00"
    if (showInUSD) {
      return `≈ ${(parseFloat(amount)).toFixed(4)} ${selectedToken.symbol}`
    }
    return `≈ $${(parseFloat(amount) * selectedToken.price).toFixed(2)}`
  }

  const getUnitLabel = () => {
    if (showInUSD) return "USDT"
    return selectedToken?.symbol || ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent 
        side="bottom" 
        className="h-[92vh] bg-[#15121b] rounded-t-[24px] p-0 border-0"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-[#2c2832]">
          {step > 1 ? (
            <button onClick={handleBack} className="p-1">
              <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
            </button>
          ) : (
            <button onClick={onClose} className="p-1">
              <X className="w-6 h-6 text-[#e7e0ed]" />
            </button>
          )}
          <h1 className="text-[17px] font-semibold text-[#e7e0ed]">{getTitle()}</h1>
          {step > 1 ? (
            <button onClick={onClose} className="p-1">
              <X className="w-6 h-6 text-[#e7e0ed]" />
            </button>
          ) : (
            <div className="w-8" />
          )}
        </header>

        {/* Step 1: Select Token */}
        {step === 1 && (
          <div className="flex flex-col h-[calc(100%-60px)]">
            {/* Search */}
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px]">
                <Search className="w-5 h-5 text-[#958ea0]" />
                <input
                  type="text"
                  placeholder="搜索代币名称"
                  value={searchToken}
                  onChange={(e) => setSearchToken(e.target.value)}
                  className="flex-1 bg-transparent text-[15px] text-[#e7e0ed] placeholder:text-[#958ea0] outline-none"
                />
              </div>
            </div>

            {/* Token List */}
            <div className="flex-1 overflow-auto px-4">
              {filteredTokens.map((token, index) => (
                <button
                  key={token.symbol}
                  onClick={() => handleSelectToken(token)}
                  className={`w-full flex items-center gap-3 p-4 rounded-[16px] mb-2 transition-all ${
                    index === 0
                      ? "bg-[#211e27] border-2 border-[#a078ff]" 
                      : "hover:bg-[#211e27] border-2 border-transparent"
                  }`}
                >
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-[14px] font-bold"
                    style={{ backgroundColor: token.color }}
                  >
                    {token.symbol.slice(0, 1)}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-[16px] font-medium text-[#e7e0ed]">{token.name}</p>
                    <p className="text-[14px] text-[#958ea0]">{token.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[16px] font-medium text-[#e7e0ed]">{token.balance}</p>
                    <p className="text-[14px] text-[#958ea0]">{token.value}</p>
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
              <div className="flex items-center gap-2 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[12px] mb-3">
                <Search className="w-5 h-5 text-[#958ea0]" />
                <input
                  type="text"
                  placeholder="输入或粘贴钱包地址"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 bg-transparent text-[15px] text-[#e7e0ed] placeholder:text-[#958ea0] outline-none"
                />
              </div>

              {/* Quick Actions */}
              <div className="flex gap-3 mb-6">
                <button 
                  onClick={() => setAddress("0x7a59...8F1A92")}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-[#2c2832] bg-[#211e27] active:scale-95 transition-transform"
                >
                  <Clipboard className="w-4 h-4 text-[#a078ff]" />
                  <span className="text-[14px] text-[#e7e0ed]">粘贴地址</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[12px] border border-[#2c2832] bg-[#211e27] active:scale-95 transition-transform">
                  <QrCode className="w-4 h-4 text-[#a078ff]" />
                  <span className="text-[14px] text-[#e7e0ed]">扫码识别</span>
                </button>
              </div>

              {/* Frequent Contacts */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-[#958ea0]" />
                  <span className="text-[14px] text-[#958ea0]">常用联系人</span>
                </div>
                {contacts.map((contact, i) => (
                  <button
                    key={i}
                    onClick={() => setAddress(contact.address)}
                    className="w-full flex items-center gap-3 p-3 rounded-[12px] hover:bg-[#211e27] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center text-[18px]">
                      {contact.avatar}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[15px] font-medium text-[#e7e0ed]">{contact.name}</p>
                      <p className="text-[13px] text-[#958ea0]">{contact.address}</p>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-[#494454] rotate-180" />
                  </button>
                ))}
              </div>

              {/* Security Tip */}
              <div className="flex gap-3 p-4 bg-[#211e27] border border-[#2c2832] rounded-[16px]">
                <div className="w-10 h-10 rounded-full bg-[#a078ff]/20 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-[#a078ff]" />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-[#e7e0ed] mb-1">安全支付提示</p>
                  <p className="text-[13px] text-[#958ea0] leading-relaxed">
                    转账前请务必仔细核对收款地址。Omniporta AI 会在下一步自动为您检交易安全性。
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleAddressSubmit}
                disabled={!address || !addressSafe}
                className={`w-full py-4 rounded-[8px] text-[16px] font-semibold transition-all ${
                  address && addressSafe
                    ? "bg-[#a078ff] text-[#340080]" 
                    : "bg-[#2c2832] text-[#958ea0]"
                }`}
                style={address && addressSafe ? { boxShadow: '0 0 20px rgba(160,120,255,0.30)' } : {}}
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
              {/* Recipient Card with scanning animation */}
              <div 
                className={`p-4 bg-[#211e27] rounded-[16px] mb-6 relative overflow-hidden transition-all ${
                  addressChecking ? "border-2 border-[#a078ff]" : "border border-[#2c2832]"
                }`}
              >
                {/* Scanning animation overlay */}
                {addressChecking && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#a078ff]/20 via-transparent to-transparent animate-pulse" />
                    <div 
                      className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#a078ff] to-transparent"
                      style={{
                        animation: 'scan 1.5s ease-in-out infinite',
                      }}
                    />
                  </div>
                )}
                <style jsx>{`
                  @keyframes scan {
                    0% { top: 0; opacity: 1; }
                    50% { top: 100%; opacity: 0.5; }
                    100% { top: 0; opacity: 1; }
                  }
                `}</style>
                
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] text-[#958ea0]">收款方地址</span>
                  {addressChecking ? (
                    <div className="flex items-center gap-1 text-[#a078ff]">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-[13px]">检测中...</span>
                    </div>
                  ) : addressSafe ? (
                    <div className="flex items-center gap-1 text-[#22c55e]">
                      <Shield className="w-4 h-4" />
                      <span className="text-[13px]">未发现风险</span>
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[8px] bg-[#a078ff]/20 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-[#a078ff]" />
                  </div>
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{address}</span>
                </div>
              </div>

              {/* Amount Input */}
              <div className="flex items-center justify-center gap-3 mb-2">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-[48px] font-semibold text-[#e7e0ed] leading-none">
                      {getDisplayAmount()}
                    </p>
                    <span className="text-[18px] text-[#958ea0] font-medium">{getUnitLabel()}</span>
                  </div>
                  <p className="text-[14px] text-[#958ea0] mt-2">{getSecondaryAmount()}</p>
                </div>
                <button 
                  onClick={toggleUnit}
                  className="p-2 rounded-[8px] hover:bg-[#211e27] active:scale-95 transition-all"
                >
                  <ArrowUpDown className="w-5 h-5 text-[#958ea0]" />
                </button>
              </div>

              {/* Available Balance */}
              <div className="text-center mb-6 py-3 border-t border-[#2c2832]">
                <span className="text-[14px] text-[#958ea0]">
                  {selectedToken?.balance} {selectedToken?.symbol} 可用
                </span>
              </div>

              {/* Number Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"].map((key) => (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className="h-14 rounded-[12px] bg-[#211e27] border border-[#2c2832] flex items-center justify-center text-[20px] font-medium text-[#e7e0ed] active:bg-[#2c2832] active:scale-95 transition-all"
                  >
                    {key === "delete" ? <Delete className="w-6 h-6 text-[#958ea0]" /> : key}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleAmountSubmit}
                disabled={!amount || parseFloat(amount) <= 0}
                className={`w-full py-4 rounded-[8px] text-[16px] font-semibold transition-all ${
                  amount && parseFloat(amount) > 0
                    ? "bg-[#a078ff] text-[#340080]" 
                    : "bg-[#2c2832] text-[#958ea0]"
                }`}
                style={amount && parseFloat(amount) > 0 ? { boxShadow: '0 0 20px rgba(160,120,255,0.30)' } : {}}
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
                    <div className="w-20 h-20 rounded-full bg-[#a078ff]/10 flex items-center justify-center mb-4">
                      <div className="w-16 h-16 rounded-full border-2 border-[#a078ff] border-t-transparent animate-spin" />
                    </div>
                    <p className="text-[18px] font-semibold text-[#a078ff]">AI检测中...</p>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-full bg-[#a078ff]/10 flex items-center justify-center mb-4">
                      <div className="w-14 h-14 rounded-full border-2 border-[#a078ff] flex items-center justify-center">
                        <Shield className="w-7 h-7 text-[#a078ff]" />
                      </div>
                    </div>
                    <p className="text-[18px] font-semibold text-[#a078ff]">正常交易</p>
                  </>
                )}
              </div>

              {/* Transaction Summary */}
              <div className="w-full p-4 bg-[#211e27] border border-[#2c2832] rounded-[16px] mb-auto">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                    <ArrowUpDown className="w-5 h-5 text-[#958ea0]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] text-[#958ea0] mb-1">你正在向</p>
                    <p className="text-[15px] font-medium text-[#e7e0ed] mb-2">{address}</p>
                    <p className="text-[17px] font-semibold text-[#e7e0ed]">
                      发送 {amount} {selectedToken?.symbol}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[#2c2832]">
                  <p className="text-[13px] text-[#a078ff]">
                    网络手续费从你的 ETH 余额中扣除，约 $0.01
                  </p>
                </div>
              </div>

              {/* AI Footer */}
              <div className="flex items-center gap-2 mt-6">
                <div className="w-5 h-5 rounded-full border border-[#494454] flex items-center justify-center">
                  <span className="text-[10px] text-[#958ea0]">AI</span>
                </div>
                <span className="text-[13px] text-[#958ea0]">Omniporta AI 实时提供安全防护</span>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={handleConfirmSend}
                disabled={aiResult !== "safe"}
                className={`w-full py-4 rounded-[8px] text-[16px] font-semibold transition-all ${
                  aiResult === "safe"
                    ? "bg-[#a078ff] text-[#340080]" 
                    : "bg-[#2c2832] text-[#958ea0]"
                }`}
                style={aiResult === "safe" ? { boxShadow: '0 0 20px rgba(160,120,255,0.30)' } : {}}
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
              <p className="text-[40px] font-bold text-[#e7e0ed] mb-2">
                {amount} <span className="text-[24px] font-medium text-[#958ea0]">{selectedToken?.symbol}</span>
              </p>

              {/* View Details */}
              <button className="flex items-center gap-1 text-[14px] text-[#958ea0]">
                点击查看详情
                <ChevronLeft className="w-4 h-4 rotate-[-90deg]" />
              </button>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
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
