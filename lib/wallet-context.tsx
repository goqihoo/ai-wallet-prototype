"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type OnboardingMethod = "exchange" | "new" | "import" | null
export type UserType = "beginner" | "normal" | "professional"
export type ChainType = "base" | "ethereum" | "arbitrum" | "optimism" | "polygon"

export interface Account {
  name: string
  address: string
  shortAddress: string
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
}

const WalletContext = createContext<WalletState | undefined>(undefined)

const defaultAccount: Account = {
  name: "帐户1",
  address: "0xA76c1234567890abcdefB897",
  shortAddress: "0xA76c...B897"
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [onboardingMethod, setOnboardingMethod] = useState<OnboardingMethod>(null)
  const [isBackedUp, setIsBackedUp] = useState(false)
  const [userType, setUserType] = useState<UserType>("beginner")
  const [currentChain, setCurrentChain] = useState<ChainType>("base")
  const [currentAccount, setCurrentAccount] = useState<Account>(defaultAccount)
  const [hasBalance, setHasBalance] = useState(false)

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
