"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { ChevronLeft, X, Check, CheckCircle2, Loader2, Copy } from "lucide-react"
import { AiCheckStatus } from "@/components/ai-check-status"
import { RiskConfirmDialog } from "@/components/risk-confirm-dialog"
import { useTranslation } from "@/lib/language-context"

export interface TradeFlowConfig {
  // Trade type for display
  type: "swap" | "buy" | "sell"
  // Pay info
  paySymbol: string
  payAmount: string
  payLogo?: string
  // Receive info
  receiveSymbol: string
  receiveAmount: string
  receiveLogo?: string
  // Exchange rate
  exchangeRate: number
  // Fee info
  networkFee: string
  slippage: string
  // Callbacks
  onConfirm: () => void
}

interface TradeFlowSheetProps {
  open: boolean
  onClose: () => void
  config: TradeFlowConfig
}

export function TradeFlowSheet({ open, onClose, config }: TradeFlowSheetProps) {
  const { t } = useTranslation()
  
  // Flow: aiCheck -> confirm -> success
  const [step, setStep] = useState<"aiCheck" | "confirm" | "success">("aiCheck")
  const [aiResult, setAiResult] = useState<"checking" | "safe" | "risky" | "dangerous">("checking")
  const [scanProgress, setScanProgress] = useState(0)
  const [scanMessages, setScanMessages] = useState<string[]>([])
  const [showRiskDialog, setShowRiskDialog] = useState(false)
  const [copied, setCopied] = useState(false)
  
  const txHash = "0x8f3c9a2b4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  const txTime = new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-")
  
  // Reset and start AI scan when opened
  useEffect(() => {
    if (open) {
      setStep("aiCheck")
      setAiResult("checking")
      setScanProgress(0)
      setScanMessages([])
      
      // Start AI scan
      const messages = [
        t("swap.scan.checkContract"),
        t("swap.scan.checkLiquidity"),
        t("swap.scan.checkSlippage"),
        t("swap.scan.checkRisk"),
      ]
      let i = 0
      const interval = setInterval(() => {
        i++
        setScanProgress(Math.min((i / messages.length) * 100, 100))
        if (i <= messages.length) {
          setScanMessages(messages.slice(0, i))
        }
        if (i >= messages.length) {
          clearInterval(interval)
          setTimeout(() => {
            const rand = Math.random()
            const result = rand < 0.8 ? "safe" : rand < 0.95 ? "risky" : "dangerous"
            setAiResult(result)
          }, 400)
        }
      }, 600)
      
      return () => clearInterval(interval)
    }
  }, [open, t])
  
  function handleClose() {
    onClose()
    // Reset after animation
    setTimeout(() => {
      setStep("aiCheck")
      setAiResult("checking")
    }, 300)
  }
  
  function handleAiContinue() {
    if (aiResult === "safe") {
      setStep("confirm")
    } else {
      setShowRiskDialog(true)
    }
  }
  
  function handleRiskConfirm() {
    setShowRiskDialog(false)
    setStep("confirm")
  }
  
  function handleConfirmTrade() {
    config.onConfirm()
    setStep("success")
  }
  
  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  
  // Title based on step and type
  const getTitle = () => {
    if (step === "aiCheck") return t("swap.scan.title")
    if (step === "confirm") {
      if (config.type === "buy") return t("token.confirmBuy")
      if (config.type === "sell") return t("token.confirmSell")
      return t("swap.confirmTitle")
    }
    return t("token.tradeSuccess")
  }
  
  const ALL_MESSAGES = [
    t("swap.scan.checkContract"),
    t("swap.scan.checkLiquidity"),
    t("swap.scan.checkSlippage"),
    t("swap.scan.checkRisk"),
  ]

  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <SheetContent side="bottom" className="h-auto bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
          {step === "confirm" ? (
            <button onClick={() => setStep("aiCheck")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h2 className="text-base font-semibold text-foreground flex-1 text-center">{getTitle()}</h2>
          {step !== "success" ? (
            <button onClick={handleClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-5 h-5 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
        </header>

        {/* AI Check Step */}
        {step === "aiCheck" && (
          <div className="flex flex-col items-center px-5 pt-6 pb-8 gap-5">
            <AiCheckStatus
              status={aiResult}
              title={
                aiResult === "checking" ? t("swap.scan.title") :
                aiResult === "safe" ? t("send.aiSafe") :
                aiResult === "risky" ? t("send.aiRisky") :
                t("send.aiDangerous")
              }
              description={
                aiResult === "checking" ? t("swap.scan.desc") :
                aiResult === "safe" ? t("send.aiSafeDesc") :
                aiResult === "risky" ? t("send.aiRiskyDesc") :
                t("send.aiDangerousDesc")
              }
            />

            {aiResult === "checking" && (
              <>
                {/* Progress Bar */}
                <div className="w-full h-0.5 rounded-full bg-outline-variant/30 overflow-hidden -mt-2">
                  <div
                    className="h-full rounded-full bg-primary-container transition-all duration-500"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>

                {/* Scan Messages */}
                <div className="w-full flex flex-col">
                  {ALL_MESSAGES.map((msg, i) => {
                    const done = i < scanMessages.length
                    const active = i === scanMessages.length && scanProgress < 100
                    const visible = done || active
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 px-1 py-2.5 transition-opacity duration-300 ${i < ALL_MESSAGES.length - 1 ? "border-b border-outline-variant/20" : ""}`}
                        style={{ opacity: visible ? 1 : 0 }}
                      >
                        {done
                          ? <CheckCircle2 className="w-4 h-4 shrink-0 text-primary-container" />
                          : <Loader2 className="w-4 h-4 shrink-0 animate-spin text-on-surface-variant" />
                        }
                        <span className={`text-sm ${done ? "text-foreground" : "text-on-surface-variant"}`}>
                          {done ? msg : t("swap.scan.checking")}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            {aiResult !== "checking" && (
              <button
                onClick={handleAiContinue}
                className={`w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-transform ${
                  aiResult === "safe"
                    ? "bg-primary-container text-on-primary-container glow-primary"
                    : "bg-surface-container-high text-foreground"
                }`}
              >
                {aiResult === "safe" ? t("send.continue") : t("send.continueAnyway")}
              </button>
            )}

            {/* Risk Dialog */}
            <RiskConfirmDialog
              open={showRiskDialog}
              level={aiResult === "dangerous" ? "dangerous" : "risky"}
              title={t("send.riskDialogTitle")}
              description={t("send.riskDialogDesc")}
              cancelLabel={t("send.cancel")}
              confirmLabel={t("send.continueAnyway")}
              onCancel={() => setShowRiskDialog(false)}
              onConfirm={handleRiskConfirm}
            />
          </div>
        )}

        {/* Confirm Step */}
        {step === "confirm" && (
          <div className="flex flex-col px-5 pt-5 pb-8 gap-4">
            {/* Summary */}
            <div className="flex flex-col items-center py-6">
              <p className="text-sm text-on-surface-variant mb-2">{t("token.estimatedReceive")}</p>
              <p className="text-[36px] font-bold text-primary-container leading-tight">{config.receiveAmount}</p>
              <p className="text-lg text-on-surface-variant mt-1">{config.receiveSymbol}</p>
              <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-weak">
                <span className="text-xs text-primary-container">
                  1 {config.type === "sell" ? config.paySymbol : config.receiveSymbol} = {config.exchangeRate.toLocaleString()} {config.type === "sell" ? config.receiveSymbol : config.paySymbol}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="bg-surface-container-high rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                <span className="text-sm text-on-surface-variant">
                  {config.type === "sell" ? t("token.sellAmount") : t("token.payAmount")}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {config.payAmount} {config.paySymbol}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant/30">
                <span className="text-sm text-on-surface-variant">{t("token.networkFee")}</span>
                <span className="text-sm text-foreground">{config.networkFee}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5">
                <span className="text-sm text-on-surface-variant">{t("token.maxSlippage")}</span>
                <span className="text-sm text-primary-container">{config.slippage}%</span>
              </div>
            </div>

            <button
              onClick={handleConfirmTrade}
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
            >
              {t("token.confirmTrade")}
            </button>
            <button
              onClick={handleClose}
              className="w-full h-12 rounded-2xl text-on-surface-variant text-sm font-medium active:scale-[0.98] transition-transform"
            >
              {t("token.cancel")}
            </button>
          </div>
        )}

        {/* Success Step */}
        {step === "success" && (
          <div className="px-6 pt-8 pb-8">
            <div className="flex flex-col items-center mb-8">
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-primary-container/20 flex items-center justify-center">
                    <Check className="w-7 h-7 text-primary-container" strokeWidth={2.5} />
                  </div>
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">{t("token.tradeSuccess")}</h2>
              <p className="text-[32px] font-bold text-primary-container leading-tight">
                +{config.receiveAmount} {config.receiveSymbol}
              </p>
              <p className="text-sm text-on-surface-variant mt-1">{txTime}</p>
            </div>

            <div className="bg-surface-container-high rounded-2xl p-4 mb-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">
                  {config.type === "sell" ? t("token.sellAmount") : t("token.payAmount")}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {config.payAmount} {config.paySymbol}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("token.rate")}</span>
                <span className="text-sm text-foreground">
                  1 {config.type === "sell" ? config.paySymbol : config.receiveSymbol} = {config.exchangeRate.toLocaleString()} {config.type === "sell" ? config.receiveSymbol : config.paySymbol}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-on-surface-variant">{t("token.fee")}</span>
                <span className="text-sm text-foreground">{config.networkFee}</span>
              </div>
            </div>

            <div className="bg-surface-container-high rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-on-surface-variant">{t("token.txHash")}</span>
                <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-primary-container">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t("token.copied") : t("token.copy")}
                </button>
              </div>
              <p className="text-xs text-foreground break-all leading-relaxed">{txHash}</p>
            </div>

            <button
              onClick={handleClose}
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold active:scale-[0.98] transition-transform glow-primary"
            >
              {t("token.done")}
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
