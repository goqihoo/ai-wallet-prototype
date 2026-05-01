"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Copy, Check, Clock, Loader2, Info, Wallet, X } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

interface ExchangeWithdrawFlowProps {
  open: boolean
  onClose: () => void
}

export function ExchangeWithdrawFlow({ open, onClose }: ExchangeWithdrawFlowProps) {
  const router = useRouter()
  const { isBackedUp, currentChain, currentAccount, setHasBalance } = useWallet()
  const { t } = useTranslation()
  const [step, setStep] = useState<"backup" | "guide" | "checking" | "confirming" | "success">("guide")
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open && !isBackedUp) {
      setStep("backup")
    } else if (open) {
      setStep("guide")
    }
  }, [open, isBackedUp])

  useEffect(() => {
    if (!open) {
      setStep("guide")
      setCopied(false)
    }
  }, [open])

  useEffect(() => {
    if (step === "checking") {
      const timer = setTimeout(() => setStep("confirming"), 3000)
      return () => clearTimeout(timer)
    }
    if (step === "confirming") {
      const timer = setTimeout(() => setStep("success"), 3000)
      return () => clearTimeout(timer)
    }
  }, [step])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentAccount.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleConfirmWithdraw = () => {
    setStep("checking")
  }

  const handleComplete = () => {
    setHasBalance(true)
    onClose()
    router.push("/home?from=exchange")
  }

  const chainName = currentChain.charAt(0).toUpperCase() + currentChain.slice(1)

  const getTitle = () => {
    if (step === "backup") return t("exchange.backupWallet")
    if (step === "checking") return t("exchange.checkingTx")
    if (step === "confirming") return t("exchange.waitConfirm")
    if (step === "success") return t("exchange.received")
    return t("exchange.withdrawTitle")
  }

  // Show backup flow
  if (showBackupFlow) {
    return (
      <BackupFlow
        open={true}
        onClose={() => {
          setShowBackupFlow(false)
          if (isBackedUp) {
            setStep("guide")
          } else {
            onClose()
          }
        }}
        onComplete={() => {
          setShowBackupFlow(false)
          setStep("guide")
        }}
      />
    )
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">

        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          {step !== "guide" && step !== "backup" ? (
            <button onClick={() => setStep("guide")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground flex-1 text-center">{getTitle()}</h1>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Step: Backup prompt */}
        {step === "backup" && (
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="w-16 h-16 rounded-full bg-[#f59e0b]/15 flex items-center justify-center mb-4">
              <Info className="w-8 h-8 text-[#f59e0b]" />
            </div>
            <h2 className="text-[20px] font-semibold text-foreground mb-2 text-center">{t("exchange.backupFirst")}</h2>
            <p className="text-sm text-on-surface-variant text-center mb-8 leading-relaxed">
              {t("exchange.backupFirstDesc")}
            </p>
            <div className="w-full space-y-3">
              <button
                onClick={() => setShowBackupFlow(true)}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container"
              >
                {t("exchange.backupNow")}
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-medium bg-surface-container-high text-on-surface-variant"
              >
                {t("exchange.later")}
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Guide */}
        {step === "guide" && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 px-5 py-5 overflow-y-auto">
              <h2 className="text-[18px] font-semibold text-foreground mb-1">{t("exchange.guideTitle")}</h2>
              <p className="text-sm text-on-surface-variant mb-5">{t("exchange.guideDesc")}</p>

              {/* Info card */}
              <div className="bg-surface-container-high rounded-2xl p-4 mb-5">
                {/* Address */}
                <div className="mb-4">
                  <p className="text-xs text-on-surface-variant mb-2">{t("exchange.withdrawAddress")}</p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-primary-container flex-1 min-w-0 truncate">{currentAccount.shortAddress}</p>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-weak text-primary-container text-xs font-medium shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? t("exchange.copied") : t("exchange.copy")}
                    </button>
                  </div>
                </div>

                <div className="border-t border-outline-variant/30 mb-4" />

                {/* Network */}
                <div className="mb-4">
                  <p className="text-xs text-on-surface-variant mb-2">{t("exchange.withdrawNetwork")}</p>
                  <p className="text-sm font-semibold text-primary-container">{chainName}</p>
                </div>

                <div className="border-t border-outline-variant/30 mb-4" />

                {/* Amount */}
                <div>
                  <p className="text-xs text-on-surface-variant mb-2">{t("exchange.withdrawAmount")}</p>
                  <p className="text-sm text-foreground">{t("exchange.withdrawAmountHint")}</p>
                </div>
              </div>

              {/* Example screenshots */}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">{t("exchange.exampleTitle")}</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {[t("exchange.exampleStep1"), t("exchange.exampleStep2"), t("exchange.exampleStep3")].map((label, i) => (
                    <div key={i} className="flex-shrink-0 w-28">
                      <div className="w-full aspect-[3/4] rounded-xl bg-surface-container-high mb-2" />
                      <p className="text-[11px] text-on-surface-variant text-center">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={handleConfirmWithdraw}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container flex items-center justify-center gap-2"
              >
                {t("exchange.confirmWithdrawn")}
                <ChevronLeft className="w-5 h-5 rotate-180" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Checking */}
        {step === "checking" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-primary-container animate-spin" />
              </div>
              <h2 className="text-[20px] font-semibold text-foreground mb-3">{t("exchange.checkingTitle")}</h2>
              <p className="text-sm text-on-surface-variant text-center leading-relaxed">
                {t("exchange.checkingDesc")}
              </p>
            </div>

            <div className="mx-5 mb-4 p-4 bg-surface-container-high rounded-2xl flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {t("exchange.checkingTip")}
              </p>
            </div>

            <div className="px-5 pb-8 pt-2 shrink-0">
              <button onClick={onClose} className="w-full py-4 rounded-2xl text-sm font-medium text-on-surface-variant">
                {t("exchange.stopWaiting")}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirming */}
        {step === "confirming" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <div className="w-20 h-20 rounded-full bg-[#f59e0b]/15 flex items-center justify-center mb-6">
                <Clock className="w-10 h-10 text-[#f59e0b]" />
              </div>
              <h2 className="text-[20px] font-semibold text-foreground mb-3">{t("exchange.confirmingTitle")}</h2>
              <p className="text-[28px] font-bold text-foreground">+1.0 ETH</p>
            </div>

            <div className="mx-5 mb-4 p-4 bg-surface-container-high rounded-2xl flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {t("exchange.checkingTip")}
              </p>
            </div>

            <div className="px-5 pb-8 pt-2 shrink-0">
              <button onClick={onClose} className="w-full py-4 rounded-2xl text-sm font-medium text-on-surface-variant">
                {t("exchange.stopWaiting")}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === "success" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-primary-container" strokeWidth={2.5} />
              </div>
              <h2 className="text-[20px] font-semibold text-foreground mb-2">{t("exchange.successTitle")}</h2>
              <p className="text-[32px] font-bold text-primary-container mb-6">+1.0 ETH</p>

              <div className="w-full bg-surface-container-high rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("exchange.currentBalance")}</span>
                  <span className="text-sm font-semibold text-foreground">12.50 ETH</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">{t("exchange.networkFee")}</span>
                  <span className="text-sm font-semibold text-foreground">0.0021 ETH</span>
                </div>
                <div className="flex justify-center pt-1">
                  <span className="px-4 py-1.5 rounded-full bg-primary-weak text-primary-container text-xs font-medium">
                    {t("exchange.confirmed")}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 pb-8 pt-4 shrink-0 flex flex-col gap-3">
              <button
                onClick={handleComplete}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container"
              >
                {t("exchange.enterWallet")}
              </button>

              {/* Backup entry — subtle text link */}
              {!isBackedUp && (
                <button
                  onClick={() => setShowBackupFlow(true)}
                  className="flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" strokeWidth={2} />
                  {t("exchange.backupMnemonic")}
                </button>
              )}
            </div>
          </div>
        )}

      </SheetContent>
    </Sheet>
  )
}
