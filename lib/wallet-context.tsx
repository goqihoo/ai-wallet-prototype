"use client"

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react"

export type OnboardingMethod = "exchange" | "new" | "import" | null
export type UserType = "beginner" | "normal" | "professional"
export type ChainType = "base" | "ethereum" | "arbitrum" | "optimism" | "polygon"

export interface Account {
  name: string
  address: string
  shortAddress: string
}

// Token balance record
export interface TokenBalance {
  symbol: string
  name: string
  balance: number      // Token amount
  usdValue: number     // USD value
  icon: string
  price: number        // Current price per token
  change24h: number    // 24h change percentage
}

interface WalletState {
  // How the user started (exchange, new wallet creation, import existing)
  onboardingMethod: OnboardingMethod
  setOnboardingMethod: (method: OnboardingMethod) => void
  
  // Whether the wallet has been backed up
  isBackedUp: boolean
  setIsBackedUp: (backed: boolean) => void
  
  // User expertise level
  userType: UserType
  setUserType: (type: UserType) => void

  // Current blockchain network
  currentChain: ChainType
  setCurrentChain: (chain: ChainType) => void

  // Current active account
  currentAccount: Account
  setCurrentAccount: (account: Account) => void

  // Whether the wallet has received funds (controls which home view is shown)
  hasBalance: boolean
  setHasBalance: (has: boolean) => void

  // Token balances map (symbol -> TokenBalance)
  tokenBalances: Record<string, TokenBalance>
  
  // Total portfolio value in USD
  totalBalance: number

  // Available fiat balance for buying (simulated)
  fiatBalance: number
  setFiatBalance: (amount: number) => void

  // Buy token with fiat (for BuyFlow - cash buy)
  buyToken: (symbol: string, name: string, icon: string, amount: number, price: number, change24h: number, usdSpent: number) => void
  
  // Sell/send token (for SendFlow - transfer out)
  sellToken: (symbol: string, amount: number, usdReceived: number) => void

  // Swap tokens (for token detail page buy/sell - exchange between tokens)
  swapTokens: (
    fromSymbol: string,
    fromAmount: number,
    fromName: string,
    fromIcon: string,
    fromPrice: number,
    toSymbol: string,
    toAmount: number,
    toName: string,
    toIcon: string,
    toPrice: number
  ) => void

  // Clear all wallet data (for logout)
  clearWalletData: () => void
}

const WalletContext = createContext<WalletState | undefined>(undefined)

