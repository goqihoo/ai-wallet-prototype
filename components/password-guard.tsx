'use client'

import { useState, useEffect } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { Logo } from './logo'
import { useTranslation } from '@/lib/language-context'
import { useAppTheme } from '@/lib/theme-context'

export function PasswordGuard({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const CORRECT_PASSWORD = 'Omniporta2026'

  useEffect(() => {
    // Check if authentication is saved in localStorage
    const saved = localStorage.getItem('app_authenticated')
    if (saved === 'true') {
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true)
      localStorage.setItem('app_authenticated', 'true')
      setPassword('')
    } else {
      setError(t('password.wrongPassword'))
      setPassword('')
    }
  }

  if (isLoading) {
    return null
  }

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-background text-foreground flex items-center justify-center z-50">
        <div className="w-full max-w-sm px-6">
          {/* Logo */}
          <div className="flex flex-col items-center gap-2 mb-12">
            <div className="w-16 h-16 rounded-full bg-primary-weak flex items-center justify-center">
              <Logo className="w-8 h-8" />
            </div>
            <h1 className="text-[24px] font-bold text-foreground">Omniporta</h1>
          </div>

          {/* Password Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm text-muted-foreground mb-2">{t('password.enterPassword')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder={t('password.placeholder')}
                  className={`w-full px-4 py-3 rounded-[12px] bg-surface-container text-foreground placeholder:text-muted-foreground outline-none transition-colors ${isLightMode ? "" : "border border-outline-variant focus:border-primary"}`}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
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
              <div className="px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/30">
                <p className="text-xs text-destructive">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!password}
              className={`w-full h-12 rounded-[12px] text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                password
                  ? 'bg-primary-container text-on-primary-container active:scale-[0.98]'
                  : 'bg-surface-container-highest text-muted-foreground cursor-not-allowed'
              }`}
              style={password ? { boxShadow: '0 0 20px var(--primary-accent)' } : {}}
            >
              <Lock className="w-4 h-4" />
              {t('password.enter')}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-8">
            {t('password.privateProject')}
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
