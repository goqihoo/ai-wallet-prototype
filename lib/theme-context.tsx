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
    swatches: ['#0B0F14', '#4F46E5', '#0CA678'],
    className: '',
    htmlBg: '#0B0F14',
  },
  {
    id: 'vault',
    nameKey: 'theme.vault',
    descKey: 'theme.vaultDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#A78BFA', '#0CA678'],
    className: 'theme-vault',
    htmlBg: '#0B0F14',
  },
  {
    id: 'ledger',
    nameKey: 'theme.ledger',
    descKey: 'theme.ledgerDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#60A5FA', '#0CA678'],
    className: 'theme-ledger',
    htmlBg: '#0B0F14',
  },
  {
    id: 'onyx',
    nameKey: 'theme.onyx',
    descKey: 'theme.onyxDesc',
    mode: 'dark',
    swatches: ['#0B0F14', '#38BDF8', '#0CA678'],
    className: 'theme-onyx',
    htmlBg: '#0B0F14',
  },
  // ── Light themes ─────────────────────────────────────────────
  {
    id: 'frost',
    nameKey: 'theme.frost',
    descKey: 'theme.frostDesc',
    mode: 'light',
    swatches: ['#ffffff', '#1c60d4', '#0CA678'],
    className: 'theme-frost',
    htmlBg: '#ffffff',
  },
  {
    id: 'sage',
    nameKey: 'theme.sage',
    descKey: 'theme.sageDesc',
    mode: 'light',
    swatches: ['#ffffff', '#059669', '#9CA3AF'],
    className: 'theme-sage',
    htmlBg: '#ffffff',
  },
  {
    id: 'pearl',
    nameKey: 'theme.pearl',
    descKey: 'theme.pearlDesc',
    mode: 'light',
    swatches: ['#ffffff', '#494fdf', '#0CA678'],
    className: 'theme-pearl',
    htmlBg: '#ffffff',
  },
  {
    id: 'dusk',
    nameKey: 'theme.dusk',
    descKey: 'theme.duskDesc',
    mode: 'light',
    swatches: ['#ffffff', '#6d28d9', '#0CA678'],
    className: 'theme-dusk',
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

    console.log("[v0] Applying theme:", next, "className:", def.className)
    console.log("[v0] Body classes before:", body.className)

    // Remove all theme classes
    THEMES.forEach(t => {
      if (t.className) body.classList.remove(t.className)
    })

    // Apply new theme class (obsidian has no class — uses :root defaults)
    if (def.className) {
      body.classList.add(def.className)
    }

    console.log("[v0] Body classes after:", body.className)
    console.log("[v0] primary-container value:", getComputedStyle(body).getPropertyValue('--primary-container'))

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
