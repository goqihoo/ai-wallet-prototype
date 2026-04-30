"use client"

import { ChevronLeft, Lock } from "lucide-react"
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

// Face ID 扫描动效组件
function FaceIdScanner() {
  const [scanPhase, setScanPhase] = useState(0) // 0-3 四个阶段
  
  useEffect(() => {
    const interval = setInterval(() => {
      setScanPhase(prev => (prev + 1) % 4)
    }, 800)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative w-28 h-28">
      {/* 外层发光效果 */}
      <div 
        className="absolute inset-[-8px] rounded-[24px] transition-opacity duration-500"
        style={{
          background: 'radial-gradient(circle, rgba(160,120,255,0.15) 0%, transparent 70%)',
          opacity: scanPhase === 3 ? 1 : 0.3,
        }}
      />
      
      {/* 角框 SVG - 带发光动效 */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 112 112" fill="none">
        <defs>
          <linearGradient id="cornerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a078ff" />
            <stop offset="100%" stopColor="#d0bcff" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* 四个角框 - 依次高亮 */}
        <path 
          d="M12 32V16a4 4 0 0 1 4-4h16" 
          stroke={scanPhase >= 0 ? "url(#cornerGradient)" : "#494454"} 
          strokeWidth="3" 
          strokeLinecap="round"
          filter={scanPhase >= 0 ? "url(#glow)" : "none"}
          className="transition-all duration-300"
        />
        <path 
          d="M80 12h16a4 4 0 0 1 4 4v16" 
          stroke={scanPhase >= 1 ? "url(#cornerGradient)" : "#494454"} 
          strokeWidth="3" 
          strokeLinecap="round"
          filter={scanPhase >= 1 ? "url(#glow)" : "none"}
          className="transition-all duration-300"
        />
        <path 
          d="M100 80v16a4 4 0 0 1-4 4H80" 
          stroke={scanPhase >= 2 ? "url(#cornerGradient)" : "#494454"} 
          strokeWidth="3" 
          strokeLinecap="round"
          filter={scanPhase >= 2 ? "url(#glow)" : "none"}
          className="transition-all duration-300"
        />
        <path 
          d="M32 100H16a4 4 0 0 1-4-4V80" 
          stroke={scanPhase >= 3 ? "url(#cornerGradient)" : "#494454"} 
          strokeWidth="3" 
          strokeLinecap="round"
          filter={scanPhase >= 3 ? "url(#glow)" : "none"}
          className="transition-all duration-300"
        />
      </svg>
      
      {/* 扫描线 */}
      <div 
        className="absolute left-3 right-3 h-[2px] bg-gradient-to-r from-transparent via-[#a078ff] to-transparent rounded-full"
        style={{
          top: `${15 + (scanPhase * 23)}%`,
          boxShadow: '0 0 8px 2px rgba(160,120,255,0.6)',
          transition: 'top 0.7s ease-in-out',
        }}
      />
      
      {/* 中心面部图标 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="w-16 h-16 rounded-[14px] bg-[#211e27]/80 backdrop-blur flex items-center justify-center border transition-all duration-500"
          style={{
            borderColor: scanPhase === 3 ? '#a078ff' : '#37333d',
            boxShadow: scanPhase === 3 ? '0 0 20px rgba(160,120,255,0.4)' : 'none',
          }}
        >
          {/* 面部特征 SVG */}
          <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
            {/* 左眼 */}
            <circle 
              cx="14" cy="16" r="2" 
              fill={scanPhase >= 1 ? "#a078ff" : "#958ea0"}
              className="transition-colors duration-300"
            />
            {/* 右眼 */}
            <circle 
              cx="26" cy="16" r="2" 
              fill={scanPhase >= 1 ? "#a078ff" : "#958ea0"}
              className="transition-colors duration-300"
            />
            {/* 鼻子 */}
            <path 
              d="M20 18v6" 
              stroke={scanPhase >= 2 ? "#a078ff" : "#958ea0"} 
              strokeWidth="2" 
              strokeLinecap="round"
              className="transition-colors duration-300"
            />
            {/* 嘴巴 */}
            <path 
              d="M14 28c1.5 2 3.5 3 6 3s4.5-1 6-3" 
              stroke={scanPhase >= 3 ? "#a078ff" : "#958ea0"} 
              strokeWidth="2" 
              strokeLinecap="round"
              className="transition-colors duration-300"
            />
          </svg>
        </div>
      </div>
      
      {/* 扫描完成的粒子效果 */}
      {scanPhase === 3 && (
        <>
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-[#a078ff] animate-ping"
              style={{
                left: `${20 + Math.cos(i * Math.PI / 4) * 40}%`,
                top: `${20 + Math.sin(i * Math.PI / 4) * 40}%`,
                animationDelay: `${i * 0.1}s`,
                animationDuration: '1s',
              }}
            />
          ))}
        </>
      )}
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

        {/* Face ID Scanner Animation */}
        <div className="flex-1 flex flex-col items-center justify-center min-h-0">
          <FaceIdScanner />
          
          {/* 扫描状态提示 */}
          <p className="mt-6 text-[14px] text-[#958ea0] animate-pulse">
            {t("biometric.scanning") || "正在识别面容..."}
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
