"use client"

import { useState } from "react"
import { X, Copy, Pencil, Plus, DollarSign, Check } from "lucide-react"
import { useWallet, Account } from "@/lib/wallet-context"

interface AccountSheetProps {
  open: boolean
  onClose: () => void
}

const mockAccounts: (Account & { balance: string })[] = [
  { name: "帐户1", address: "0xA76c1234567890abcdefB8976", shortAddress: "0xA76c...B8976", balance: "$234" },
  { name: "帐户2", address: "0xB89d2345678901bcdef0C9087", shortAddress: "0xB89d...C9087", balance: "$234" },
  { name: "帐户3", address: "0xC90e3456789012cdef01D0198", shortAddress: "0xC90e...D0198", balance: "$234" },
]

export function AccountSheet({ open, onClose }: AccountSheetProps) {
  const { currentAccount, setCurrentAccount, onboardingMethod } = useWallet()
  const [selectedAddress, setSelectedAddress] = useState(currentAccount.address)
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null)

  const onboardingLabelMap: Record<string, string> = {
    exchange: "交易所帐户",
    new: "新建帐户",
    import: "导入帐户",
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
      <div className="relative bg-[#15121b] rounded-t-[24px] w-full max-w-[430px] overflow-hidden">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#3d3847]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2c2832]">
          <div className="w-8" />
          <h2 className="text-[17px] font-semibold text-[#e7e0ed]">你的帐户</h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[#2c2832] transition-colors">
            <X className="w-5 h-5 text-[#958ea0]" />
          </button>
        </div>

        {/* Account list */}
        <div className="px-4 py-4 space-y-3">
          {mockAccounts.map((account) => (
            <button
              key={account.address}
              onClick={() => setSelectedAddress(account.address)}
              className={`w-full flex items-center gap-3 p-4 rounded-[16px] transition-all ${
                selectedAddress === account.address
                  ? "bg-[#a078ff]/10 border-2 border-[#a078ff]"
                  : "bg-[#211e27] border border-[#2c2832]"
              }`}
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-full bg-[#2c2832] border border-[#494454] flex items-center justify-center shrink-0">
                <DollarSign className="w-5 h-5 text-[#a078ff]" />
              </div>

              {/* Info */}
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-medium text-[#e7e0ed]">{selectedAddress === currentAccount.address ? displayAccountName : account.name}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation() }}
                    className="p-0.5"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#a078ff]" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[13px] text-[#958ea0]">{account.shortAddress}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleCopy(account.address) }}
                    className="p-0.5 rounded active:opacity-60 transition-opacity"
                  >
                    {copiedAddress === account.address
                      ? <Check className="w-3.5 h-3.5 text-[#30a46c]" strokeWidth={2.5} />
                      : <Copy className="w-3.5 h-3.5 text-[#958ea0]" />
                    }
                  </button>
                </div>
              </div>

              {/* Balance */}
              <span className="text-[15px] font-medium text-[#e7e0ed]">{account.balance}</span>
            </button>
          ))}

          {/* Add account button */}
          <button className="w-full flex items-center justify-center gap-2 py-4 rounded-[16px] border-2 border-dashed border-[#494454] hover:border-[#a078ff]/50 transition-colors">
            <Plus className="w-5 h-5 text-[#a078ff]" />
            <span className="text-[15px] font-medium text-[#a078ff]">新增帐户</span>
          </button>
        </div>

        {/* CTA */}
        <div className="px-4 pb-8 pt-2">
          <button
            onClick={handleConfirm}
            className="w-full py-4 rounded-[8px] text-[16px] font-semibold bg-[#a078ff] text-[#340080]"
            style={{ boxShadow: "0 0 20px rgba(160,120,255,0.30)" }}
          >
            切换帐户
          </button>
        </div>
      </div>
    </div>
  )
}
