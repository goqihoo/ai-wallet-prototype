"use client"

import { useState } from "react"
import { ChevronLeft, HelpCircle, ClipboardPaste } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ImportStepIndicator } from "@/components/import-step-indicator"

export default function ImportPrivateKeyPage() {
  const [privateKey, setPrivateKey] = useState("")
  const router = useRouter()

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
    <div className="h-screen overflow-hidden flex flex-col bg-surface-container relative">
      <ImportStepIndicator currentStep={1} />
      {/* Header with back button */}
      <header className="flex items-center px-4 pt-12 pb-2 shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" />
        </Link>
      </header>

      {/* Divider */}
      <div className="h-px bg-outline mx-4 shrink-0" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 pt-6 min-h-0">
        {/* Title section */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <h1
              className="text-[24px] font-semibold text-foreground tracking-[-0.01em]"
              style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
            >
              导入私钥
            </h1>
            <button className="flex items-center justify-center w-6 h-6 rounded-full border border-outline hover:bg-surface-container-high transition-colors">
              <HelpCircle className="w-4 h-4 text-primary-container" />
            </button>
          </div>
          <p className="text-sm text-[#cbc3d7]">
            在文本框输入你的私钥
          </p>
        </div>

        {/* Textarea container */}
        <div className="relative bg-surface-container-high border border-outline rounded-xl overflow-hidden shrink-0">
          <textarea
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
            placeholder="在此输入或粘贴你的私钥..."
            className="w-full h-[140px] px-4 py-4 pr-20 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant resize-none focus:outline-none leading-6 "
          />
          {/* Paste button */}
          <button
            onClick={handlePaste}
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#37333d] hover:bg-outline transition-colors"
          >
            <ClipboardPaste className="w-4 h-4 text-primary-container" />
            <span className="text-sm font-medium text-primary-container">粘贴</span>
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
          className={`flex items-center justify-center w-full h-14 rounded-lg text-base font-semibold transition-all active:scale-[0.98] ${
            isValid
              ? "bg-[#a078ff] hover:bg-[#b090ff] text-[#340080]"
              : "bg-[rgba(160,120,255,0.3)] text-[rgba(52,0,128,0.5)] cursor-not-allowed"
          }`}
          style={isValid ? { boxShadow: '0 0 20px rgba(160,120,255,0.30)' } : undefined}
        >
          导入钱包
        </button>
      </footer>
    </div>
  )
}
