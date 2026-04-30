"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, Copy, Check, Clock, Loader2, Info, Wallet } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { BackupFlow } from "@/components/backup-flow"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

interface ExchangeWithdrawFlowProps {
  open: boolean
  onClose: () => void
}

export function ExchangeWithdrawFlow({ open, onClose }: ExchangeWithdrawFlowProps) {
  const router = useRouter()
  const { isBackedUp, currentChain, currentAccount, setHasBalance } = useWallet()
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const [step, setStep] = useState<"backup" | "guide" | "checking" | "confirming" | "success">("guide")
  const [showBackupFlow, setShowBackupFlow] = useState(false)
  const [copied, setCopied] = useState(false)

  // Check backup status on open
  useEffect(() => {
    if (open && !isBackedUp) {
      setStep("backup")
    } else if (open) {
      setStep("guide")
    }
  }, [open, isBackedUp])

  // Reset state when closed
  useEffect(() => {
    if (!open) {
      setStep("guide")
      setCopied(false)
    }
  }, [open])

  // Simulate transaction checking flow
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

  // Backup prompt step
  if (step === "backup" && !showBackupFlow) {
    return (
      <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className={`h-[92vh] ${isLightMode ? "bg-background" : "bg-surface-container"} rounded-t-[24px] p-0 border-0 outline-none flex flex-col`}>
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mb-4">
              <Info className="w-8 h-8 text-warning" />
            </div>
            <h2 className="text-[20px] font-semibold text-foreground mb-2 text-center">请先备份钱包</h2>
            <p className="text-sm text-on-surface-variant text-center mb-6 leading-relaxed">
              为了保护你的资产安全，请先备份助记词。<br />备份后即可进行交易所提现。
            </p>
            <button
              onClick={() => setShowBackupFlow(true)}
              className="w-full py-4 rounded-lg text-base font-semibold bg-primary-container text-on-primary-container btn-elevated mb-3"
              
            >
              立即备份
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 rounded-lg text-base font-medium bg-surface-container-high border border-outline-variant text-on-surface-variant"
            >
              稍后再说
            </button>
          </div>
        </SheetContent>
      </Sheet>
    )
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
      <SheetContent side="bottom" className={`h-[92vh] ${isLightMode ? "bg-background" : "bg-surface-container"} rounded-t-[24px] p-0 border-0 outline-none flex flex-col`}>
        
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant shrink-0">
          {step !== "guide" ? (
            <button onClick={() => setStep("guide")} className="p-1">
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
          ) : (
            <div className="w-8" />
          )}
          <h1 className="text-base font-semibold text-foreground">交易所提现</h1>
          <div className="w-8" />
        </header>

        {/* Step 1: Guide */}
        {step === "guide" && (
          <div className="flex-1 flex flex-col min-h-0 overflow-auto">
            <div className="flex-1 px-5 py-6">
              <h2 className="text-[20px] font-semibold text-foreground mb-2">交易所转出 ETH</h2>
              <p className="text-sm text-on-surface-variant mb-6">在交易所选择ETH提币，填写如下信息：</p>

              {/* Info card */}
              <div className="bg-surface-container-high border border-outline-variant rounded-xl p-4 mb-6">
                {/* Address */}
                <div className="mb-4">
                  <p className="text-xs text-on-surface-variant mb-2">提币地址</p>
                  <div className="flex items-center justify-between">
                    <p className="text-base font-medium text-primary-container">{currentAccount.shortAddress}</p>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container/10 text-primary-container text-xs font-medium"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? "已复制" : "复制"}
                    </button>
                  </div>
                </div>

                {/* Network */}
                <div className="mb-4 pt-4 border-t border-outline-variant">
                  <p className="text-xs text-on-surface-variant mb-2">提币网络</p>
                  <p className="text-base font-semibold text-primary-container">{chainName}</p>
                </div>

                {/* Amount */}
                <div className="pt-4 border-t border-outline-variant">
                  <p className="text-xs text-on-surface-variant mb-2">提现金额</p>
                  <p className="text-sm text-foreground">按需填写（首次转帐建议 0.1 ETH）</p>
                </div>
              </div>

              {/* Example screenshots */}
              <div className="mb-6">
                <p className="text-sm font-medium text-foreground mb-3">操作示例 (以币安为例)</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {[
                    { step: "图1：进入提现页面", bg: "#2c2832" },
                    { step: "图2：选择ETH代币", bg: "#2c2832" },
                    { step: "图3：填写提现信息", bg: "#2c2832" },
                  ].map((item, i) => (
                    <div key={i} className="flex-shrink-0 w-28">
                      <div className="w-full aspect-[3/4] rounded-lg bg-surface-container-high border border-outline-variant mb-2" />
                      <p className="text-[11px] text-on-surface-variant text-center">{item.step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={handleConfirmWithdraw}
                className="w-full py-4 rounded-lg text-base font-semibold bg-primary-container text-on-primary-container btn-elevated flex items-center justify-center gap-2"
                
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
              {/* Spinner */}
              <div className="w-20 h-20 rounded-full bg-primary-container/10 flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-primary-container animate-spin" />
              </div>

              <h2 className="text-[20px] font-semibold text-foreground mb-3">检测交易</h2>
              <p className="text-sm text-on-surface-variant text-center leading-relaxed">
                正在链上查找你的转帐记录<br />
                提现后交易所需要审核，请耐心等待
              </p>
            </div>

            {/* Info tip */}
            <div className="mx-5 mb-4 p-4 bg-surface-container-high border border-outline-variant rounded-[12px] flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                提示：您可以暂时离开此页面，到账后我们将通过系统通知告知您。
              </p>
            </div>

            {/* Secondary CTA */}
            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-lg text-sm font-medium bg-transparent text-on-surface-variant"
              >
                不再等待, 返回主界面
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirming */}
        {step === "confirming" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              {/* Clock icon */}
              <div className="w-20 h-20 rounded-full bg-[#f97316]/10 flex items-center justify-center mb-6">
                <Clock className="w-10 h-10 text-[#f97316]" />
              </div>

              <h2 className="text-[20px] font-semibold text-foreground mb-3">等待网络确认</h2>
              <p className="text-[28px] font-bold text-foreground">+1.0 ETH</p>
            </div>

            {/* Info tip */}
            <div className="mx-5 mb-4 p-4 bg-surface-container-high border border-outline-variant rounded-[12px] flex items-start gap-3">
              <Info className="w-5 h-5 text-on-surface-variant shrink-0 mt-0.5" />
              <p className="text-xs text-on-surface-variant leading-relaxed">
                提示：您可以暂时离开此页面，到账后我们将通过系统通知告知您。
              </p>
            </div>

            {/* Secondary CTA */}
            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={onClose}
                className="w-full py-4 rounded-lg text-sm font-medium bg-transparent text-on-surface-variant"
              >
                不再等待, 返回主界面
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === "success" && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              {/* Success icon */}
              <div className="w-20 h-20 rounded-full bg-[#22c55e]/10 flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-[#22c55e]" strokeWidth={2.5} />
              </div>

              <h2 className="text-[20px] font-semibold text-foreground mb-2">已成功到账</h2>
              <p className="text-[32px] font-bold text-[#22c55e] mb-6">+1.0 ETH</p>

              {/* Balance card */}
              <div className="w-full bg-surface-container-high border border-outline-variant rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-on-surface-variant">当前钱包余额</span>
                  <span className="text-sm font-semibold text-foreground">12.50 ETH</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-on-surface-variant">网络费用 (Gas)</span>
                  <span className="text-sm font-semibold text-foreground">0.0021 ETH</span>
                </div>

                {/* Confirm chip */}
                <div className="flex justify-center mt-4">
                  <span className="px-4 py-1.5 rounded-full bg-[#22c55e]/10 text-[#22c55e] text-xs font-medium">
                    确认完成
                  </span>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-5 pb-8 pt-4 shrink-0">
              <button
                onClick={handleComplete}
                className="w-full py-4 rounded-lg text-base font-semibold bg-[#a078ff] text-[#340080] flex items-center justify-center gap-2"
                
              >
                <Wallet className="w-5 h-5" />
                完成
              </button>
            </div>
          </div>
        )}

      </SheetContent>
    </Sheet>
  )
}
