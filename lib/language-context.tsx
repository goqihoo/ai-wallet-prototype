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

function getSystemLanguage(): Language {
  if (typeof navigator === "undefined") return "en"
  
  const lang = navigator.language || navigator.languages?.[0] || "en"
  const langLower = lang.toLowerCase()
  
  // 支持的语言映射
  const supportedLanguages: Record<string, Language> = {
    "en": "en",
    "en-us": "en",
    "en-gb": "en",
    "zh": "zh-CN",
    "zh-cn": "zh-CN",
    "zh-hans": "zh-CN",
    "th": "th",
    "th-th": "th",
    "vi": "vi",
    "vi-vn": "vi",
    "id": "id",
    "id-id": "id",
    "ms": "ms",
    "ms-my": "ms",
  }
  
  // 精确匹配
  if (supportedLanguages[langLower]) {
    return supportedLanguages[langLower]
  }
  
  // 前两位匹配（如 "en-AU" 匹配 "en"）
  const langPrefix = langLower.split("-")[0]
  if (supportedLanguages[langPrefix]) {
    return supportedLanguages[langPrefix]
  }
  
  return "en" // 默认回退到英文
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // 初始化时从 localStorage 读取用户之前选择的语言
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null
    if (saved && translations[saved]) {
      setLanguageState(saved)
    } else {
      // 获取系统语言，并保存到 localStorage
      const systemLang = getSystemLanguage()
      setLanguageState(systemLang)
      localStorage.setItem(STORAGE_KEY, systemLang)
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
