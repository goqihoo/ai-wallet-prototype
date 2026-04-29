"use client"

import { useState } from "react"
import { ChevronLeft, HelpCircle, ClipboardPaste, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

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
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Header */}
      <header className="flex items-center px-4 pt-12 pb-2 shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#211e27] transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
        </Link>
      </header>

      <div className="h-px bg-[#2c2832] mx-4 shrink-0" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 pt-6 min-h-0">
        {/* Title section */}
        <div className="mb-6 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <h1
              className="text-[24px] font-semibold text-[#e7e0ed] tracking-[-0.01em]"
              style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
            >
              导入助记词
            </h1>
            <button className="flex items-center justify-center w-6 h-6 rounded-full border border-[#494454] hover:bg-[#211e27] transition-colors">
              <HelpCircle className="w-4 h-4 text-[#a078ff]" />
            </button>
          </div>
          <p className="text-[15px] text-[#cbc3d7]">
            用 12 或 24 个单词恢复你的钱包
          </p>
        </div>

        {/* Word grid (shown when valid words entered) */}
        {isValid ? (
          <div className="shrink-0">
            <div className="bg-[#211e27] border border-[#494454] rounded-[16px] p-4">
              <div className="grid grid-cols-3 gap-3">
                {words.slice(0, 24).map((word, index) => (
                  <div
                    key={index}
                    className="bg-[#2c2832] border border-[#37333d] rounded-[10px] px-3 py-2.5"
                  >
                    <p className="text-[11px] text-[#958ea0] mb-0.5">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="text-[14px] font-semibold text-[#e7e0ed] leading-tight">
                      {word}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clear button */}
              <div className="flex justify-end mt-3">
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 text-[13px] text-[#958ea0] hover:text-[#e7e0ed] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  清除重填
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Textarea (shown when editing) */
          <div className="relative bg-[#211e27] border border-[#494454] rounded-[16px] overflow-hidden shrink-0">
            <textarea
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="例如: abandon ability able about above absent absorb abstract absurd abuse access accident..."
              className="w-full h-[140px] px-4 py-4 bg-transparent text-[15px] text-[#e7e0ed] placeholder:text-[#958ea0] resize-none focus:outline-none leading-6"
              autoFocus
            />
            {/* Paste button */}
            <button
              onClick={handlePaste}
              className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] hover:bg-[#37333d] transition-colors"
            >
              <ClipboardPaste className="w-4 h-4 text-[#a078ff]" />
              <span className="text-[14px] font-medium text-[#a078ff]">粘贴</span>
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
          className={`flex items-center justify-center w-full h-14 rounded-[8px] text-[16px] font-semibold transition-all active:scale-[0.98] ${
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
