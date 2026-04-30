'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppTheme = 'obsidian' | 'aurum' | 'arctic' | 'midnight' | 'rose'

export interface ThemeDefinition {
  id: AppTheme
  nameKey: string
  descKey: string
  /** Preview swatch: [background, primary-container, surface-container] */
  swatches: [string, string, string]
  className: string
  htmlBg: string
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'obsidian',
    nameKey: 'theme.obsidian',
    descKey: 'theme.obsidianDesc',
    swatches: ['#0c0a12', '#8b5cf6', '#1a1724'],
    className: '',
    htmlBg: '#08060d',
  },
  {
    id: 'aurum',
    nameKey: 'theme.aurum',
    descKey: 'theme.aurumDesc',
    swatches: ['#0c0900', '#d97706', '#1c160a'],
    className: 'theme-aurum',
    htmlBg: '#080600',
  },
  {
    id: 'arctic',
    nameKey: 'theme.arctic',
    descKey: 'theme.arcticDesc',
    swatches: ['#00090c', '#0891b2', '#081c22'],
    className: 'theme-arctic',
    htmlBg: '#000608',
  },
  {
    id: 'midnight',
    nameKey: 'theme.midnight',
    descKey: 'theme.midnightDesc',
    swatches: ['#03060f', '#2563eb', '#0e1428'],
    className: 'theme-midnight',
    htmlBg: '#010409',
  },
  {
    id: 'rose',
    nameKey: 'theme.rose',
    descKey: 'theme.roseDesc',
    swatches: ['#0e0609', '#e11d48', '#1f1115'],
    className: 'theme-rose',
    htmlBg: '#090304',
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

  // Hydrate from localStorage on mount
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

    // Update html background to match
    document.documentElement.style.background = def.htmlBg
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
