"use client"

import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useState, useEffect } from "react"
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

// Face ID 翻转动效组件
function FaceIdScanner() {
  return (
    <div className="relative flex items-center justify-center" style={{ perspective: "400px" }}>
      {/* 外层绿色发光 */}
      <div
        className="absolute w-36 h-36 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(48,209,88,0.15) 0%, transparent 70%)" }}
      />
      {/* 翻转的人脸图标 */}
      <div
        className="relative w-28 h-28 flex items-center justify-center"
        style={{ animation: "faceFlip 3s ease-in-out infinite" }}
      >
        <FaceIdIcon className="w-28 h-28 text-[#30D158]" />
      </div>
      <style>{`
        @keyframes faceFlip {
          0%   { transform: rotateY(0deg); }
          40%  { transform: rotateY(0deg); }
          50%  { transform: rotateY(90deg); }
          60%  { transform: rotateY(180deg); }
          100% { transform: rotateY(180deg); }
        }
      `}</style>
    </div>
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
      <main className="flex-1 flex flex-col items-center px-5 min-h-0">

        {/* Face ID 翻转动效 - 顶部 */}
        <div className="flex flex-col items-center pt-8 pb-6 shrink-0">
          <FaceIdScanner />
          <p className="mt-5 text-[14px] text-[#30D158] animate-pulse tracking-wide">
            {t("biometric.scanning") || "正在识别面容..."}
          </p>
        </div>

        {/* 标题和描述 - 垂直居中 */}
        <div className="flex-1 flex flex-col items-center justify-center text-center pb-6">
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
