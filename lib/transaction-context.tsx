"use client"

import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react"

export type TransactionType = "send" | "receive" | "swap" | "buy"
export type TransactionStatus = "success" | "pending" | "failed"

export interface Transaction {
  id: string
  type: TransactionType
  status: TransactionStatus
  // For send/receive: single token
  // For swap: fromToken and toToken
  // For buy: single token (bought with fiat)
  symbol: string
  amount: string        // Display amount (e.g. "+0.5" or "-100")
  usdValue: number      // USD value at time of transaction
  // Additional details
  fromAddress?: string  // For receive
  toAddress?: string    // For send
  fromSymbol?: string   // For swap (sold token)
  fromAmount?: string   // For swap (sold amount)
  toSymbol?: string     // For swap (bought token)
  toAmount?: string     // For swap (bought amount)
  timestamp: number     // Unix timestamp
  date: string          // Formatted time (e.g. "14:32")
  group: string         // today, yesterday, or date string
}

interface TransactionContextState {
  transactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, "id" | "timestamp" | "date" | "group">) => void
  clearTransactions: () => void
}

const TransactionContext = createContext<TransactionContextState | undefined>(undefined)

// Helper to format timestamp to time string
function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
}

// Helper to determine group (today, yesterday, or date)
function getGroup(timestamp: number): string {
  const now = new Date()
  const txDate = new Date(timestamp)
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const txDay = new Date(txDate.getFullYear(), txDate.getMonth(), txDate.getDate())
  
  if (txDay.getTime() === today.getTime()) return "today"
  if (txDay.getTime() === yesterday.getTime()) return "yesterday"
  
  const diffDays = Math.floor((today.getTime() - txDay.getTime()) / (24 * 60 * 60 * 1000))
  if (diffDays <= 7) return `${diffDays}daysAgo`
  
  return txDate.toLocaleDateString()
}

// Generate unique ID
function generateId(): string {
  return `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactionsState] = useState<Transaction[]>([])

  // Load transactions from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("wallet_transactions")
        if (saved) {
          const parsed = JSON.parse(saved)
          // Recalculate groups based on current date
          const updated = parsed.map((tx: Transaction) => ({
            ...tx,
            group: getGroup(tx.timestamp)
          }))
          setTransactionsState(updated)
        }
      } catch (e) {
        console.error("Failed to load transactions:", e)
      }
    }
  }, [])

  // Persist transactions to localStorage
  const setTransactions = useCallback((updateFn: (prev: Transaction[]) => Transaction[]) => {
    setTransactionsState(prev => {
      const updated = updateFn(prev)
      if (typeof window !== "undefined") {
        localStorage.setItem("wallet_transactions", JSON.stringify(updated))
      }
      return updated
    })
  }, [])

  // Add a new transaction
  const addTransaction = useCallback((tx: Omit<Transaction, "id" | "timestamp" | "date" | "group">) => {
    const timestamp = Date.now()
    const newTx: Transaction = {
      ...tx,
      id: generateId(),
      timestamp,
      date: formatTime(timestamp),
      group: getGroup(timestamp)
    }
    
    setTransactions(prev => [newTx, ...prev])
  }, [setTransactions])

  // Clear all transactions
  const clearTransactions = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("wallet_transactions")
    }
    setTransactionsState([])
  }, [])

  return (
    <TransactionContext.Provider value={{
      transactions,
      addTransaction,
      clearTransactions
    }}>
      {children}
    </TransactionContext.Provider>
  )
}

export function useTransactions() {
  const context = useContext(TransactionContext)
  if (context === undefined) {
    throw new Error("useTransactions must be used within a TransactionProvider")
  }
  return context
}
