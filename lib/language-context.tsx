"use client"

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { Language, translations, languageNames, languageFlags } from "./translations"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, params?: Record<string, string | number>) => string
  languageNames: typeof languageNames
  languageFlags: typeof languageFlags
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const STORAGE_KEY = "app_language"

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("zh-CN")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // 初始化时从 localStorage 读取用户之前选择的语言
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null
    if (saved && translations[saved]) {
      setLanguageState(saved)
    } else {
      // 默认中文，并保存到 localStorage
      setLanguageState("zh-CN")
      localStorage.setItem(STORAGE_KEY, "zh-CN")
    }
    setMounted(true)
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem(STORAGE_KEY, lang)
  }, [])

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const text = translations[language]?.[key] || translations["en"]?.[key] || key
    let result = text
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        result = result.replace(`{${k}}`, String(v))
      })
    }
    return result
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languageNames, languageFlags }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider")
  }
  return context
}
