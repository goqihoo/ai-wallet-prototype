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
  formatCurrency: (amount: number, options?: { showSymbol?: boolean; decimals?: number }) => string
  getCurrencySymbol: () => string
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

  const convertFromUSD = (amountInUSD: number): number => {
    return amountInUSD * EXCHANGE_RATES[currency]
  }

  const formatCurrency = (amount: number, options = {}): string => {
    const { showSymbol = true, decimals = 2 } = options
    const symbol = CURRENCIES[currency].symbol
    
    // Handle different decimal places for different currencies
    let finalDecimals = decimals
    if (currency === 'VND' || currency === 'IDR') {
      finalDecimals = 0  // No decimals for large-value currencies
    } else if (currency === 'THB' || currency === 'MYR' || currency === 'CNY') {
      finalDecimals = 2
    }

    const formatted = amount.toLocaleString(CURRENCIES[currency].locale, {
      minimumFractionDigits: finalDecimals,
      maximumFractionDigits: finalDecimals,
    })

    if (!showSymbol) {
      return formatted
    }

    // Place symbol based on currency convention
    if (currency === 'VND' || currency === 'THB') {
      return `${formatted} ${symbol}`
    }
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
