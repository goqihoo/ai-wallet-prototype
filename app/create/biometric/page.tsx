"use client"

import { ChevronLeft, Lock } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { useTranslation } from "@/lib/language-context"

function FaceIdIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Face outline corners */}
      <path d="M7 3H5a2 2 0 0 0-2 2v2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M17 21h2a2 2 0 0 0 2-2v-2" />
      {/* Face features - eyes */}
      <circle cx="9" cy="10" r="0.5" fill="currentColor" />
      <circle cx="15" cy="10" r="0.5" fill="currentColor" />
      {/* Nose */}
      <path d="M12 10v3" />
      {/* Smile */}
      <path d="M9 15c.83 1 1.94 1.5 3 1.5s2.17-.5 3-1.5" />
    </svg>
  )
}

function BiometricSetupContent() {
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const fromExchange = searchParams.get("from") === "exchange"
  const successUrl = fromExchange ? "/create/success?from=exchange" : "/create/success"

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#15121b]">
      {/* Header with back button */}
      <header className="flex items-center px-4 pt-12 pb-2 shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#211e27] transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-[#e7e0ed]" />
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-5 min-h-0">
        {/* Icon with lock badge */}
        <div className="flex justify-center mt-4 mb-6 shrink-0">
          <div className="relative">
            <div className="flex items-center justify-center w-20 h-20 rounded-[20px] bg-[rgba(208,188,255,0.08)] border border-[#494454]">
              <FaceIdIcon className="w-10 h-10 text-[#d0bcff]" />
            </div>
            {/* Lock badge */}
            <div className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full bg-[#211e27] border border-[#494454]">
              <Lock className="w-4 h-4 text-[#d0bcff]" />
            </div>
          </div>
        </div>

        {/* Title and description */}
        <div className="text-center mb-6 shrink-0">
          <h1
            className="text-[28px] font-semibold text-[#e7e0ed] mb-3 leading-9 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            {t("biometric.title")}
          </h1>
          <p className="text-[16px] text-[#cbc3d7] leading-6 px-4">
            {t("biometric.description")}
          </p>
        </div>

        {/* Phone mockup illustration */}
        <div className="flex-1 flex items-center justify-center min-h-0">
          <div className="relative w-[200px] h-[260px]">
            {/* Phone frame */}
            <div className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-[#2c2832] to-[#211e27] border border-[#494454] shadow-2xl overflow-hidden">
              {/* Screen content */}
              <div className="flex flex-col items-center justify-center h-full px-6">
                {/* Face ID scanning area */}
                <div className="relative mb-5">
                  <div className="relative w-20 h-20">
                    {/* Corner brackets */}
                    <svg className="absolute inset-0 w-full h-full text-[#a078ff]" viewBox="0 0 96 96" fill="none">
                      <path d="M8 24V12a4 4 0 0 1 4-4h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      <path d="M72 8h12a4 4 0 0 1 4 4v12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      <path d="M8 72v12a4 4 0 0 0 4 4h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      <path d="M88 72v12a4 4 0 0 1-4 4H72" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-[10px] bg-[#37333d] flex items-center justify-center">
                        <FaceIdIcon className="w-7 h-7 text-[#e7e0ed]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scanning dots indicator */}
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#958ea0] animate-pulse" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#958ea0] animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#958ea0] animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0">
        <Link
          href={successUrl}
          className="flex items-center justify-center w-full h-14 rounded-[8px] bg-[#a078ff] hover:bg-[#b090ff] text-[#340080] text-[16px] font-semibold transition-all active:scale-[0.98]"
          style={{ boxShadow: '0 0 20px rgba(160,120,255,0.30)' }}
        >
          {t("biometric.enable")}
        </Link>
      </footer>
    </div>
  )
}

export default function BiometricSetupPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#15121b]" />}>
      <BiometricSetupContent />
    </Suspense>
  )
}
