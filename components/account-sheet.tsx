"use client"

import { useState } from "react"
import { X, Copy, Pencil, Plus, DollarSign, Check } from "lucide-react"
import { useWallet, Account } from "@/lib/wallet-context"
import { useTranslation } from "@/lib/language-context"

interface AccountSheetProps {
  open: boolean
  onClose: () => void
}

const mockAccounts: (Account & { balance: string })[] = [
  { name: "account.account1", address: "0xA76c1234567890abcdefB8976", shortAddress: "0xA76c...B8976", balance: "$234" },
  { name: "account.account2", address: "0xB89d2345678901bcdef0C9087", shortAddress: "0xB89d...C9087", balance: "$234" },
  { name: "account.account3", address: "0xC90e3456789012cdef01D0198", shortAddress: "0xC90e...D0198", balance: "$234" },
]

export function AccountSheet({ open, onClose }: AccountSheetProps) {
  const { t } = useTranslation()
  const { currentAccount, setCurrentAccount, onboardingMethod } = useWallet()
  const [selectedAddress, setSelectedAddress] = useState(currentAccount.address)
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null)

  const onboardingLabelMap: Record<string, string> = {
    exchange: t("account.exchangeAccount"),
    new: t("account.newAccount"),
    import: t("account.importAccount"),
  }

  const displayAccountName = onboardingMethod ? onboardingLabelMap[onboardingMethod] : currentAccount.name

  const handleConfirm = () => {
    const selected = mockAccounts.find(a => a.address === selectedAddress)
    if (selected) {
      setCurrentAccount({
        name: selected.name,
        address: selected.address,
        shortAddress: selected.shortAddress
      })
    }
    onClose()
  }

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address).catch(() => {})
    setCopiedAddress(address)
    setTimeout(() => setCopiedAddress(null), 1500)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative bg-background rounded-t-[28px] w-full max-w-[430px] overflow-hidden">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/30">
          <div className="w-8" />
          <h2 className="text-base font-semibold text-foreground">{t("account.selectAccount")}</h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-on-surface-variant" />
          </button>
        </div>

        {/* Account list */}
        <div className="px-4 py-4 space-y-2">
          {mockAccounts.map((account) => (
            <div
              key={account.address}
              onClick={() => setSelectedAddress(account.address)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedAddress(account.address) }}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all cursor-pointer ${
                selectedAddress === account.address
                  ? "bg-primary-container/10 border-2 border-primary-container"
                  : "bg-surface-container-high hover:bg-surface-container-highest"
              }`}
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0">
                <DollarSign className="w-5 h-5 text-primary-container" />
              </div>

              {/* Info */}
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{selectedAddress === currentAccount.address ? displayAccountName : t(account.name)}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation() }}
                    className="p-0.5"
                  >
                    <Pencil className="w-3.5 h-3.5 text-primary-container" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-on-surface-variant">{account.shortAddress}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleCopy(account.address) }}
                    className="p-0.5 rounded active:opacity-60 transition-opacity hover:opacity-80"
                  >
                    {copiedAddress === account.address
                      ? <Check className="w-3.5 h-3.5 text-safe" strokeWidth={2.5} />
                      : <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                    }
                  </button>
                </div>
              </div>

              {/* Balance + selection indicator */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-medium text-foreground">{account.balance}</span>
                {selectedAddress === account.address
                  ? <div className="w-5 h-5 rounded-full bg-primary-container flex items-center justify-center"><Check className="w-3 h-3 text-white" strokeWidth={3} /></div>
                  : <div className="w-5 h-5 rounded-full border-2 border-outline-variant" />
                }
              </div>
            </div>
          ))}

          {/* Add account button */}
          <button
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl transition-colors hover:bg-primary-container/5 active:bg-primary-container/10"
            style={{ border: "1.5px dashed color-mix(in srgb, var(--primary-container) 50%, transparent)" }}
          >
            <Plus className="w-5 h-5 text-primary-container" />
            <span className="text-sm font-medium text-primary-container">{t("account.addAccount")}</span>
          </button>
        </div>

        {/* CTA */}
        <div className="px-4 pb-8 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container glow-primary text-on-primary-container hover:opacity-90 active:opacity-80 transition-opacity"
          >
            {t("account.switchAccount")}
          </button>
        </div>
      </div>
    </div>
  )
}
