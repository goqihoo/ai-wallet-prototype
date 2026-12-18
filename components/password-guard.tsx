'use client'

import { useState, useEffect } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { Logo } from './logo'
import { useTranslation } from '@/lib/language-context'
import { useAppTheme } from '@/lib/theme-context'

const PASSWORD_SALT = '0b4b88109a2adbbd792cbb8ed28a3ae5'
const PASSWORD_HASH = 'vMTkVQh1Fxv/UAfLzvV0hb4C1cB+hNyhNKfkBswPvNM='

async function matchesPassword(password: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(PASSWORD_SALT), iterations: 600_000, hash: 'SHA-256' },
    key,
    256
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits))) === PASSWORD_HASH
}

export function PasswordGuard({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if authentication is saved in localStorage
    const saved = localStorage.getItem('app_authenticated')
    if (saved === PASSWORD_SALT) {
      setIsAuthenticated(true)
    }
    setIsLoading(false)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!crypto.subtle) {
      setError('Please open this prototype via HTTPS or localhost.')
      return
    }

    if (await matchesPassword(password)) {
      setIsAuthenticated(true)
      localStorage.setItem('app_authenticated', PASSWORD_SALT)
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
            <Logo className="w-16 h-16" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Veyra</h1>
            <p className="text-sm text-muted-foreground">{t('brand.descriptor')}</p>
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
