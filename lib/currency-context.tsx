'use client'

import { createContext, useContext, useState, useEffect } from 'react'

export type Currency = 'USD' | 'THB' | 'VND' | 'IDR' | 'MYR' | 'CNY'

export interface CurrencyInfo {
  code: Currency
  symbol: string
  name: string
  locale: string
}

export const CURRENCIES: Record<Currency, CurrencyInfo> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  THB: { code: 'THB', symbol: '฿', name: 'Thai Baht', locale: 'th-TH' },
  VND: { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', locale: 'vi-VN' },
  IDR: { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', locale: 'id-ID' },
  MYR: { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', locale: 'ms-MY' },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN' },
}

// Exchange rates relative to USD (1 USD = X in target currency)
export const EXCHANGE_RATES: Record<Currency, number> = {
  USD: 1,
  THB: 33.5,      // Thai Baht
  VND: 24000,     // Vietnamese Dong
  IDR: 15800,     // Indonesian Rupiah
  MYR: 4.5,       // Malaysian Ringgit
  CNY: 7.2,       // Chinese Yuan
}

interface CurrencyContextType {
  currency: Currency
  setCurrency: (currency: Currency) => void
  currencyInfo: CurrencyInfo
  convertFromUSD: (amountInUSD: number) => number
  /** formatCurrency: accepts a USD amount, converts & formats it */
  formatCurrency: (amountInUSD: number, options?: { showSymbol?: boolean }) => string
  /** formatNative: accepts an already-converted native amount and formats it (no conversion) */
  formatNative: (nativeAmount: number, options?: { showSymbol?: boolean }) => string
  getCurrencySymbol: () => string
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

function getSystemCurrency(): Currency {
  if (typeof navigator === "undefined") return "USD"
  
  const lang = navigator.language || navigator.languages?.[0] || "en"
  const langLower = lang.toLowerCase()
  
  // 根据语言/地区映射到货币
  const languageToCurrency: Record<string, Currency> = {
    "en": "USD",
    "en-us": "USD",
    "en-gb": "USD",
    "zh": "CNY",
    "zh-cn": "CNY",
    "zh-hans": "CNY",
    "th": "THB",
    "th-th": "THB",
    "vi": "VND",
    "vi-vn": "VND",
    "id": "IDR",
    "id-id": "IDR",
    "ms": "MYR",
    "ms-my": "MYR",
  }
  
  // 精确匹配
  if (languageToCurrency[langLower]) {
    return languageToCurrency[langLower]
  }
  
  // 前两位匹配（如 "en-AU" 匹配 "en"）
  const langPrefix = langLower.split("-")[0]
  if (languageToCurrency[langPrefix]) {
    return languageToCurrency[langPrefix]
  }
  
  return "USD" // 默认回退到美元
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>('USD')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // 优先从 localStorage 读取用户之前选择的货币
    const saved = localStorage.getItem('currency_preference') as Currency | null
    if (saved && saved in CURRENCIES) {
      setCurrencyState(saved)
    } else {
      // 根据系统语言设置默认货币
      const systemCurrency = getSystemCurrency()
      setCurrencyState(systemCurrency)
      localStorage.setItem('currency_preference', systemCurrency)
    }
    setMounted(true)
  }, [])

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency)
    localStorage.setItem('currency_preference', newCurrency)
  }

  const convertFromUSD = (amountInUSD: number): number => {
    return amountInUSD * EXCHANGE_RATES[currency]
  }

  // Accepts a USD amount, converts it to the user's selected currency, then formats it.
  const formatCurrency = (amountInUSD: number, options: { showSymbol?: boolean; decimals?: number } = {}): string => {
    const { showSymbol = true } = options
    const converted = amountInUSD * EXCHANGE_RATES[currency]
    const symbol = CURRENCIES[currency].symbol

    // Auto decimal places: VND and IDR use 0, others use 2
    let decimals = 2
    if (currency === 'VND' || currency === 'IDR') {
      decimals = 0
    }

    const formatted = converted.toLocaleString(CURRENCIES[currency].locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })

    if (!showSymbol) return formatted

    // Place symbol by convention: VND and THB go after the number
    if (currency === 'VND' || currency === 'THB') {
      return `${formatted} ${symbol}`
    }
    return `${symbol}${formatted}`
  }

  // Format an already-converted native-currency amount (no conversion step)
  const formatNative = (nativeAmount: number, options: { showSymbol?: boolean } = {}): string => {
    const { showSymbol = true } = options
    const symbol = CURRENCIES[currency].symbol
    let decimals = 2
    if (currency === 'VND' || currency === 'IDR') decimals = 0

    const formatted = nativeAmount.toLocaleString(CURRENCIES[currency].locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
    if (!showSymbol) return formatted
    if (currency === 'VND' || currency === 'THB') return `${formatted} ${symbol}`
    return `${symbol}${formatted}`
  }

  const getCurrencySymbol = (): string => {
    return CURRENCIES[currency].symbol
  }

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <CurrencyContext.Provider value={{ 
      currency, 
      setCurrency, 
      currencyInfo: CURRENCIES[currency],
      convertFromUSD,
      formatCurrency,
      formatNative,
      getCurrencySymbol,
    }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider')
  }
  return context
}
