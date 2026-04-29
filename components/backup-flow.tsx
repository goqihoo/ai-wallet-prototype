"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { ChevronLeft, Shield, ChevronRight, Check, KeyRound } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"

interface BackupFlowProps {
  open: boolean
  onClose: () => void
  onComplete?: () => void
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

export function BackupFlow({ open, onClose, onComplete }: BackupFlowProps) {
  const { setIsBackedUp } = useWallet()
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState<{ [key: number]: string }>({})
  const [quizOptions, setQuizOptions] = useState<{ [key: number]: string[] }>({})

  useEffect(() => {
    if (open) {
      // Generate quiz options when opening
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
        setStep(1)
        setAnswers({})
      }, 300)
    }
  }, [open])

  const handleContinue = () => {
    if (step === 1) {
      setStep(2)
    } else if (step === 2) {
      // Verify answers
      const allCorrect = quizPositions.every(
        pos => answers[pos] === mnemonicWords[pos - 1]
      )
      if (allCorrect) {
        setIsBackedUp(true)
        setStep(3)
      }
    }
  }

  const handleRestart = () => {
    setStep(1)
    setAnswers({})
  }

  const allAnswered = quizPositions.every(pos => answers[pos])

  const getTitle = () => {
    if (step === 1) return "你的助记词"
    if (step === 2) return "备份钱包"
    return ""
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-[#15121b] rounded-t-[24px] p-0 border-0 outline-none flex flex-col">
        
        {/* Header — hidden on success step */}
        {step < 3 && (
          <header className="flex items-center gap-3 px-4 py-4 border-b border-[#2c2832] shrink-0">
            {step > 1 ? (
              <button onClick={() => setStep(step - 1)} className="p-1">
                <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="text-[17px] font-semibold text-[#e7e0ed] flex-1">{getTitle()}</h1>
          </header>
        )}

        {/* Step 1: Display Mnemonic */}
        {step === 1 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto px-4 py-6">
              <h2 className="text-[20px] font-semibold text-[#e7e0ed] text-center mb-6">抄写助记词到纸上</h2>
              
              {/* Mnemonic Grid */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {mnemonicWords.map((word, index) => (
                  <div
                    key={index}
                    className="bg-[#211e27] border border-[#2c2832] rounded-[12px] p-3 text-center"
                  >
                    <span className="text-[11px] text-[#958ea0] block mb-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[15px] font-medium text-[#e7e0ed]">{word}</span>
                  </div>
                ))}
              </div>

              {/* Warning Banner */}
              <div className="flex items-start gap-3 p-4 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-[14px]">
                <Shield className="w-5 h-5 text-[#ef4444] shrink-0 mt-0.5" />
                <p className="text-[13px] text-[#ef4444] leading-relaxed">
                  警告：不要分享、不要截图、不要保存到云端。助记词一旦泄露，你的资产就没了。
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4 shrink-0">
              <button
                onClick={handleContinue}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
              >
                继续
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Verification */}
        {step === 2 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-auto px-4 py-6">
              <h2 className="text-[20px] font-semibold text-[#e7e0ed] text-center mb-8">再次确认</h2>
              
              {/* Quiz Questions */}
              <div className="space-y-6">
                {quizPositions.map((pos) => (
                  <div key={pos}>
                    <p className="text-[13px] text-[#958ea0] mb-3">第 {pos} 位助记词</p>
                    <div className="grid grid-cols-3 gap-3">
                      {quizOptions[pos]?.map((option) => (
                        <button
                          key={option}
                          onClick={() => setAnswers(prev => ({ ...prev, [pos]: option }))}
                          className={`py-3 px-4 rounded-[12px] text-[15px] font-medium transition-all ${
                            answers[pos] === option
                              ? "bg-[#a078ff]/15 border-2 border-[#a078ff] text-[#a078ff]"
                              : "bg-[#211e27] border border-[#2c2832] text-[#e7e0ed] hover:border-[#494454]"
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
            <div className="px-4 pb-8 pt-4 space-y-3 shrink-0">
              <button
                onClick={handleContinue}
                disabled={!allAnswered}
                className={`w-full py-4 rounded-[8px] text-[16px] font-semibold flex items-center justify-center gap-2 transition-all ${
                  allAnswered
                    ? "bg-[#a078ff] text-[#340080]"
                    : "bg-[#2c2832] text-[#958ea0]"
                }`}
                style={allAnswered ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : {}}
              >
                验证并继续
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={handleRestart}
                className="w-full py-4 rounded-[8px] text-[16px] font-medium bg-[#211e27] border border-[#2c2832] text-[#e7e0ed]"
              >
                重新开始备份
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              {/* Icon */}
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full bg-[#22c55e]/10 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#22c55e]/20 flex items-center justify-center">
                    <Check className="w-8 h-8 text-[#22c55e]" strokeWidth={2.5} />
                  </div>
                </div>
                {/* Shield badge */}
                <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#15121b] flex items-center justify-center border-2 border-[#2c2832]">
                  <KeyRound className="w-4 h-4 text-[#a078ff]" strokeWidth={1.8} />
                </div>
              </div>

              <h2 className="text-[24px] font-semibold text-[#e7e0ed] mb-3 text-balance text-center">
                备份成功
              </h2>
              <p className="text-[15px] text-[#958ea0] text-center leading-relaxed mb-10 text-pretty">
                你的助记词已安全记录。请妥善保管，切勿泄露给任何人。
              </p>

              {/* Info cards */}
              <div className="w-full space-y-3">
                <div className="flex items-center gap-3 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[14px]">
                  <div className="w-8 h-8 rounded-[8px] bg-[#22c55e]/10 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-[#22c55e]" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-[#e7e0ed]">助记词已验证</p>
                    <p className="text-[12px] text-[#958ea0] mt-0.5">12 个词均已正确确认</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 bg-[#211e27] border border-[#2c2832] rounded-[14px]">
                  <div className="w-8 h-8 rounded-[8px] bg-[#a078ff]/10 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-[#a078ff]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <p className="text-[14px] font-medium text-[#e7e0ed]">钱包已受保护</p>
                    <p className="text-[12px] text-[#958ea0] mt-0.5">即使设备丢失也可恢复资产</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="px-4 pb-8 pt-4 shrink-0">
              <button
                onClick={() => { onComplete?.(); onClose() }}
                className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
                style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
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
