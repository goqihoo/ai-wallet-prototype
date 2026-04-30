'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppTheme =
  | 'obsidian'
  | 'vault'
  | 'ledger'
  | 'onyx'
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
}

export const THEMES: ThemeDefinition[] = [
  // ── Dark themes ──────────────────────────────────────────────
  {
    id: 'obsidian',
    nameKey: 'theme.obsidian',
    descKey: 'theme.obsidianDesc',
    mode: 'dark',
    swatches: ['#0c0a12', '#8b5cf6', '#34d399'],
    className: '',
    htmlBg: '#08060d',
  },
  {
    id: 'vault',
    nameKey: 'theme.vault',
    descKey: 'theme.vaultDesc',
    mode: 'dark',
    swatches: ['#0a0e14', '#0052cc', '#1fda9a'],
    className: 'theme-vault',
    htmlBg: '#060a0f',
  },
  {
    id: 'ledger',
    nameKey: 'theme.ledger',
    descKey: 'theme.ledgerDesc',
    mode: 'dark',
    swatches: ['#0d0d1a', '#1a8f8a', '#ffd54f'],
    className: 'theme-ledger',
    htmlBg: '#080810',
  },
  {
    id: 'onyx',
    nameKey: 'theme.onyx',
    descKey: 'theme.onyxDesc',
    mode: 'dark',
    swatches: ['#060e0a', '#059669', '#fbbf24'],
    className: 'theme-onyx',
    htmlBg: '#030804',
  },
  // ── Light themes ─────────────────────────────────────────────
  {
    id: 'frost',
    nameKey: 'theme.frost',
    descKey: 'theme.frostDesc',
    mode: 'light',
    swatches: ['#f8fafc', '#0052cc', '#059669'],
    className: 'theme-frost',
    htmlBg: '#e8eef5',
  },
  {
    id: 'sage',
    nameKey: 'theme.sage',
    descKey: 'theme.sageDesc',
    mode: 'light',
    swatches: ['#f4faf7', '#059669', '#b45309'],
    className: 'theme-sage',
    htmlBg: '#e0f0e8',
  },
  {
    id: 'pearl',
    nameKey: 'theme.pearl',
    descKey: 'theme.pearlDesc',
    mode: 'light',
    swatches: ['#f5f5f7', '#494fdf', '#00a87e'],
    className: 'theme-pearl',
    htmlBg: '#e4e4e9',
  },
  {
    id: 'dusk',
    nameKey: 'theme.dusk',
    descKey: 'theme.duskDesc',
    mode: 'light',
    swatches: ['#f8f7ff', '#7c3aed', '#065f46'],
    className: 'theme-dusk',
    htmlBg: '#e8e4fd',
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
  const [theme, setThemeState] = useState<AppTheme>('obsidian')

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as AppTheme | null
    if (stored && THEMES.find(t => t.id === stored)) {
      applyTheme(stored)
      setThemeState(stored)
    }
  }, [])

  function applyTheme(next: AppTheme) {
    const def = THEMES.find(t => t.id === next)!
    const body = document.body

    // Remove all theme classes
    THEMES.forEach(t => {
      if (t.className) body.classList.remove(t.className)
    })

    // Apply new theme class (obsidian has no class — uses :root defaults)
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
