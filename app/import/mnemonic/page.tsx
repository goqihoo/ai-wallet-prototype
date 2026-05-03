"use client"

import { useState } from "react"
import { ChevronLeft, ClipboardPaste, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { StepIndicator } from "@/components/step-indicator"
import { HelpTip } from "@/components/help-tip"
import { useTranslation } from "@/lib/language-context"

export default function ImportMnemonicPage() {
  const [mnemonic, setMnemonic] = useState("")
  const router = useRouter()
  const { t } = useTranslation()

  const words = mnemonic.trim() === "" ? [] : mnemonic.trim().split(/\s+/)
  const isValid = words.length === 12 || words.length === 24
  const hasWords = words.length > 0

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setMnemonic(text)
    } catch {
      // clipboard not available
    }
  }

  const handleClear = () => {
    setMnemonic("")
  }

  const handleSubmit = () => {
    if (isValid) {
      router.push("/import/biometric")
    }
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-surface-container">
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-3 pb-3 shrink-0 border-b border-outline-variant/20">
        <Link href="/" className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </Link>
        <StepIndicator currentStep={1} totalSteps={3} />
        <div className="w-10" />
      </header>
      <div className="h-px bg-surface-container-highest mx-4 shrink-0" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 pt-6 min-h-0">
        {/* Title section */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              {t("import.mnemonic.title")}
            </h1>
            <HelpTip
              title={t("import.mnemonic.helpTitle")}
              description={t("import.mnemonic.helpDesc")}
              closeLabel={t("common.gotIt")}
            />
          </div>
          <p className="text-sm text-on-surface-variant">
            {t("import.mnemonic.subtitle")}
          </p>
        </div>

        {/* Word grid (shown when valid words entered) */}
        {isValid ? (
          <div className="shrink-0">
            <div className="bg-surface-container-high border border-outline rounded-xl p-4">
              <div className="grid grid-cols-3 gap-3">
                {words.slice(0, 24).map((word, index) => (
                  <div
                    key={index}
                    className="bg-surface-container-highest border border-outline-variant rounded-xl px-3 py-2.5"
                  >
                    <p className="text-[11px] text-on-surface-variant mb-0.5">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="text-sm font-semibold text-foreground leading-tight">
                      {word}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clear button */}
              <div className="flex justify-end mt-3">
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-foreground transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t("import.mnemonic.clear")}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Textarea (shown when editing) */
          <div className="relative bg-surface-container-high border border-outline rounded-xl overflow-hidden shrink-0">
            <textarea
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder={t("import.mnemonic.placeholder")}
              className="w-full h-[140px] px-4 py-4 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant/60 resize-none focus:outline-none leading-6"
              autoFocus
            />
            {/* Paste button */}
            <button
              onClick={handlePaste}
              className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-surface-container-highest transition-colors"
            >
              <ClipboardPaste className="w-4 h-4 text-primary-container" />
              <span className="text-sm font-medium text-primary-container">{t("common.paste")}</span>
            </button>
          </div>
        )}

        <div className="flex-1" />
      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0">
        <button
          onClick={handleSubmit}
          disabled={!isValid}
          className={`flex items-center justify-center w-full h-14 rounded-2xl text-base font-semibold transition-all active:scale-[0.98] ${
            isValid
              ? "bg-primary-container text-on-primary-container glow-primary"
              : "bg-primary-weak text-on-surface-variant/40 cursor-not-allowed"
          }`}
        >
          {t("import.mnemonic.submit")}
        </button>
      </footer>
    </div>
  )
}
