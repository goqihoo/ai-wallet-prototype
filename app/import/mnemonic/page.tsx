"use client"

import { useState } from "react"
import { ChevronLeft, HelpCircle, ClipboardPaste, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ImportStepIndicator } from "@/components/import-step-indicator"

export default function ImportMnemonicPage() {
  const [mnemonic, setMnemonic] = useState("")
  const router = useRouter()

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
        <ImportStepIndicator currentStep={1} />
        <div className="w-10" />
      </header>
      <div className="h-px bg-surface-container-highest mx-4 shrink-0" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 pt-6 min-h-0">
        {/* Title section */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <h1
              className="text-[24px] font-semibold text-foreground tracking-[-0.01em]"
              style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
            >
              导入助记词
            </h1>
            <button className="flex items-center justify-center w-6 h-6 rounded-full border border-outline hover:bg-surface-container-high transition-colors">
              <HelpCircle className="w-4 h-4 text-primary-container" />
            </button>
          </div>
          <p className="text-sm text-[#cbc3d7]">
            用 12 或 24 个单词恢复你的钱包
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
                    className="bg-surface-container-highest border border-[#37333d] rounded-[10px] px-3 py-2.5"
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
                  清除重填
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
              placeholder="例如: abandon ability able about above absent absorb abstract absurd abuse access accident..."
              className="w-full h-[140px] px-4 py-4 bg-transparent text-sm text-foreground placeholder:text-on-surface-variant resize-none focus:outline-none leading-6"
              autoFocus
            />
            {/* Paste button */}
            <button
              onClick={handlePaste}
              className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#37333d] transition-colors"
            >
              <ClipboardPaste className="w-4 h-4 text-primary-container" />
              <span className="text-sm font-medium text-primary-container">粘贴</span>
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
          className={`flex items-center justify-center w-full h-14 rounded-lg text-base font-semibold transition-all active:scale-[0.98] ${
            isValid
              ? "bg-[#a078ff] hover:bg-[#b090ff] text-[#340080]"
              : "bg-[rgba(160,120,255,0.2)] text-[rgba(224,212,255,0.3)] cursor-not-allowed"
          }`}
          style={isValid ? { boxShadow: "0 0 20px rgba(160,120,255,0.30)" } : undefined}
        >
          验证并导入
        </button>
      </footer>
    </div>
  )
}
