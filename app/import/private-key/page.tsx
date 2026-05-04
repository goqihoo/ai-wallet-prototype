"use client"

import { useState } from "react"
import { ChevronLeft, ClipboardPaste } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { StepIndicator } from "@/components/step-indicator"
import { HelpTip } from "@/components/help-tip"
import { useTranslation } from "@/lib/language-context"

export default function ImportPrivateKeyPage() {
  const [privateKey, setPrivateKey] = useState("")
  const router = useRouter()
  const { t } = useTranslation()

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      setPrivateKey(text)
    } catch (err) {
      console.error("Failed to read clipboard")
    }
  }

  const handleSubmit = () => {
    // Validate private key (simplified check - should be 64 hex chars or start with 0x)
    if (privateKey.trim().length >= 64) {
      router.push("/import/biometric")
    }
  }

  const isValid = privateKey.trim().length >= 64

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 pb-3 shrink-0 border-b border-outline-variant/20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}>
        <Link href="/" className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </Link>
        <StepIndicator currentStep={1} totalSteps={3} />
        <div className="w-10" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 pt-6 min-h-0">
        {/* Title section */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              {t("import.privateKey.title")}
            </h1>
            <HelpTip
              title={t("import.privateKey.helpTitle")}
              description={t("import.privateKey.helpDesc")}
              closeLabel={t("common.gotIt")}
            />
          </div>
          <p className="text-sm text-on-surface-variant">
            {t("import.privateKey.subtitle")}
          </p>
        </div>

        {/* Textarea container */}
        <div className="relative bg-surface-container border border-outline-variant/60 rounded-xl overflow-hidden shrink-0">
          <textarea
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            placeholder={t("import.privateKey.placeholder")}
            className="w-full h-[140px] px-4 py-4 pr-20 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant/60 resize-none focus:outline-none leading-6"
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

        {/* Spacer */}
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
          {t("import.privateKey.submit")}
        </button>
      </footer>
    </div>
  )
}
