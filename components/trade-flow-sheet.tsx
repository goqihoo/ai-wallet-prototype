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
  // AI Risk Control — when false, skip AI check and go straight to confirm
  aiRiskControl?: boolean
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
  
  // Flow: aiCheck -> confirm -> success (with sub-states trading -> traded)
  const [step, setStep] = useState<"aiCheck" | "confirm" | "success">("aiCheck")
  const [tradingStatus, setTradingStatus] = useState<"trading" | "traded">("trading")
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
      // Skip AI check entirely when aiRiskControl is disabled
      if (config.aiRiskControl === false) {
        setStep("confirm")
        return
      }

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
      setTradingStatus("trading")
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
    setTradingStatus("trading")
    setStep("success")
    // Simulate network delay, then call onConfirm and mark as traded
    setTimeout(() => {
      config.onConfirm()
      setTradingStatus("traded")
    }, 2000)
  }
  
  function handleCopy() {
    navigator.clipboard.writeText(txHash).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  
  // Title based on step and type
  const getTitle = () => {
    if (step === "aiCheck") {
      if (aiResult === "checking") return t("swap.scan.title")
      if (aiResult === "safe") return t("send.aiSafe")
      if (aiResult === "risky") return t("send.aiRisky")
      return t("send.aiDangerous")
    }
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
        {/* Header — hidden on success step */}
        {step !== "success" && (
          <header className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30 shrink-0">
            {step === "confirm" ? (
              <button onClick={() => setStep("aiCheck")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h2 className={`text-base font-semibold flex-1 text-center transition-colors duration-300 ${
              step === "aiCheck" && aiResult === "safe" ? "text-[var(--color-positive)]" :
              step === "aiCheck" && aiResult === "risky" ? "text-[var(--color-warning)]" :
              step === "aiCheck" && aiResult === "dangerous" ? "text-[var(--color-error)]" :
              "text-foreground"
            }`}>{getTitle()}</h2>
            <button onClick={handleClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <X className="w-5 h-5 text-foreground" />
            </button>
          </header>
        )}

        {/* AI Check Step — scanning + result in one continuous view */}
        {step === "aiCheck" && (
          <div className="flex flex-col items-center px-5 pt-6 pb-8 gap-5">
            {/* Icon — transitions in place from spinner to result icon */}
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

            {/* Progress Bar — shrinks to full when done, color shifts on result */}
            <div className="w-full h-0.5 rounded-full bg-outline-variant/30 overflow-hidden -mt-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  aiResult === "safe" ? "bg-[var(--color-positive)]" :
                  aiResult === "risky" ? "bg-[var(--color-warning)]" :
                  aiResult === "dangerous" ? "bg-[var(--color-error)]" :
                  "bg-primary-container"
                }`}
                style={{ width: aiResult === "checking" ? `${scanProgress}%` : "100%" }}
              />
            </div>

            {/* Scan Messages — always visible, all items shown, completed ones check off */}
            <div className="w-full flex flex-col">
              {ALL_MESSAGES.map((msg, i) => {
                const isDone = aiResult !== "checking" || i < scanMessages.length
                const isActive = aiResult === "checking" && i === scanMessages.length
                const isVisible = aiResult !== "checking" || isDone || isActive
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 px-1 py-2.5 transition-all duration-300 ${i < ALL_MESSAGES.length - 1 ? "border-b border-outline-variant/20" : ""}`}
                    style={{ opacity: isVisible ? 1 : 0 }}
                  >
                    {isDone
                      ? <CheckCircle2 className={`w-4 h-4 shrink-0 transition-colors duration-300 ${
                          aiResult === "safe" ? "text-[var(--color-positive)]" :
                          aiResult === "risky" ? "text-[var(--color-warning)]" :
                          aiResult === "dangerous" ? "text-[var(--color-error)]" :
                          "text-primary-container"
                        }`} />
                      : <Loader2 className="w-4 h-4 shrink-0 animate-spin text-on-surface-variant" />
                    }
                    <span className={`text-sm transition-colors duration-300 ${isDone ? "text-foreground" : "text-on-surface-variant"}`}>
                      {msg}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Action button — fades in after result */}
            <div
              className="w-full transition-all duration-300"
              style={{ opacity: aiResult !== "checking" ? 1 : 0, pointerEvents: aiResult !== "checking" ? "auto" : "none" }}
            >
              {aiResult === "dangerous" ? (
                /* Dangerous: only allow cancel, cannot continue */
                <button
                  onClick={handleClose}
                  className="w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-all duration-200 bg-destructive/10 text-[var(--color-error)] border border-[var(--color-error)]/30"
                >
                  {t("send.cancel")}
                </button>
              ) : (
                <button
                  onClick={handleAiContinue}
                  className={`w-full h-14 rounded-2xl text-base font-semibold active:scale-[0.98] transition-all duration-200 ${
                    aiResult === "safe"
                      ? "bg-primary-container text-on-primary-container glow-primary"
                      : "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border border-[var(--color-warning)]/30"
                  }`}
                >
                  {aiResult === "safe" ? t("send.continue") : t("send.continueAnyway")}
                </button>
              )}
            </div>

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

        {/* Success Step — Trading / Traded */}
        {step === "success" && (
          <div className="flex flex-col min-h-[420px]">
            <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-10">

              {/* Trading state */}
              {tradingStatus === "trading" && (
                <>
                  {/* Orbiting dots loader */}
                  <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-surface-container-high" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="absolute w-3 h-3 rounded-full bg-primary-container animate-send-dot-1" style={{ transformOrigin: "50% 50%" }} />
                      <span className="absolute w-3 h-3 rounded-full bg-primary-container animate-send-dot-2" style={{ transformOrigin: "50% 50%" }} />
                      <span className="absolute w-3 h-3 rounded-full bg-primary-container animate-send-dot-3" style={{ transformOrigin: "50% 50%" }} />
                    </div>
                  </div>
                  <p className="text-xl font-bold text-foreground mb-2">{t("token.trading")}</p>
                  <p className="text-sm text-on-surface-variant">
                    {config.payAmount} {config.paySymbol} &rarr; {config.receiveAmount} {config.receiveSymbol}
                  </p>
                </>
              )}

              {/* Traded state */}
              {tradingStatus === "traded" && (
                <>
                  <div className="w-24 h-24 rounded-full bg-primary-container glow-primary flex items-center justify-center mb-8 animate-success-circle-pop">
                    <Check className="w-11 h-11 text-on-primary-container animate-success-check" strokeWidth={2.5} />
                  </div>
                  <p className="text-xl font-bold text-foreground mb-2 [animation:fade-in-up_0.3s_0.1s_ease_both]">{t("token.traded")}</p>
                  <p className="text-[28px] font-bold text-primary-container leading-tight [animation:fade-in-up_0.3s_0.2s_ease_both]">
                    +{config.receiveAmount} {config.receiveSymbol}
                  </p>
                  <p className="text-sm text-on-surface-variant mt-2 [animation:fade-in-up_0.3s_0.3s_ease_both]">{txTime}</p>
                </>
              )}
            </div>

            {/* Close button — always visible */}
            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={handleClose}
                className={`w-full h-14 rounded-2xl text-base font-semibold transition-all ${
                  tradingStatus === "traded"
                    ? "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest [animation:fade-in-up_0.3s_0.4s_ease_both]"
                    : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                }`}
              >
                {t("common.close")}
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
