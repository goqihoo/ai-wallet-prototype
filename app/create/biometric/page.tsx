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

// Face ID 图标组件 - 支持静态/动画两种状态
function FaceIdScanner({ isAnimating }: { isAnimating: boolean }) {
  return (
    <div className="relative flex items-center justify-center" style={{ perspective: "400px" }}>
      {/* 外层发光 - 动画时绿色，静态时紫色 */}
      <div
        className="absolute w-36 h-36 rounded-full transition-all duration-500"
        style={{ 
          background: isAnimating 
            ? "radial-gradient(circle, rgba(48,209,88,0.2) 0%, transparent 70%)" 
            : "radial-gradient(circle, rgba(160,120,255,0.1) 0%, transparent 70%)" 
        }}
      />
      {/* 人脸图标 - 点击后才有翻转动画 */}
      <div
        className="relative w-28 h-28 flex items-center justify-center transition-all duration-300"
        style={{ 
          animation: isAnimating ? "faceFlip 3s ease-in-out infinite" : "none",
          transform: isAnimating ? undefined : "rotateY(0deg)",
        }}
      >
        <FaceIdIcon className={`w-28 h-28 transition-colors duration-500 ${isAnimating ? "text-[#30D158]" : "text-[#a078ff]"}`} />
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
  
  const [isScanning, setIsScanning] = useState(false)
  const [scanComplete, setScanComplete] = useState(false)

  const handleEnableFaceId = () => {
    if (isScanning) return
    setIsScanning(true)
    // 模拟扫描完成
    setTimeout(() => {
      setScanComplete(true)
    }, 3000)
  }

  // 扫描完成后跳转
  useEffect(() => {
    if (scanComplete) {
      const timer = setTimeout(() => {
        window.location.href = successUrl
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [scanComplete, successUrl])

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

        {/* Face ID 图标 - 顶部 */}
        <div className="flex flex-col items-center pt-10 shrink-0">
          <FaceIdScanner isAnimating={isScanning} />
          {isScanning && (
            <p className="mt-6 text-[14px] text-[#30D158] animate-pulse tracking-wide">
              {t("biometric.scanning") || "正在识别面容..."}
            </p>
          )}
        </div>

        {/* 标题和描述 - 动画下方，有较大间距 */}
        <div className="flex flex-col items-center text-center mt-16">
          <h1
            className="text-[28px] font-semibold text-[#e7e0ed] mb-4 leading-9 tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
          >
            {t("biometric.title")}
          </h1>
          <p className="text-[16px] text-[#cbc3d7] leading-7 px-6">
            {t("biometric.description")}
          </p>
        </div>

      </main>

      {/* Bottom CTA */}
      <footer className="px-5 pb-10 pt-4 shrink-0">
        <button
          onClick={handleEnableFaceId}
          disabled={isScanning}
          className={`flex items-center justify-center w-full h-14 rounded-[8px] text-[16px] font-semibold transition-all active:scale-[0.98] ${
            isScanning 
              ? "bg-[#30D158] text-white" 
              : "bg-[#a078ff] hover:bg-[#b090ff] text-[#340080]"
          }`}
          style={{ boxShadow: isScanning ? '0 0 20px rgba(48,209,88,0.30)' : '0 0 20px rgba(160,120,255,0.30)' }}
        >
          {isScanning ? (t("biometric.scanning") || "正在识别...") : t("biometric.enable")}
        </button>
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
