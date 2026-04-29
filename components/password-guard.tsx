'use client'

import { useState, useEffect } from 'react'
import { Lock, Eye, EyeOff, Download, Upload, X } from 'lucide-react'
import { Logo } from './logo'

export function PasswordGuard({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [canInstall, setCanInstall] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  const CORRECT_PASSWORD = 'Omniporta2026' // 修改这里设置你的密码

  useEffect(() => {
    // 临时禁用自动登录，用于预览密码页
    // const saved = localStorage.getItem('app_authenticated')
    // if (saved === 'true') {
    //   setIsAuthenticated(true)
    // }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    // 检测是否是 iOS
    const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    // 处理 PWA 安装提示 (仅 Android Chrome 支持)
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setCanInstall(true)
    }

    // 注册 service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker 注册失败时忽略
      })
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    
    // 检查是否已安装
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setCanInstall(false)
    } else {
      // 在移动设备上显示按钮
      const isMobile = /Android|iPhone|iPad|iPod|Opera Mini/i.test(navigator.userAgent)
      if (isMobile) {
        setCanInstall(true)
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    // iOS 需要手动引导
    if (isIOS) {
      setShowIOSGuide(true)
      return
    }
    
    // Android Chrome 可以直接触发安装
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        setCanInstall(false)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true)
      localStorage.setItem('app_authenticated', 'true')
      setPassword('')
    } else {
      setError('密码错误，请重试')
      setPassword('')
    }
  }

  if (isLoading) {
    return null
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-[#0a0810] flex items-center justify-center z-50">
        <div className="w-full max-w-sm px-6">
          {/* Logo */}
          <div className="flex flex-col items-center gap-2 mb-12">
            <div className="w-16 h-16 rounded-full bg-[#a078ff]/10 flex items-center justify-center">
              <Logo className="w-8 h-8" />
            </div>
            <h1 className="text-[24px] font-bold text-[#e7e0ed]">Omniporta</h1>
          </div>

          {/* Password Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[14px] text-[#958ea0] mb-2">输入访问密码</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="请输入密码"
                  className="w-full px-4 py-3 bg-[#1a1720] border border-[#2c2832] rounded-[12px] text-[#e7e0ed] placeholder:text-[#494454] outline-none focus:border-[#a078ff] transition-colors"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#958ea0] hover:text-[#a078ff] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="px-3 py-2 rounded-[8px] bg-[#ef4444]/10 border border-[#ef4444]/30">
                <p className="text-[13px] text-[#ef4444]">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!password}
              className={`w-full h-12 rounded-[12px] text-[15px] font-semibold transition-all flex items-center justify-center gap-2 ${
                password
                  ? 'bg-[#a078ff] text-[#1a1425] active:scale-[0.98]'
                  : 'bg-[#2c2832] text-[#958ea0]'
              }`}
              style={password ? { boxShadow: '0 0 20px rgba(160,120,255,0.25)' } : {}}
            >
              <Lock className="w-4 h-4" />
              进入应用
            </button>
          </form>

          {/* Install to Home Screen Button - 仅在手机上显示 */}
          {canInstall && (
            <button
              onClick={handleInstall}
              className="mt-4 w-full h-12 rounded-[12px] bg-[#211e27] border border-[#2c2832] text-[#a078ff] text-[15px] font-semibold transition-all flex items-center justify-center gap-2 hover:border-[#a078ff]/30"
            >
              <Download className="w-4 h-4" />
              添加到主屏幕
            </button>
          )}

          {/* Footer */}
          <p className="text-center text-[12px] text-[#494454] mt-8">
            这是一个私密项目，请输入密码访问
          </p>

          {/* iOS Install Guide Modal */}
          {showIOSGuide && (
            <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-4">
              <div className="w-full max-w-sm bg-[#1a1720] rounded-[20px] p-5 mb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[17px] font-semibold text-[#e7e0ed]">添加到主屏幕</h3>
                  <button 
                    onClick={() => setShowIOSGuide(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-[#2c2832]"
                  >
                    <X className="w-4 h-4 text-[#958ea0]" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#a078ff]/20 flex items-center justify-center shrink-0">
                      <span className="text-[14px] font-bold text-[#a078ff]">1</span>
                    </div>
                    <div>
                      <p className="text-[14px] text-[#e7e0ed]">点击底部的 <Upload className="w-4 h-4 inline text-[#a078ff]" /> 分享按钮</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#a078ff]/20 flex items-center justify-center shrink-0">
                      <span className="text-[14px] font-bold text-[#a078ff]">2</span>
                    </div>
                    <div>
                      <p className="text-[14px] text-[#e7e0ed]">向下滑动，点击「添加到主屏幕」</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#a078ff]/20 flex items-center justify-center shrink-0">
                      <span className="text-[14px] font-bold text-[#a078ff]">3</span>
                    </div>
                    <div>
                      <p className="text-[14px] text-[#e7e0ed]">点击右上角「添加」完成安装</p>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-5 w-full h-12 rounded-[12px] bg-[#a078ff] text-[#1a1425] text-[15px] font-semibold"
                >
                  知道了
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return <>{children}</>
}
