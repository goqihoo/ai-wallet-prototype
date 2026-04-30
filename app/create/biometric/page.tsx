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

// Face ID 扫描动效组件 - iPhone风格绿色人脸网格
function FaceIdScanner() {
  const [scanProgress, setScanProgress] = useState(0) // 0-100 扫描进度
  const [isScanning, setIsScanning] = useState(true)
  
  useEffect(() => {
    if (!isScanning) return
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          return 0 // 循环扫描
        }
        return prev + 2
      })
    }, 50)
    return () => clearInterval(interval)
  }, [isScanning])

  const greenColor = "#30D158" // iPhone绿色
  const gridOpacity = Math.min(scanProgress / 50, 1)

  return (
    <div className="relative w-48 h-48">
      {/* 外层绿色发光 */}
      <div 
        className="absolute inset-[-20px] rounded-full transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle, rgba(48,209,88,${0.1 + gridOpacity * 0.1}) 0%, transparent 70%)`,
        }}
      />
      
      {/* 扫描框四角 */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 192 192" fill="none">
        <defs>
          <filter id="greenGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* 四个圆角框 */}
        <path d="M16 56V24a8 8 0 0 1 8-8h32" stroke={greenColor} strokeWidth="4" strokeLinecap="round" filter="url(#greenGlow)" />
        <path d="M136 16h32a8 8 0 0 1 8 8v32" stroke={greenColor} strokeWidth="4" strokeLinecap="round" filter="url(#greenGlow)" />
        <path d="M176 136v32a8 8 0 0 1-8 8h-32" stroke={greenColor} strokeWidth="4" strokeLinecap="round" filter="url(#greenGlow)" />
        <path d="M56 176H24a8 8 0 0 1-8-8v-32" stroke={greenColor} strokeWidth="4" strokeLinecap="round" filter="url(#greenGlow)" />
      </svg>

      {/* 人脸网格 - iPhone风格 */}
      <div className="absolute inset-6 flex items-center justify-center">
        <svg 
          className="w-full h-full" 
          viewBox="0 0 160 160" 
          fill="none"
          style={{ opacity: gridOpacity }}
        >
          <defs>
            <filter id="faceGlow">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* 脸部轮廓 - 椭圆形网格线 */}
          <ellipse cx="80" cy="85" rx="50" ry="60" stroke={greenColor} strokeWidth="1.5" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 20 ? 1 : 0} className="transition-opacity duration-300" />
          <ellipse cx="80" cy="85" rx="40" ry="50" stroke={greenColor} strokeWidth="1" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 30 ? 0.8 : 0} className="transition-opacity duration-300" />
          <ellipse cx="80" cy="85" rx="30" ry="38" stroke={greenColor} strokeWidth="1" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 40 ? 0.6 : 0} className="transition-opacity duration-300" />
          
          {/* 横向网格线 */}
          {[45, 60, 75, 90, 105, 120].map((y, i) => (
            <path 
              key={`h-${i}`}
              d={`M${40 + i * 2} ${y} Q80 ${y + (i % 2 === 0 ? 5 : -5)} ${120 - i * 2} ${y}`}
              stroke={greenColor} 
              strokeWidth="0.8" 
              fill="none"
              filter="url(#faceGlow)"
              opacity={scanProgress > (25 + i * 10) ? 0.7 : 0}
              className="transition-opacity duration-200"
            />
          ))}
          
          {/* 纵向网格线 */}
          {[55, 70, 80, 90, 105].map((x, i) => (
            <path 
              key={`v-${i}`}
              d={`M${x} 35 Q${x + (i === 2 ? 0 : (i < 2 ? -8 : 8))} 85 ${x} 135`}
              stroke={greenColor} 
              strokeWidth="0.8" 
              fill="none"
              filter="url(#faceGlow)"
              opacity={scanProgress > (30 + i * 8) ? 0.6 : 0}
              className="transition-opacity duration-200"
            />
          ))}
          
          {/* 眼睛区域 */}
          <ellipse cx="60" cy="70" rx="12" ry="8" stroke={greenColor} strokeWidth="1.2" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 50 ? 1 : 0} className="transition-opacity duration-300" />
          <ellipse cx="100" cy="70" rx="12" ry="8" stroke={greenColor} strokeWidth="1.2" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 50 ? 1 : 0} className="transition-opacity duration-300" />
          
          {/* 眼睛瞳孔 */}
          <circle cx="60" cy="70" r="4" fill={greenColor} filter="url(#faceGlow)" opacity={scanProgress > 60 ? 1 : 0} className="transition-opacity duration-300" />
          <circle cx="100" cy="70" r="4" fill={greenColor} filter="url(#faceGlow)" opacity={scanProgress > 60 ? 1 : 0} className="transition-opacity duration-300" />
          
          {/* 鼻子 */}
          <path d="M80 78 L76 98 L80 102 L84 98 L80 78" stroke={greenColor} strokeWidth="1.2" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 70 ? 1 : 0} className="transition-opacity duration-300" />
          
          {/* 嘴巴 */}
          <path d="M60 115 Q80 125 100 115" stroke={greenColor} strokeWidth="1.5" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 80 ? 1 : 0} className="transition-opacity duration-300" />
          <path d="M65 115 Q80 120 95 115" stroke={greenColor} strokeWidth="1" fill="none" filter="url(#faceGlow)" opacity={scanProgress > 85 ? 0.8 : 0} className="transition-opacity duration-300" />
        </svg>
      </div>
      
      {/* 扫描线 - 从上到下移动 */}
      <div 
        className="absolute left-6 right-6 h-[2px] rounded-full"
        style={{
          top: `${24 + (scanProgress / 100) * 120}px`,
          background: `linear-gradient(90deg, transparent 0%, ${greenColor} 50%, transparent 100%)`,
          boxShadow: `0 0 12px 3px rgba(48,209,88,0.6)`,
          opacity: scanProgress < 95 ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
      
      {/* 扫描完成的闪烁效果 */}
      {scanProgress >= 95 && (
        <div 
          className="absolute inset-6 rounded-full animate-pulse"
          style={{
            background: `radial-gradient(circle, rgba(48,209,88,0.2) 0%, transparent 70%)`,
          }}
        />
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
