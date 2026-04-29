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
    setMounted(true)
    // 只在 localStorage 中有有效的语言设置时才覆盖默认的中文
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null
    if (saved && translations[saved]) {
      setLanguageState(saved)
    } else {
      // 如果没有保存的语言或保存的语言无效，则默认使用中文并保存
      setLanguageState("zh-CN")
      localStorage.setItem(STORAGE_KEY, "zh-CN")
    }
  }, [])

  const setLanguage = useCallback((lang: Language) => {
    console.log("[v0] setLanguage called with:", lang)
    setLanguageState(lang)
    localStorage.setItem(STORAGE_KEY, lang)
    console.log("[v0] Language set to:", lang, "localStorage:", localStorage.getItem(STORAGE_KEY))
  }, [])

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const text = translations[language]?.[key] || translations["en"]?.[key] || key
    if (key === "onboarding.heroTitle") {
      console.log("[v0] t() called with key:", key, "language:", language, "result:", text)
    }
    let result = text
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        result = result.replace(`{${k}}`, String(v))
      })
    }
    return result
  }, [language])

  // Prevent hydration mismatch by rendering children only after mount
  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ language: "zh-CN", setLanguage, t, languageNames, languageFlags }}>
        {children}
      </LanguageContext.Provider>
    )
  }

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
