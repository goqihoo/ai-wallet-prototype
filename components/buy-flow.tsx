"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Check, Copy, Wallet, X, ShieldCheck } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { AmountInput } from "@/components/amount-input"
import { TokenSelectContent } from "@/components/token-select-sheet"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { useCurrency, EXCHANGE_RATES } from "@/lib/currency-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { useWallet } from "@/lib/wallet-context"

interface BuyFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

const presetAmounts = [50, 100, 500, 1000]

// First 2 whitelist tokens as recommended, rest as popular
const allWhitelistTokens = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name:   t.name,
  logo:   t.logo,
  price:  t.priceNum,
}))
const recommendedTokens = allWhitelistTokens.slice(0, 2)
const popularTokens = allWhitelistTokens.slice(2)

export function BuyFlow({ open, onClose, preselectedToken }: BuyFlowProps) {
  const { t } = useTranslation()
  const { currency, formatCurrency, getCurrencySymbol, convertFromUSD } = useCurrency()
  const { buyToken } = useWallet()
  const allTokens = [...recommendedTokens, ...popularTokens]
  
  // If preselectedToken provided, skip step 1 (token selection)
  const initialToken = preselectedToken ? allTokens.find(t => t.symbol === preselectedToken) || null : null
  const initialStep = preselectedToken && initialToken ? 2 : 1
  
  const [step, setStep] = useState(initialStep)
  const [selectedToken, setSelectedToken] = useState<typeof recommendedTokens[0] | null>(initialToken)
  const [amount, setAmount] = useState("100")
  const [showInFiat, setShowInFiat] = useState(true)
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
  // Convert local currency amount to USD first, then calculate token amount
  const amountInUSD = amount ? parseFloat(amount) / (EXCHANGE_RATES[currency] || 1) : 0
  const tokenAmountRaw = amountInUSD > 0 ? amountInUSD / tokenPrice : 0
  const tokenAmount = tokenAmountRaw > 0 ? (tokenAmountRaw >= 1 ? tokenAmountRaw.toFixed(2) : tokenAmountRaw.toFixed(4)) : "0"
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

  const handlePresetClick = (value: string) => {
    setAmount(value)
  }

  const handleContinue = () => {
    if (step < 4) {
      // When moving from step 3 to step 4 (success), call buyToken
      if (step === 3 && selectedToken) {
        const tokenAmountNum = parseFloat(tokenAmount)
        // amount is in local currency — convert to USD for storage
        const usdAmount = parseFloat(amount) / (EXCHANGE_RATES[currency] || 1)
        buyToken(
          selectedToken.symbol,
          selectedToken.name,
          selectedToken.logo,
          tokenAmountNum,
          selectedToken.price,
          0,
          usdAmount
        )
      }
      setStep(step + 1)
    }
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
    if (step === 4) return t("buy.buySuccess")
    return ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col" onOpenAutoFocus={(e) => e.preventDefault()}>

        {/* Shared header — system default close button on Sheet */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          {step > 1 && step < 4 ? (
            <button onClick={() => setStep(step - 1)} className="p-1">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">{getTitle()}</h1>
          <button onClick={onClose} className="p-1">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Step 1: Select Token — uses shared TokenSelectContent (no nested Sheet) */}
        {step === 1 && (
          <TokenSelectContent
            onSelect={(token) => {
              const found = allTokens.find(t => t.symbol === token.symbol)
              if (found) handleSelectToken(found)
            }}
            onClose={() => {}} // Don't close the sheet when selecting, handleSelectToken advances to step 2
            tokens={allTokens.map(t => ({ ...t, verified: true }))}
            selectedSymbol={selectedToken?.symbol}
            recommendedCount={2}
            search={searchToken}
            onSearchChange={setSearchToken}
          />
        )}

        {/* Step 2: Input Amount */}
        {step === 2 && (
          <div className="flex flex-col flex-1 px-4 pt-5 pb-6 min-h-0">
            {/* Amount Input Card */}
            <div className="mb-5">
              <AmountInput
                amount={amount}
                displayAmount={showInFiat ? `${getCurrencySymbol()}${parseFloat(amount).toLocaleString('en-US', { maximumFractionDigits: 2 })}` : `${parseFloat(amount).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${selectedToken?.symbol || "ETH"}`}
                secondaryAmount={showInFiat ? `≈ ${tokenAmount} ${selectedToken?.symbol || "ETH"}` : `≈ ${getCurrencySymbol()}${(parseFloat(amount) * (EXCHANGE_RATES[currency] || 1) / (showInFiat ? 1 : selectedToken?.price || 1)).toFixed(2)}`}
                unitLabel={showInFiat ? getCurrencySymbol() : selectedToken?.symbol || "ETH"}
                onKeyPress={handleKeyPress}
                onToggleUnit={() => { setShowInFiat(v => !v); setAmount("100") }}
                showToggle={true}
                hideAvailableBalance={true}
                showKeypad={false}
                size="large"
                t={t}
              />
            </div>

            {/* Payment Channel */}
            <div className="mb-5">
              <p className="text-xs text-on-surface-variant mb-2">{t("buy.paymentChannel")}</p>
              <button className="w-full flex items-center justify-between p-3 bg-surface-container-high hover:bg-surface-container-highest rounded-2xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-primary-container" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">MoonPay</span>
                    <span className="text-[11px] text-primary-container bg-primary-container/10 px-2 py-0.5 rounded-lg">{t("buy.recommended")}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant" />
              </button>
            </div>

            {/* Presets + Keypad */}
            <div className="flex-1 flex flex-col gap-3 min-h-0">
              <div className="flex gap-2">
                {presetAmounts.map((preset) => {
                  const convertedAmount = convertFromUSD(preset)
                  return (
                    <button
                      key={preset}
                      onClick={() => handlePresetClick(convertedAmount.toString())}
                      className={`flex-1 py-2 rounded-2xl text-sm font-medium transition-all ${
                        parseFloat(amount) === convertedAmount
                          ? "bg-primary-container text-on-primary-container"
                          : "bg-surface-container-high text-foreground"
                      }`}
                    >
                      {getCurrencySymbol()}{convertedAmount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </button>
                  )
                })}
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "delete"].map((key) => (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className="h-11 rounded-xl bg-surface-container-high flex items-center justify-center active:bg-surface-container-highest active:scale-95 transition-all"
                  >
                    {key === "delete"
                      ? <X className="w-4 h-4 text-on-surface-variant" />
                      : <span className="text-lg font-semibold text-foreground">{key}</span>
                    }
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={handleContinue}
              disabled={!amount || parseFloat(amount) <= 0}
              className={`w-full py-4 rounded-2xl text-base font-semibold transition-all mt-4 ${
                amount && parseFloat(amount) > 0
                  ? "bg-primary-container glow-primary text-on-primary-container"
                  : "bg-surface-container-highest text-on-surface-variant"
              }`}
            >
              {t("common.continue")}
            </button>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0 px-4 py-5">
            {/* Estimated receive card */}
            <div className="flex flex-col items-center text-center mb-6 py-4">
              <p className="text-sm text-on-surface-variant mb-2">{t("buy.estimatedReceive")}</p>
              <p className="text-[48px] font-bold text-primary-container mb-1">
                {tokenAmount}
              </p>
              <p className="text-base font-medium text-foreground">{selectedToken?.symbol || "ETH"}</p>
            </div>

            {/* Exchange rate */}
            <div className="text-center mb-6">
              <span className="text-xs text-on-surface-variant bg-surface-container-high px-3 py-1.5 rounded-full inline-block">
                1 {selectedToken?.symbol || "ETH"} = {formatCurrency(selectedToken?.price || 1)}
              </span>
            </div>

            {/* Order Summary Card */}
            <div className="bg-surface-container-high rounded-2xl p-4 mb-6 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                <span className="text-sm text-on-surface-variant">{t("buy.payAmount")}</span>
                <span className="text-sm font-semibold text-foreground">{formatCurrency(parseFloat(amount))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("buy.networkFee")}</span>
                <span className="text-sm font-semibold text-foreground">$0.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("buy.maxSlippage")}</span>
                <span className="text-sm font-semibold text-foreground">0.5%</span>
              </div>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* CTA */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleContinue}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container"
              >
                {t("buy.confirmPayment")} {formatCurrency(parseFloat(amount))}
              </button>
              <button
                onClick={() => setStep(2)}
                className="w-full py-3 rounded-2xl text-base font-semibold text-foreground hover:bg-surface-container-high transition-colors"
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="flex flex-col flex-1 min-h-0 bg-background">
            <div className="flex-1 flex flex-col items-center justify-center px-5 py-6 overflow-y-auto">

              {/* Success icon with token badge */}
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center">
                  <Check className="w-10 h-10 text-primary-container" strokeWidth={2.5} />
                </div>
                {selectedToken && (
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-2 border-background overflow-hidden">
                    <Image src={selectedToken.logo} alt={selectedToken.symbol} width={32} height={32} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Amount */}
              <p className="text-4xl font-bold text-foreground">
                +{tokenAmount} {selectedToken?.symbol || "ETH"}
              </p>
              <p className="text-sm text-on-surface-variant mt-1">≈ {formatCurrency(parseFloat(amount))}</p>

              {/* Receipt card */}
              <div className="w-full bg-surface-container-high rounded-2xl p-4 mt-8 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("buy.paymentChannel")}</span>
                  <span className="text-sm font-medium text-foreground">MoonPay</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("buy.txTime")}</span>
                  <span className="text-sm font-medium text-foreground">{transactionTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("buy.orderNumber")}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-foreground truncate max-w-[120px]">{orderNumber}</span>
                    <button
                      onClick={handleCopyOrder}
                      className="shrink-0 p-1 rounded-lg hover:bg-surface-container-highest transition-colors"
                    >
                      <Copy className={`w-3.5 h-3.5 ${copied ? "text-primary-container" : "text-on-surface-variant"}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-5 pb-8 pt-3 shrink-0">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container active:scale-[0.98] transition-all"
              >
                {t("common.done")}
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
