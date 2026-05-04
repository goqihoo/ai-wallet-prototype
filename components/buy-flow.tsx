"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Copy, Wallet, ShieldCheck, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TokenSelectContent } from "@/components/token-select-sheet"
import { NumericKeypad } from "@/components/numeric-keypad"
import { TradeAmountDisplay } from "@/components/trade-amount-display"
import Image from "next/image"
import { useTranslation } from "@/lib/language-context"
import { useCurrency, EXCHANGE_RATES } from "@/lib/currency-context"
import { WHITELIST_TOKENS } from "@/lib/whitelist-tokens"
import { useWallet } from "@/lib/wallet-context"
import { useTransactions } from "@/lib/transaction-context"
import { GroupList } from "@/components/group-list"
import { SuccessIcon } from "@/components/success-icon"

interface BuyFlowProps {
  open: boolean
  onClose: () => void
  preselectedToken?: string // Skip token selection if provided
}

const presetAmounts = [50, 100, 500, 1000]

// Recommended: ETH, USDC, USDT — Popular: PAXG, USDY first, then the rest
const RECOMMENDED_SYMBOLS = ["ETH", "USDC", "USDT"]
const POPULAR_FIRST_SYMBOLS = ["PAXG", "USDY"]

const allWhitelistTokens = WHITELIST_TOKENS.map((t) => ({
  symbol: t.symbol,
  name:   t.name,
  logo:   t.logo,
  price:  t.priceNum,
}))
const recommendedTokens = RECOMMENDED_SYMBOLS
  .map(s => allWhitelistTokens.find(t => t.symbol === s))
  .filter(Boolean) as typeof allWhitelistTokens
const popularTokens = [
  ...POPULAR_FIRST_SYMBOLS.map(s => allWhitelistTokens.find(t => t.symbol === s)).filter(Boolean),
  ...allWhitelistTokens.filter(t => !RECOMMENDED_SYMBOLS.includes(t.symbol) && !POPULAR_FIRST_SYMBOLS.includes(t.symbol)),
] as typeof allWhitelistTokens

export function BuyFlow({ open, onClose, preselectedToken }: BuyFlowProps) {
  const { t } = useTranslation()
  const { currency, formatCurrency, getCurrencySymbol, convertFromUSD } = useCurrency()
  const { buyToken } = useWallet()
  const { addTransaction } = useTransactions()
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
  // User input amount is what they want to RECEIVE (in local currency)
  const receivedAmountInCurrency = amount ? parseFloat(amount) : 0
  const receivedAmountUSD = receivedAmountInCurrency / (EXCHANGE_RATES[currency] || 1)
  
  // MoonPay fee: 0.07% on top of received amount
  // Total payment = received amount * (1 + fee%)
  const moonPayFeePercent = 0.0007
  const feeAmountUSD = receivedAmountUSD * moonPayFeePercent
  const totalPaymentUSD = receivedAmountUSD + feeAmountUSD
  const totalPaymentInCurrency = totalPaymentUSD * (EXCHANGE_RATES[currency] || 1)
  
  const tokenAmountRaw = receivedAmountUSD > 0 ? receivedAmountUSD / tokenPrice : 0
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
        // receivedAmountUSD is the amount user wants to receive (in USD)
        buyToken(
          selectedToken.symbol,
          selectedToken.name,
          selectedToken.logo,
          tokenAmountNum,
          selectedToken.price,
          0,
          receivedAmountUSD
        )
        
        // Record transaction
        addTransaction({
          type: "buy",
          status: "success",
          symbol: selectedToken.symbol,
          amount: `+${tokenAmountNum}`,
          usdValue: receivedAmountUSD,
        })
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
            recommendedCount={3}
            search={searchToken}
            onSearchChange={setSearchToken}
            showDescription={true}
          />
        )}

        {/* Step 2: Input Amount */}
        {step === 2 && (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Payment Channel */}
            <div className="px-4 pt-4">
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

            {/* Amount display */}
            <div className="flex-1 flex items-center justify-center">
              <TradeAmountDisplay
                amount={amount || "0"}
                currencySymbol={getCurrencySymbol()}
                availableBalance={`≈ ${tokenAmount} ${selectedToken?.symbol || "ETH"}`}
              />
            </div>

            {/* Bottom: presets + keypad + CTA */}
            <div className="flex flex-col">
              {/* Preset amounts */}
              <div className="flex gap-2 px-4 mb-3">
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
              <div className="px-5">
                <NumericKeypad onKeyPress={handleKeyPress} showDecimal={true} />
              </div>

              {/* CTA */}
              <div className="px-4 pb-6 pt-3">
                <button
                  onClick={handleContinue}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${
                    amount && parseFloat(amount) > 0
                      ? "bg-primary-container glow-primary text-on-primary-container"
                      : "bg-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  {t("common.continue")}
                </button>
              </div>
            </div>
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
                <span className="text-sm text-on-surface-variant">{t("buy.estimatedReceive")}</span>
                <span className="text-sm font-semibold text-foreground">{formatCurrency(receivedAmountUSD * (EXCHANGE_RATES[currency] || 1))}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                <span className="text-sm text-on-surface-variant">{t("buy.networkFee")}</span>
                <span className="text-sm font-semibold text-foreground">{formatCurrency(feeAmountUSD * (EXCHANGE_RATES[currency] || 1))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant font-medium">{t("buy.payAmount")}</span>
                <span className="text-sm font-semibold text-foreground">{formatCurrency(totalPaymentInCurrency)}</span>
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
                {t("buy.confirmPayment")} {formatCurrency(totalPaymentInCurrency)}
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
              <SuccessIcon
                size="md"
                className="mb-5"
                badge={selectedToken && (
                  <Image src={selectedToken.logo} alt={selectedToken.symbol} width={32} height={32} className="w-full h-full object-cover" />
                )}
              />

              {/* Amount */}
              <p className="text-4xl font-bold text-foreground">
                +{tokenAmount} {selectedToken?.symbol || "ETH"}
              </p>
              <p className="text-sm text-on-surface-variant mt-1">≈ {formatCurrency(receivedAmountInCurrency)}</p>

              {/* Receipt card */}
              <div className="w-full mt-8">
                <GroupList
                  items={[
                    { label: t("buy.paymentChannel"), value: "MoonPay" },
                    { label: t("buy.txTime"),          value: transactionTime },
                    {
                      label: t("buy.orderNumber"),
                      value: (
                        <div className="flex items-center gap-1.5">
                          <span className="truncate max-w-[120px]">{orderNumber}</span>
                          <button
                            onClick={handleCopyOrder}
                            className="shrink-0 p-1 rounded-lg hover:bg-surface-container-highest transition-colors"
                          >
                            <Copy className={`w-3.5 h-3.5 ${copied ? "text-primary-container" : "text-on-surface-variant"}`} />
                          </button>
                        </div>
                      ),
                    },
                  ]}
                />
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