const defaultAccount: Account = {
  name: "帐户1",
  address: "0xA76c1234567890abcdefB897",
  shortAddress: "0xA76c...B897"
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [onboardingMethod, setOnboardingMethodState] = useState<OnboardingMethod>(null)
  const [isBackedUp, setIsBackedUpState] = useState(false)
  const [userType, setUserTypeState] = useState<UserType>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('userType')
      if (saved === 'beginner' || saved === 'normal' || saved === 'professional') {
        return saved as UserType
      }
    }
    return 'beginner'
  })
  const [currentChain, setCurrentChainState] = useState<ChainType>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('wallet_currentChain')
      if (saved === 'base' || saved === 'ethereum' || saved === 'arbitrum' || saved === 'optimism') {
        return saved as ChainType
      }
    }
    return 'base'
  })

  // Persist currentChain to localStorage
  const setCurrentChain = useCallback((chain: ChainType) => {
    setCurrentChainState(chain)
    if (typeof window !== 'undefined') {
      localStorage.setItem('wallet_currentChain', chain)
    }
  }, [])
  const [currentAccount, setCurrentAccount] = useState<Account>(defaultAccount)
  const [hasBalance, setHasBalance] = useState(false)
  const [tokenBalances, setTokenBalancesState] = useState<Record<string, TokenBalance>>({})
  const [totalBalance, setTotalBalance] = useState(0)
  const [fiatBalance, setFiatBalanceState] = useState(10000) // Start with $10,000 simulated fiat

  // Persist onboardingMethod to localStorage
  const setOnboardingMethod = useCallback((method: OnboardingMethod) => {
    setOnboardingMethodState(method)
    if (typeof window !== 'undefined') {
      if (method !== null) {
        localStorage.setItem('wallet_onboardingMethod', method)
      } else {
        localStorage.removeItem('wallet_onboardingMethod')
      }
    }
  }, [])

  // Persist isBackedUp to localStorage
  const setIsBackedUp = useCallback((value: boolean) => {
    setIsBackedUpState(value)
    if (typeof window !== 'undefined') {
      localStorage.setItem('wallet_isBackedUp', JSON.stringify(value))
    }
  }, [])

  // Persist tokenBalances to localStorage
  const setTokenBalances = useCallback((updateFn: (prev: Record<string, TokenBalance>) => Record<string, TokenBalance>) => {
    setTokenBalancesState(prev => {
      const updated = typeof updateFn === 'function' ? updateFn(prev) : updateFn
      if (typeof window !== 'undefined') {
        localStorage.setItem('wallet_tokenBalances', JSON.stringify(updated))
      }
      return updated
    })
  }, [])

  // Persist userType to localStorage
  const setUserType = useCallback((type: UserType) => {
    setUserTypeState(type)
    if (typeof window !== 'undefined') {
      localStorage.setItem('userType', type)
    }
  }, [])

  // Persist fiatBalance to localStorage
  const setFiatBalance = useCallback((updateFn: number | ((prev: number) => number)) => {
    setFiatBalanceState(prev => {
      const updated = typeof updateFn === 'function' ? updateFn(prev) : updateFn
      if (typeof window !== 'undefined') {
        localStorage.setItem('wallet_fiatBalance', JSON.stringify(updated))
      }
      return updated
    })
  }, [])

  // Load wallet state from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedMethod = localStorage.getItem('wallet_onboardingMethod')
        if (savedMethod !== null) {
          setOnboardingMethodState(savedMethod as OnboardingMethod)
        }

        const savedBackup = localStorage.getItem('wallet_isBackedUp')
        if (savedBackup !== null) {
          setIsBackedUpState(JSON.parse(savedBackup))
        }
        
        const savedTokens = localStorage.getItem('wallet_tokenBalances')
        if (savedTokens !== null) {
          const tokens = JSON.parse(savedTokens)
          setTokenBalancesState(tokens)
          // Recalculate total balance after loading tokens
          const total = Object.values(tokens).reduce((sum: number, token: any) => sum + token.usdValue, 0)
          setTotalBalance(total)
          setHasBalance(total > 0)
        }
        
        const savedFiat = localStorage.getItem('wallet_fiatBalance')
        if (savedFiat !== null) {
          setFiatBalanceState(JSON.parse(savedFiat))
        }
      } catch (e) {
        console.error('Failed to restore wallet state:', e)
      }
    }
  }, [])

  // Calculate total balance from all tokens
  const recalculateTotalBalance = useCallback((balances: Record<string, TokenBalance>) => {
    const total = Object.values(balances).reduce((sum, token) => sum + token.usdValue, 0)
    setTotalBalance(total)
    setHasBalance(total > 0)
  }, [])

  // Buy token action
  const buyToken = useCallback((
    symbol: string,
    name: string,
    icon: string,
    amount: number,
    price: number,
    change24h: number,
    usdValue: number  // This is the USD value to add to balance (amount * price should equal this)
  ) => {
    setTokenBalances(prev => {
      const existing = prev[symbol]
      const newBalance = existing ? existing.balance + amount : amount
      
      const updated = {
        ...prev,
        [symbol]: {
          symbol,
          name,
          icon,
          balance: newBalance,
          usdValue: usdValue,  // Use the provided USD value directly
          price,
          change24h
        }
      }
      
      recalculateTotalBalance(updated)
      return updated
    })
    
    setFiatBalance(prev => Math.max(0, prev - usdValue))
  }, [recalculateTotalBalance, setTokenBalances, setFiatBalance])

  // Sell token action (for SendFlow - transfer out, receive fiat)
  const sellToken = useCallback((symbol: string, amount: number, usdReceived: number) => {
    setTokenBalances(prev => {
      const existing = prev[symbol]
      if (!existing) return prev
      
      const newBalance = Math.max(0, existing.balance - amount)
      
      if (newBalance === 0) {
        const { [symbol]: _, ...rest } = prev
        recalculateTotalBalance(rest)
        return rest
      }
      
      const updated = {
        ...prev,
        [symbol]: {
          ...existing,
          balance: newBalance,
          usdValue: newBalance * existing.price
        }
      }
      
      recalculateTotalBalance(updated)
      return updated
    })
    
    setFiatBalance(prev => prev + usdReceived)
  }, [recalculateTotalBalance])

  // Swap tokens (for token detail page - exchange between tokens)
  const swapTokens = useCallback((
    fromSymbol: string,
    fromAmount: number,
    fromName: string,
    fromIcon: string,
    fromPrice: number,
    toSymbol: string,
    toAmount: number,
    toName: string,
    toIcon: string,
    toPrice: number
  ) => {
    setTokenBalances(prev => {
      let updated = { ...prev }
      
      // Decrease from token
      const fromExisting = updated[fromSymbol]
      if (fromExisting) {
        const newFromBalance = Math.max(0, fromExisting.balance - fromAmount)
        if (newFromBalance === 0) {
          delete updated[fromSymbol]
        } else {
          updated[fromSymbol] = {
            ...fromExisting,
            balance: newFromBalance,
            usdValue: newFromBalance * fromExisting.price
          }
        }
      }
      
      // Increase to token
      const toExisting = updated[toSymbol]
      const newToBalance = toExisting ? toExisting.balance + toAmount : toAmount
      updated[toSymbol] = {
        symbol: toSymbol,
        name: toName,
        icon: toIcon,
        balance: newToBalance,
        usdValue: newToBalance * toPrice,
        price: toPrice,
        change24h: 0
      }
      
      recalculateTotalBalance(updated)
      return updated
    })
  }, [recalculateTotalBalance, setTokenBalances])

  // Clear all wallet data (for reset wallet)
  const clearWalletData = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('wallet_onboardingMethod')
      localStorage.removeItem('wallet_isBackedUp')
      localStorage.removeItem('wallet_tokenBalances')
      localStorage.removeItem('wallet_fiatBalance')
      localStorage.removeItem('wallet_transactions')
      localStorage.removeItem('wallet_currentChain')
      localStorage.removeItem('userType')
      localStorage.removeItem('contacts')
      localStorage.removeItem('market_favorites')
      localStorage.removeItem('app_authenticated')
    }
    // Reset all state to initial values
    setOnboardingMethodState(null)
    setIsBackedUpState(false)
    setTokenBalancesState({})
    setTotalBalance(0)
    setHasBalance(false)
    setFiatBalanceState(10000)
    setUserTypeState("beginner")
    setCurrentChainState("base")
    setCurrentAccount(defaultAccount)
  }, [])

  return (
    <WalletContext.Provider value={{
      onboardingMethod,
      setOnboardingMethod,
      isBackedUp,
      setIsBackedUp,
      userType,
      setUserType,
      currentChain,
      setCurrentChain,
      currentAccount,
      setCurrentAccount,
      hasBalance,
      setHasBalance,
      tokenBalances,
      totalBalance,
      fiatBalance,
      setFiatBalance,
      buyToken,
      sellToken,
      swapTokens,
      clearWalletData,
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
