'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type AppTheme =
  | 'violet'
  | 'lavender'
  | 'azure'
  | 'cyan'
  | 'midnight'
  | 'coral'
  | 'slate'
  | 'rose'
  | 'frost'
  | 'pearl'
  | 'dusk'
  | 'sky'
  | 'fuchsia'
  | 'charcoal'
  | 'scarlet'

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
    swatches: ['#020B15', '#D8B4FE', '#0CA678'],
    className: 'theme-violet',
    htmlBg: '#020B15',
  },
  {
    id: 'lavender',
    nameKey: 'theme.lavender',
    descKey: 'theme.lavenderDesc',
    mode: 'dark',
    swatches: ['#020B15', '#A78BFA', '#0CA678'],
    className: '',
    htmlBg: '#020B15',
  },
  {
    id: 'azure',
    nameKey: 'theme.azure',
    descKey: 'theme.azureDesc',
    mode: 'dark',
    swatches: ['#020B15', '#60A5FA', '#0CA678'],
    className: 'theme-azure',
    htmlBg: '#020B15',
  },
  {
    id: 'cyan',
    nameKey: 'theme.cyan',
    descKey: 'theme.cyanDesc',
    mode: 'dark',
    swatches: ['#020B15', '#38BDF8', '#0CA678'],
    className: 'theme-cyan',
    htmlBg: '#020B15',
  },
  {
    id: 'midnight',
    nameKey: 'theme.midnight',
    descKey: 'theme.midnightDesc',
    mode: 'dark',
    swatches: ['#020B15', '#3B82F6', '#0CA678'],
    className: 'theme-midnight',
    htmlBg: '#020B15',
  },
  {
    id: 'coral',
    nameKey: 'theme.coral',
    descKey: 'theme.coralDesc',
    mode: 'dark',
    swatches: ['#020B15', '#EC4899', '#0CA678'],
    className: 'theme-coral',
    htmlBg: '#020B15',
  },
  {
    id: 'slate',
    nameKey: 'theme.slate',
    descKey: 'theme.slateDesc',
    mode: 'dark',
    swatches: ['#020B15', '#64748B', '#0CA678'],
    className: 'theme-slate',
    htmlBg: '#020B15',
  },
  {
    id: 'rose',
    nameKey: 'theme.rose',
    descKey: 'theme.roseDesc',
    mode: 'dark',
    swatches: ['#020B15', '#F43F5E', '#0CA678'],
    className: 'theme-rose',
    htmlBg: '#020B15',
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
  {
    id: 'charcoal',
    nameKey: 'theme.charcoal',
    descKey: 'theme.charcoalDesc',
    mode: 'light',
    swatches: ['#ffffff', '#1E293B', '#0CA678'],
    className: 'theme-charcoal',
    htmlBg: '#ffffff',
  },
  {
    id: 'scarlet',
    nameKey: 'theme.scarlet',
    descKey: 'theme.scarletDesc',
    mode: 'light',
    swatches: ['#ffffff', '#E11D48', '#0CA678'],
    className: 'theme-scarlet',
    htmlBg: '#ffffff',
  },
]

interface ThemeContextValue {
  theme: AppTheme
  setTheme: (theme: AppTheme) => void
  currentDef: ThemeDefinition
  // Sync theme with network for non-professional users
  syncThemeWithNetwork: (networkId: string) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'app-theme'
const DARK_MODE_STORAGE_KEY = 'app-dark-mode'

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>('frost')

  useEffect(() => {
    // Apply initial theme on mount
    const stored = localStorage.getItem(STORAGE_KEY) as AppTheme | null
    const isDarkMode = localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true'
    const userType = localStorage.getItem('userType') || 'beginner'
    const currentChain = localStorage.getItem('wallet_currentChain') || 'base'
    
    let themeToApply: AppTheme
    
    if (userType === 'professional' && stored && THEMES.find(t => t.id === stored)) {
      // Professional users can use their saved theme
      themeToApply = stored
    } else {
      // Non-professional users follow the network theme
      const themeMapping = NETWORK_THEME_MAP[currentChain]
      if (themeMapping) {
        themeToApply = isDarkMode ? themeMapping.dark : themeMapping.light
      } else {
        // Fallback to Base theme
        themeToApply = isDarkMode ? 'midnight' : 'frost'
      }
    }
    
    applyTheme(themeToApply)
    setThemeState(themeToApply)
  }, [])

  function applyTheme(next: AppTheme) {
    const def = THEMES.find(t => t.id === next)!
    const html = document.documentElement
    const body = document.body

    // Remove all theme classes from html and body
    THEMES.forEach(t => {
      if (t.className) {
        html.classList.remove(t.className)
        body.classList.remove(t.className)
      }
    })

    // Apply new theme class to both html and body (lavender has no class — uses :root defaults)
    if (def.className) {
      html.classList.add(def.className)
      body.classList.add(def.className)
    }

    // Toggle dark/light mode on <html>
    const isDarkMode = def.mode === 'dark'
    if (isDarkMode) {
      html.classList.add('dark')
      body.style.boxShadow = '0 0 40px rgba(0,0,0,0.8)'
      localStorage.setItem(DARK_MODE_STORAGE_KEY, 'true')
    } else {
      html.classList.remove('dark')
      body.style.boxShadow = '0 0 40px rgba(0,0,0,0.18)'
      localStorage.setItem(DARK_MODE_STORAGE_KEY, 'false')
    }

    // Update html background color
    html.style.background = def.htmlBg
  }

  function setTheme(next: AppTheme) {
    applyTheme(next)
    setThemeState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }

  // Sync theme with network (for non-professional users)
  function syncThemeWithNetwork(networkId: string) {
    const themeMapping = NETWORK_THEME_MAP[networkId]
    if (themeMapping) {
      const currentMode = THEMES.find(t => t.id === theme)?.mode || 'light'
      const targetTheme = currentMode === 'dark' ? themeMapping.dark : themeMapping.light
      applyTheme(targetTheme)
      setThemeState(targetTheme)
      // Don't save to localStorage for non-professional users - they follow network
    }
  }

  const currentDef = THEMES.find(t => t.id === theme)!

  return (
    <ThemeContext.Provider value={{ theme, setTheme, currentDef, syncThemeWithNetwork }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useAppTheme must be used within AppThemeProvider')
  return ctx
}

// Network to theme mapping (network id -> {dark theme, light theme})
export const NETWORK_THEME_MAP: Record<string, { dark: AppTheme; light: AppTheme }> = {
  ethereum: { dark: 'slate', light: 'charcoal' },
  base: { dark: 'midnight', light: 'frost' },
  arbitrum: { dark: 'cyan', light: 'sky' },
  optimism: { dark: 'rose', light: 'scarlet' },
}
