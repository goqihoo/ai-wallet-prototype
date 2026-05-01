"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { ChevronLeft, ChevronRight, Check, Shield, KeyRound, KeySquare, EyeOff, ShieldAlert } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

interface BackupFlowProps {
  open: boolean
  onClose: () => void
  onComplete?: () => void
  /** When true, shows a security-warning page before the mnemonic display step */
  showWarning?: boolean
}

// Mock 12-word mnemonic phrase
const mnemonicWords = [
  "abandon", "ability", "able", "about", "above", "absent",
  "absorb", "abstract", "absurd", "abuse", "access", "accident"
]

// Quiz positions (1-indexed for display)
const quizPositions = [1, 8, 11]

// Generate wrong options for quiz
function getQuizOptions(correctWord: string, allWords: string[]) {
  const options = [correctWord]
  const otherWords = ["adult", "awake", "angry", "arena", "aware", "acoustic", "acquire", "across"]
    .filter(w => w !== correctWord && !allWords.includes(w))
  
  while (options.length < 3) {
    const randomWord = otherWords[Math.floor(Math.random() * otherWords.length)]
    if (!options.includes(randomWord)) {
      options.push(randomWord)
    }
  }
  
  // Shuffle options
  return options.sort(() => Math.random() - 0.5)
}

