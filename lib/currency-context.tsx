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

interface CurrencyContextType {
  currency: Currency
  setCurrency: (currency: Currency) => void
  currencyInfo: CurrencyInfo
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>('USD')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('currency_preference') as Currency | null
    if (saved && saved in CURRENCIES) {
      setCurrencyState(saved)
    }
    setMounted(true)
  }, [])

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency)
    localStorage.setItem('currency_preference', newCurrency)
  }

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencyInfo: CURRENCIES[currency] }}>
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
