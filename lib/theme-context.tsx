'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppTheme =
  | 'violet'
  | 'lavender'
  | 'azure'
  | 'cyan'
  | 'frost'
  | 'sage'
  | 'pearl'
  | 'dusk'

export interface ThemeDefinition {
  id: AppTheme
  nameKey: string
  descKey: string
  mode: 'dark' | 'light'
  /** Preview swatches: [background, primary-container, safe/accent] */
  swatches: [string, string, string]
  className: string
  htmlBg: string
  /** Preview image path shown in the theme selector card */
  previewImage: string
}

export const THEMES: ThemeDefinition[] = [
  // ── Dark themes ──────────────────────────────────────────────
  {
    id: 'violet',
    nameKey: 'theme.violet',
    descKey: 'theme.violetDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#4F46E5', '#0CA678'],
    className: 'theme-violet',
    htmlBg: '#0B0F14',
    previewImage: '/themes/violet.jpg',
  },
  {
    id: 'lavender',
    nameKey: 'theme.lavender',
    descKey: 'theme.lavenderDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#A78BFA', '#0CA678'],
    className: '',
    htmlBg: '#0B0F14',
    previewImage: '/themes/lavender.jpg',
  },
  {
    id: 'azure',
    nameKey: 'theme.azure',
    descKey: 'theme.azureDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#60A5FA', '#0CA678'],
    className: 'theme-azure',
    htmlBg: '#0B0F14',
    previewImage: '/themes/azure.jpg',
  },
  {
    id: 'cyan',
    nameKey: 'theme.cyan',
    descKey: 'theme.cyanDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#38BDF8', '#0CA678'],
    className: 'theme-cyan',
    htmlBg: '#0B0F14',
    previewImage: '/themes/cyan.jpg',
  },
  // ── Light themes ─────────────────────────────────────────────
  {
    id: 'frost',
    nameKey: 'theme.frost',
    descKey: 'theme.frostDesc',
    mode: 'light',
    swatches: ['#ffffff', '#1C60D4', '#0CA678'],
    className: 'theme-frost',
    htmlBg: '#ffffff',
    previewImage: '/themes/frost.jpg',
  },
  {
    id: 'sage',
    nameKey: 'theme.sage',
    descKey: 'theme.sageDesc',
    mode: 'light',
    swatches: ['#ffffff', '#0D9488', '#0CA678'],
    className: 'theme-sage',
    htmlBg: '#ffffff',
    previewImage: '/themes/sage.jpg',
  },
  {
    id: 'pearl',
    nameKey: 'theme.pearl',
    descKey: 'theme.pearlDesc',
    mode: 'light',
    swatches: ['#ffffff', '#494FDF', '#0CA678'],
    className: 'theme-pearl',
    htmlBg: '#ffffff',
    previewImage: '/themes/pearl.jpg',
  },
  {
    id: 'dusk',
    nameKey: 'theme.dusk',
    descKey: 'theme.duskDesc',
    mode: 'light',
    swatches: ['#ffffff', '#6D28D9', '#0CA678'],
    className: 'theme-dusk',
    htmlBg: '#ffffff',
    previewImage: '/themes/dusk.jpg',
  },
]

interface ThemeContextValue {
  theme: AppTheme
  setTheme: (theme: AppTheme) => void
  currentDef: ThemeDefinition
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'app-theme'

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>('lavender')

  useEffect(() => {
    // Apply initial theme on mount
    const stored = localStorage.getItem(STORAGE_KEY) as AppTheme | null
    const themeToApply = (stored && THEMES.find(t => t.id === stored)) ? stored : 'lavender'
    applyTheme(themeToApply)
    setThemeState(themeToApply)
  }, [])

  function applyTheme(next: AppTheme) {
    const def = THEMES.find(t => t.id === next)!
    const body = document.body

    // Remove all theme classes
    THEMES.forEach(t => {
      if (t.className) body.classList.remove(t.className)
    })

    // Apply new theme class (lavender has no class — uses :root defaults)
    if (def.className) {
      body.classList.add(def.className)
    }

    // Update html background color and body box-shadow for light themes
    document.documentElement.style.background = def.htmlBg
    if (def.mode === 'light') {
      body.style.boxShadow = '0 0 40px rgba(0,0,0,0.18)'
    } else {
      body.style.boxShadow = '0 0 40px rgba(0,0,0,0.8)'
    }
  }

  function setTheme(next: AppTheme) {
    applyTheme(next)
    setThemeState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }

  const currentDef = THEMES.find(t => t.id === theme)!

  return (
    <ThemeContext.Provider value={{ theme, setTheme, currentDef }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useAppTheme must be used within AppThemeProvider')
  return ctx
}