export function BackupFlow({ open, onClose, onComplete, showWarning = false }: BackupFlowProps) {
  const { setIsBackedUp } = useWallet()
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  // step 0 = security warning (optional), step 1 = show mnemonic, step 2 = quiz, step 3 = success
  const [step, setStep] = useState(showWarning ? 0 : 1)
  const [understood, setUnderstood] = useState(false)
  const [answers, setAnswers] = useState<{ [key: number]: string }>({})
  const [quizOptions, setQuizOptions] = useState<{ [key: number]: string[] }>({})

  useEffect(() => {
    if (open) {
      const options: { [key: number]: string[] } = {}
      quizPositions.forEach(pos => {
        options[pos] = getQuizOptions(mnemonicWords[pos - 1], mnemonicWords)
      })
      setQuizOptions(options)
    }
  }, [open])

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setStep(showWarning ? 0 : 1)
        setUnderstood(false)
        setAnswers({})
      }, 300)
    }
  }, [open, showWarning])

  const handleContinue = () => {
    if (step === 0) {
      setStep(1)
    } else if (step === 1) {
      setStep(2)
    } else if (step === 2) {
      setIsBackedUp(true)
      setStep(3)
    }
  }

  const handleRestart = () => {
    setStep(1)
    setAnswers({})
  }

  const allAnswered = quizPositions.every(pos => answers[pos])

  const getTitle = () => {
    if (step === 0) return t("backup.showMnemonic")
    if (step === 1) return t("backup.yourMnemonic")
    if (step === 2) return t("backup.backupWallet")
    return ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[24px] p-0 border-0 outline-none flex flex-col">
        
        {/* Header — hidden on success step */}
        {step < 3 && (
          <header className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant shrink-0">
            {step > 1 ? (
              <button onClick={() => setStep(step - 1)} className="p-1">
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-base font-semibold text-foreground flex-1 text-center">{getTitle()}</h1>
            <div className="w-8" />
          </header>
        )}

        {/* Step 0: Security Warning */}
        {step === 0 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto">
              {/* Top icon + title */}
              <div className="flex flex-col items-center px-6 pt-6 pb-4 mx-auto max-w-xs">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
                  style={{ backgroundColor: 'var(--primary-accent, rgba(160,120,255,0.15))' }}>
                  <ShieldAlert className="w-8 h-8" style={{ color: 'var(--primary-container)' }} />
                </div>
                <p className="text-xs font-medium mb-1" style={{ color: 'var(--primary-container)' }}>
                  {t("backup.securityRisk")}
                </p>
                <h2 className="text-xl font-bold text-foreground text-center text-balance">
                  {t("backup.warningTitle1")}
                  <span style={{ color: 'var(--primary-container)' }}>{t("backup.warningTitle2")}</span>
                </h2>
              </div>

              {/* Warning items — constrained width card */}
              <div className="mx-auto max-w-xs rounded-2xl overflow-hidden mb-6"
                style={{ backgroundColor: 'var(--surface-container-high)' }}>

                {/* Item 1 */}
                <div className="flex items-start gap-3 p-4">
                  <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: 'var(--primary-accent, rgba(160,120,255,0.15))' }}>
                    <KeySquare className="w-4 h-4" style={{ color: 'var(--primary-container)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground mb-0.5">{t("backup.risk1Title")}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {t("backup.risk1Desc1")}<span style={{ color: 'var(--primary-container)' }}>{t("backup.risk1Link")}</span>
                    </p>
                  </div>
                </div>

                <div className="h-px mx-4" style={{ backgroundColor: 'var(--outline-variant)', opacity: 0.3 }} />

                {/* Item 2 */}
                <div className="flex items-start gap-3 p-4">
                  <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: 'var(--primary-accent, rgba(160,120,255,0.15))' }}>
                    <EyeOff className="w-4 h-4" style={{ color: 'var(--primary-container)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground mb-0.5">{t("backup.risk2Title")}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {t("backup.risk2Desc1")}<span style={{ color: 'var(--primary-container)' }}>{t("backup.risk2Link")}</span>
                    </p>
                  </div>
                </div>

                <div className="h-px mx-4" style={{ backgroundColor: 'var(--outline-variant)', opacity: 0.3 }} />

                {/* Item 3 */}
                <div className="flex items-start gap-3 p-4">
                  <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: 'var(--primary-accent, rgba(160,120,255,0.15))' }}>
                    <Shield className="w-4 h-4" style={{ color: 'var(--primary-container)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground mb-0.5">{t("backup.risk3Title")}</p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {t("backup.risk3Desc1")}<span style={{ color: 'var(--primary-container)' }}>{t("backup.risk3Link")}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Checkbox + CTA section */}
            <div className="px-4 pb-8 pt-4 shrink-0">
              {/* Checkbox acknowledgement */}
              <button
                onClick={() => setUnderstood(v => !v)}
                className="flex items-start gap-3 w-full text-left mb-4"
              >
                <div className={`w-5 h-5 rounded-[5px] border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                  understood ? "border-primary-container" : "border-outline"
                }`}
                  style={understood ? { backgroundColor: 'var(--primary-container)' } : {}}>
                  {understood && <Check className="w-3 h-3 text-on-primary-container" strokeWidth={3} />}
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {t("backup.checkboxText1")}
                  <span className="text-foreground font-semibold">{t("backup.checkboxHighlight")}</span>
                  {t("backup.checkboxText2")}
                </p>
              </button>

              {/* CTA Button */}
              <button
                onClick={handleContinue}
                disabled={!understood}
                className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${
                  understood
                    ? "bg-primary-container text-on-primary-container glow-primary"
                    : "bg-surface-container-highest text-on-surface-variant"
                }`}
              >
                {t("backup.continueCta")}
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Display Mnemonic */}
        {step === 1 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto px-5 py-5">
              {/* Subtitle */}
              <p className="text-sm text-on-surface-variant text-center mb-5 leading-relaxed">
                {t("backup.mnemonicDesc")}
              </p>

              {/* Mnemonic Grid */}
              <div className="bg-surface-container-high rounded-2xl p-4 mb-4">
                <div className="grid grid-cols-3 gap-2">
                  {mnemonicWords.map((word, index) => (
                    <div
                      key={index}
                      className="bg-background border border-outline-variant/60 rounded-xl py-2.5 px-2 flex items-center gap-2"
                    >
                      <span className="text-[10px] font-medium text-on-surface-variant w-4 shrink-0 text-right">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold text-foreground leading-none">{word}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warning Banner */}
              <div className="flex items-start gap-3 p-4 rounded-2xl border"
                style={{ backgroundColor: 'var(--color-negative-bg, rgba(239,68,68,0.08))', borderColor: 'rgba(239,68,68,0.2)' }}>
                <Shield className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--color-negative, #ef4444)' }} />
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-negative, #ef4444)' }}>
                  {t("backup.warningBanner")}
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="px-5 pb-8 pt-3 shrink-0">
              <button
                onClick={handleContinue}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container text-on-primary-container glow-primary"
              >
                {t("common.continue")}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Verification */}
        {step === 2 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto px-5 py-5">
              <p className="text-sm text-on-surface-variant text-center mb-6 leading-relaxed">
                {t("backup.verifyDesc")}
              </p>

              {/* Quiz Questions */}
              <div className="space-y-5">
                {quizPositions.map((pos) => (
                  <div key={pos} className="bg-surface-container-high rounded-2xl p-4">
                    <p className="text-xs font-medium text-on-surface-variant mb-3">
                      {t("backup.wordPosition", { pos })}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {quizOptions[pos]?.map((option) => (
                        <button
                          key={option}
                          onClick={() => setAnswers(prev => ({ ...prev, [pos]: option }))}
                          className={`py-3 rounded-xl text-sm font-medium transition-all ${
                            answers[pos] === option
                              ? "bg-primary-container/15 border-2 border-primary-container text-primary-container"
                              : "bg-background border border-outline-variant text-foreground"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="px-5 pb-8 pt-3 space-y-3 shrink-0">
              <button
                onClick={handleContinue}
                disabled={!allAnswered}
                className={`w-full py-4 rounded-2xl text-base font-semibold transition-all ${
                  allAnswered
                    ? "bg-primary-container text-on-primary-container glow-primary"
                    : "bg-surface-container-highest text-on-surface-variant"
                }`}
              >
                {t("backup.verifyAndContinue")}
              </button>
              <button
                onClick={handleRestart}
                className="w-full py-3 rounded-2xl text-sm font-medium text-on-surface-variant"
              >
                {t("backup.restart")}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              {/* Icon */}
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-full bg-primary-weak flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center">
                    <Check className="w-9 h-9 text-primary-container" strokeWidth={2.5} />
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-background border-2 border-outline-variant flex items-center justify-center">
                  <KeyRound className="w-4 h-4 text-primary-container" strokeWidth={1.8} />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-foreground mb-3 text-center text-balance">
                {t("backup.successTitle")}
              </h2>
              <p className="text-sm text-on-surface-variant text-center leading-relaxed text-pretty max-w-[260px]">
                {t("backup.successDesc")}
              </p>
            </div>

            {/* CTA */}
            <div className="px-5 pb-8 pt-3 shrink-0">
              <button
                onClick={() => { onComplete?.(); onClose() }}
                className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container text-on-primary-container glow-primary"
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
