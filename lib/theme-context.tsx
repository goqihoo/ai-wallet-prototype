'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppTheme =
  | 'violet'
  | 'lavender'
  | 'azure'
  | 'cyan'
  | 'midnight'
  | 'coral'
  | 'frost'
  | 'pearl'
  | 'dusk'
  | 'sky'
  | 'fuchsia'

export interface ThemeDefinition {
  id: AppTheme
  nameKey: string
  descKey: string
  mode: 'dark' | 'light'
  /** Preview swatches: [background, primary-container, safe/accent] */
  swatches: [string, string, string]
  className: string
  htmlBg: string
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

  },
  {
    id: 'lavender',
    nameKey: 'theme.lavender',
    descKey: 'theme.lavenderDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#A78BFA', '#0CA678'],
    className: '',
    htmlBg: '#0B0F14',

  },
  {
    id: 'azure',
    nameKey: 'theme.azure',
    descKey: 'theme.azureDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#60A5FA', '#0CA678'],
    className: 'theme-azure',
    htmlBg: '#0B0F14',

  },
  {
    id: 'cyan',
    nameKey: 'theme.cyan',
    descKey: 'theme.cyanDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#38BDF8', '#0CA678'],
    className: 'theme-cyan',
    htmlBg: '#0B0F14',
  },
  {
    id: 'midnight',
    nameKey: 'theme.midnight',
    descKey: 'theme.midnightDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#1E40AF', '#0CA678'],
    className: 'theme-midnight',
    htmlBg: '#0B0F14',
  },
  {
    id: 'coral',
    nameKey: 'theme.coral',
    descKey: 'theme.coralDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#EC4899', '#0CA678'],
    className: 'theme-coral',
    htmlBg: '#0B0F14',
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
  },
  {
    id: 'pearl',
    nameKey: 'theme.pearl',
    descKey: 'theme.pearlDesc',
    mode: 'light',
    swatches: ['#ffffff', '#494FDF', '#0CA678'],
    className: 'theme-pearl',
    htmlBg: '#ffffff',
  },
  {
    id: 'dusk',
    nameKey: 'theme.dusk',
    descKey: 'theme.duskDesc',
    mode: 'light',
    swatches: ['#ffffff', '#6D28D9', '#0CA678'],
    className: 'theme-dusk',
    htmlBg: '#ffffff',
  },
  {
    id: 'sky',
    nameKey: 'theme.sky',
    descKey: 'theme.skyDesc',
    mode: 'light',
    swatches: ['#ffffff', '#0EA5E9', '#0CA678'],
    className: 'theme-sky',
    htmlBg: '#ffffff',
  },
  {
    id: 'fuchsia',
    nameKey: 'theme.fuchsia',
    descKey: 'theme.fuchsiaDesc',
    mode: 'light',
    swatches: ['#ffffff', '#C026D3', '#0CA678'],
    className: 'theme-fuchsia',
    htmlBg: '#ffffff',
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
