"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Copy, Check, Clock, Loader2, Info, Wallet } from "lucide-react"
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
    if (step === "backup") return "备份钱包"
    if (step === "checking") return "检测交易"
    if (step === "confirming") return "等待确认"
    if (step === "success") return "已到账"
    return "交易所提现"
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
        <header className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant/30 shrink-0">
          {step !== "guide" && step !== "backup" ? (
            <button onClick={() => setStep("guide")} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground flex-1">{getTitle()}</h1>
        </header>

        {/* Step: Backup prompt */}
        {step === "backup" && (
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="w-16 h-16 rounded-full bg-[#f59e0b]/15 flex items-center justify-center mb-4">
              <Info className="w-8 h-8 text-[#f59e0b]" />
            </div>
            <h2 className="text-[20px] font-semibold text-foreground mb-2 text-center">请先备份钱包</h2>
            <p className="text-sm text-on-surface-variant text-center mb-8 leading-relaxed">
              为了保护你的资产安全，请先备份助记词。备份后即可进行交易所提现。
            </p>
            <div className="w-full space-y-3">
              <button
                onClick={() => setShowBackupFlow(true)}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container"
              >
                立即备份
              </button>
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl text-base font-medium bg-surface-container-high text-on-surface-variant"
              >
                稍后再说
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Guide */}
        {step === "guide" && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 px-5 py-5 overflow-y-auto">
              <h2 className="text-[18px] font-semibold text-foreground mb-1">交易所转出 ETH</h2>
              <p className="text-sm text-on-surface-variant mb-5">在交易所选择ETH提币，填写如下信息：</p>

              {/* Info card */}
              <div className="bg-surface-container-high rounded-2xl p-4 mb-5">
                {/* Address */}
                <div className="mb-4">
                  <p className="text-xs text-on-surface-variant mb-2">提币地址</p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-primary-container flex-1 min-w-0 truncate">{currentAccount.shortAddress}</p>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-weak text-primary-container text-xs font-medium shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "已复制" : "复制"}
                    </button>
                  </div>
                </div>

                <div className="border-t border-outline-variant/30 mb-4" />

                {/* Network */}
                <div className="mb-4">
                  <p className="text-xs text-on-surface-variant mb-2">提币网络</p>
                  <p className="text-sm font-semibold text-primary-container">{chainName}</p>
                </div>

                <div className="border-t border-outline-variant/30 mb-4" />

                {/* Amount */}
                <div>
                  <p className="text-xs text-on-surface-variant mb-2">提现金额</p>
                  <p className="text-sm text-foreground">按需填写（首次转帐建议 0.1 ETH）</p>
                </div>
              </div>

              {/* Example screenshots */}
              <div>
                <p className="text-sm font-medium text-foreground mb-3">操作示例 (以币安为例)</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {["图1：进入提现页面", "图2：选择ETH代币", "图3：填写提现信息"].map((label, i) => (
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
                确认已提现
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
              <h2 className="text-[20px] font-semibold text-foreground mb-3">检测交易</h2>
              <p className="text-sm text-on-surface-variant text-center leading-relaxed">
                正在链上查找你的转帐记录<br />
                提现后交易所需要审核，请耐心等待
              </p>
            </div>

            <div className="mx-5 mb-4 p-4 bg-surface-container-high rounded-2xl flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                提示：您可以暂时离开此页面，到账后我们将通过系统通知告知您。
              </p>
            </div>

            <div className="px-5 pb-8 pt-2 shrink-0">
              <button onClick={onClose} className="w-full py-4 rounded-2xl text-sm font-medium text-on-surface-variant">
                不再等待，返回主界面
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
              <h2 className="text-[20px] font-semibold text-foreground mb-3">等待网络确认</h2>
              <p className="text-[28px] font-bold text-foreground">+1.0 ETH</p>
            </div>

            <div className="mx-5 mb-4 p-4 bg-surface-container-high rounded-2xl flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                提示：您可以暂时离开此页面，到账后我们将通过系统通知告知您。
              </p>
            </div>

            <div className="px-5 pb-8 pt-2 shrink-0">
              <button onClick={onClose} className="w-full py-4 rounded-2xl text-sm font-medium text-on-surface-variant">
                不再等待，返回主界面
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
              <h2 className="text-[20px] font-semibold text-foreground mb-2">已成功到账</h2>
              <p className="text-[32px] font-bold text-primary-container mb-6">+1.0 ETH</p>

              <div className="w-full bg-surface-container-high rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">当前钱包余额</span>
                  <span className="text-sm font-semibold text-foreground">12.50 ETH</span>
                </div>
                <div className="border-t border-outline-variant/30" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">网络费用 (Gas)</span>
                  <span className="text-sm font-semibold text-foreground">0.0021 ETH</span>
                </div>
                <div className="flex justify-center pt-1">
                  <span className="px-4 py-1.5 rounded-full bg-primary-weak text-primary-container text-xs font-medium">
                    确认完成
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 pb-8 pt-4 shrink-0 flex flex-col gap-3">
              {/* Backup entry — shown when not yet backed up */}
              {!isBackedUp && (
                <button
                  onClick={() => setShowBackupFlow(true)}
                  className="flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl bg-surface-container-high border border-primary-container/30 text-left transition-all active:scale-[0.98] hover:border-primary-container/60"
                >
                  <div className="w-9 h-9 rounded-full bg-primary-container/15 flex items-center justify-center shrink-0">
                    <Wallet className="w-4 h-4 text-primary-container" strokeWidth={1.8} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">备份钱包助记词</p>
                    <p className="text-xs text-on-surface-variant">保护你的资产，防止钱包丢失</p>
                  </div>
                  <span className="text-xs font-medium text-primary-container shrink-0">推荐</span>
                </button>
              )}

              <button
                onClick={handleComplete}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container"
              >
                进入钱包
              </button>
            </div>
          </div>
        )}

      </SheetContent>
    </Sheet>
  )
}
