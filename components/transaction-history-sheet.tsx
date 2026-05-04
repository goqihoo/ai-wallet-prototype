"use client"

import { useState, useMemo } from "react"
import { ArrowLeftRight, X, ArrowUpRight, ArrowDownLeft, Zap, UserPlus, Copy, Check, ExternalLink, DollarSign } from "lucide-react"
import { SearchInput } from "@/components/search-input"
import { useTranslation } from "@/lib/language-context"
import { useCurrency } from "@/lib/currency-context"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TransactionItem } from "@/components/transaction-item"
import { useTransactions, type Transaction } from "@/lib/transaction-context"
import { loadContacts, saveContacts, formatAddress, type Contact } from "@/lib/contacts"

export function TransactionHistorySheet({
  isOpen,
  onClose,
  tokenSymbol,
}: {
  isOpen: boolean
  onClose: () => void
  tokenSymbol?: string
}) {
  const { t } = useTranslation()
  const { formatCurrency } = useCurrency()
  const { transactions } = useTransactions()
  const [filter, setFilter] = useState<"all" | "transfer" | "swap" | "cashBuy">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)
  const [copied, setCopied] = useState(false)
  const [contactAdded, setContactAdded] = useState(false)
  
  // Load contacts to check if address is already saved
  const contacts = useMemo(() => loadContacts(), [])
  
  // Check if the counterparty address is already in contacts
  const isAddressInContacts = (address: string | undefined): boolean => {
    if (!address) return true // No address means no "add contact" button
    return contacts.some(c => c.address.toLowerCase() === address.toLowerCase())
  }
  
  // Get counterparty address based on transaction type
  const getCounterpartyAddress = (tx: Transaction): string | undefined => {
    if (tx.type === "send") return tx.toAddress
    if (tx.type === "receive") return tx.fromAddress
    return undefined
  }
  
  // Handle adding contact
  const handleAddContact = (tx: Transaction) => {
    const address = getCounterpartyAddress(tx)
    if (!address) return
    
    const newContact: Contact = {
      id: Date.now().toString(),
      name: formatAddress(address),
      address: address,
      status: "safe"
    }
    
    const updatedContacts = [newContact, ...contacts]
    saveContacts(updatedContacts)
    setContactAdded(true)
    setTimeout(() => setContactAdded(false), 2000)
  }
  
  // Handle copy address
  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  // Handle speed up (mock - just shows feedback)
  const handleSpeedUp = () => {
    // In real app, this would submit a replacement transaction with higher gas
    alert(t("txDetail.speedUpInitiated"))
  }

  if (!isOpen) return null

  const filteredTx = transactions.filter((tx) => {
    // Filter by token if specified
    if (tokenSymbol && tokenSymbol !== "ALL" && tx.symbol !== tokenSymbol) return false
    // Filter by type
    if (filter === "transfer" && !["send", "receive"].includes(tx.type)) return false
    if (filter === "swap" && tx.type !== "swap") return false
    if (filter === "cashBuy" && tx.type !== "buy") return false
    // Filter by search (address or symbol)
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const matchSymbol = tx.symbol.toLowerCase().includes(query)
      const matchAddress = tx.toAddress?.toLowerCase().includes(query) || tx.fromAddress?.toLowerCase().includes(query)
      if (!matchSymbol && !matchAddress) return false
    }
    return true
  })

  const groupedTx = filteredTx.reduce((acc, tx) => {
    if (!acc[tx.group]) acc[tx.group] = []
    acc[tx.group].push(tx)
    return acc
  }, {} as Record<string, Transaction[]>)

  const getTypeLabel = (type: Transaction["type"]) => {
    switch (type) {
      case "receive": return t("tx.received")
      case "send": return t("tx.sent")
      case "buy": return t("tx.bought")
      case "swap": return t("tx.swapped")
    }
  }

  const getGroupLabel = (group: string) => {
    if (group === "today") return t("tx.today")
    if (group === "yesterday") return t("tx.yesterday")
    if (group.endsWith("daysAgo")) {
      const days = group.replace("daysAgo", "")
      return t("tx.daysAgo", { days })
    }
    return group
  }

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[92vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground flex-1 text-center">{t("tx.history")}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
        </header>

        {/* Tabs + Search */}
        <div className="px-5 py-4 shrink-0 border-b border-outline-variant/30">
          {/* Type Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {[
              { value: "all" as const, label: t("tx.all") },
              { value: "transfer" as const, label: t("tx.transfer") },
              { value: "swap" as const, label: t("tx.swap") },
              { value: "cashBuy" as const, label: t("tx.cashBuy") },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors shrink-0 ${
                  filter === tab.value
                    ? "bg-primary-container text-on-primary-container"
                    : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t("tx.searchPlaceholder")}
          />
        </div>

        {/* Scrollable transaction list */}
        <div className="flex-1 overflow-y-auto px-5 pb-10">
          {Object.entries(groupedTx).map(([group, txs]) => (
            <div key={group} className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant mb-3">{getGroupLabel(group)}</p>
              <div className="flex flex-col gap-2">
                {txs.map((tx, i) => {
                  // Determine the "from" display based on transaction type
                  let fromDisplay = ""
                  if (tx.type === "send" && tx.toAddress) {
                    fromDisplay = `${tx.toAddress.slice(0, 6)}...${tx.toAddress.slice(-4)}`
                  } else if (tx.type === "swap" && tx.fromSymbol) {
                    fromDisplay = `${tx.fromSymbol} → ${tx.toSymbol}`
                  } else if (tx.type === "buy") {
                    fromDisplay = "Cash Buy"
                  } else if (tx.fromAddress) {
                    fromDisplay = `${tx.fromAddress.slice(0, 6)}...${tx.fromAddress.slice(-4)}`
                  }
                  
                  return (
                    <TransactionItem
                      key={tx.id}
                      isLast={i === txs.length - 1}
                      onClick={() => setSelectedTx(tx)}
                      tx={{
                        ...tx,
                        from: fromDisplay,
                        usdValue: formatCurrency(tx.usdValue),
                        typeLabel: getTypeLabel(tx.type),
                        fromLabel: tx.type === "send" ? t("tx.sentTo") : tx.type === "swap" ? t("tx.swap") : t("tx.from"),
                        pendingLabel: t("tx.pending"),
                      }}
                    />
                  )
                })}
              </div>
            </div>
          ))}

          {Object.keys(groupedTx).length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
                      <ArrowLeftRight className="w-8 h-8 text-on-surface-variant" />
              </div>
              <p className="text-base text-on-surface-variant">{t("tx.empty")}</p>
              <p className="text-sm text-on-surface-variant/60 mt-1">{t("tx.emptyDesc")}</p>
            </div>
          )}
        </div>

        {/* Transaction Detail Bottom Sheet */}
        {selectedTx && (
          <div className="fixed inset-0 z-[60] flex items-end justify-center">
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
              onClick={() => {
                setSelectedTx(null)
                setCopied(false)
                setContactAdded(false)
              }} 
            />
            <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-outline-variant/30">
                <div className="w-8" />
                <h2 className="text-base font-semibold text-foreground">{t("txDetail.title")}</h2>
                <button 
                  onClick={() => {
                    setSelectedTx(null)
                    setCopied(false)
                    setContactAdded(false)
                  }} 
                  className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="px-5 py-5">
                {/* Icon + Amount */}
                <div className="flex flex-col items-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-primary-weak flex items-center justify-center mb-3">
                    {selectedTx.type === "send" ? (
                      <ArrowUpRight className="w-8 h-8 text-primary-container" />
                    ) : selectedTx.type === "receive" ? (
                      <ArrowDownLeft className="w-8 h-8 text-primary-container" />
                    ) : selectedTx.type === "buy" ? (
                      <DollarSign className="w-8 h-8 text-primary-container" />
                    ) : (
                      <ArrowLeftRight className="w-8 h-8 text-primary-container" />
                    )}
                  </div>
                  <p className={`text-2xl font-bold ${selectedTx.amount.startsWith("+") ? "text-color-positive" : "text-foreground"}`}>
                    {selectedTx.amount} {selectedTx.symbol}
                  </p>
                  <p className="text-sm text-on-surface-variant mt-1">
                    {formatCurrency(selectedTx.usdValue)}
                  </p>
                  
                  {/* Status badge */}
                  <div className={`mt-3 px-3 py-1 rounded-full text-xs font-medium ${
                    selectedTx.status === "success" 
                      ? "bg-color-positive/15 text-color-positive"
                      : selectedTx.status === "pending"
                      ? "bg-color-warning-bg text-color-warning"
                      : "bg-destructive/15 text-destructive"
                  }`}>
                    {selectedTx.status === "success" ? t("txDetail.completed") : 
                     selectedTx.status === "pending" ? t("txDetail.pending") : 
                     t("txDetail.failed")}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-4 mb-6">
                  {/* Date */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-on-surface-variant">{t("txDetail.date")}</span>
                    <span className="text-sm font-medium text-foreground">
                      {new Date(selectedTx.timestamp).toLocaleString()}
                    </span>
                  </div>

                  {/* Type */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-on-surface-variant">{t("txDetail.type")}</span>
                    <span className="text-sm font-medium text-foreground">
                      {getTypeLabel(selectedTx.type)}
                    </span>
                  </div>

                  {/* Address (for send/receive) */}
                  {selectedTx.type === "send" && selectedTx.toAddress && (
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-on-surface-variant">{t("txDetail.recipient")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground font-mono">
                          {formatAddress(selectedTx.toAddress)}
                        </span>
                        <button 
                          onClick={() => handleCopyAddress(selectedTx.toAddress!)}
                          className="p-1 rounded hover:bg-surface-container-high transition-colors"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-color-positive" />
                          ) : (
                            <Copy className="w-4 h-4 text-on-surface-variant" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedTx.type === "receive" && selectedTx.fromAddress && (
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-on-surface-variant">{t("txDetail.sender")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground font-mono">
                          {formatAddress(selectedTx.fromAddress)}
                        </span>
                        <button 
                          onClick={() => handleCopyAddress(selectedTx.fromAddress!)}
                          className="p-1 rounded hover:bg-surface-container-high transition-colors"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-color-positive" />
                          ) : (
                            <Copy className="w-4 h-4 text-on-surface-variant" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Swap details */}
                  {selectedTx.type === "swap" && selectedTx.fromSymbol && selectedTx.toSymbol && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-on-surface-variant">{t("txDetail.swapPair")}</span>
                      <span className="text-sm font-medium text-foreground">
                        {selectedTx.fromAmount} {selectedTx.fromSymbol} → {selectedTx.toAmount} {selectedTx.toSymbol}
                      </span>
                    </div>
                  )}

                  {/* Network fee (mock) */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-on-surface-variant">{t("txDetail.networkFee")}</span>
                    <span className="text-sm font-medium text-foreground">
                      ~$0.01
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {/* Speed Up button - only for pending send transactions */}
                  {selectedTx.type === "send" && selectedTx.status === "pending" && (
                    <button
                      onClick={handleSpeedUp}
                      className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl bg-color-warning-bg text-color-warning text-sm font-semibold transition-all active:scale-[0.98]"
                    >
                      <Zap className="w-5 h-5" />
                      {t("txDetail.speedUp")}
                    </button>
                  )}

                  {/* Add to Contacts button - for send/receive if not already in contacts */}
                  {(selectedTx.type === "send" || selectedTx.type === "receive") && 
                   !isAddressInContacts(getCounterpartyAddress(selectedTx)) && (
                    <button
                      onClick={() => handleAddContact(selectedTx)}
                      disabled={contactAdded}
                      className={`w-full flex items-center justify-center gap-2 h-14 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] ${
                        contactAdded 
                          ? "bg-color-positive/15 text-color-positive"
                          : "bg-primary-container text-on-primary-container"
                      }`}
                    >
                      {contactAdded ? (
                        <>
                          <Check className="w-5 h-5" />
                          {t("txDetail.contactAdded")}
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-5 h-5" />
                          {t("txDetail.addToContacts")}
                        </>
                      )}
                    </button>
                  )}

                  {/* View on Explorer - only for on-chain transactions */}
                  {selectedTx.type !== "cashBuy" && (
                    <button
                      onClick={() => window.open(`https://basescan.org/tx/${selectedTx.id}`, "_blank")}
                      className="w-full flex items-center justify-center gap-2 h-14 rounded-2xl bg-surface-container-high text-foreground text-sm font-medium transition-all active:scale-[0.98]"
                    >
                      <ExternalLink className="w-5 h-5" />
                      {t("txDetail.viewOnExplorer")}
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom safe area */}
              <div className="h-8" />
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
