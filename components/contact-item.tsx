"use client"

import React from "react"
import { Minus, Pencil, Copy, Check, ShieldAlert } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

interface Contact {
  id: string
  name: string
  address: string
  status: "safe" | "risky"
}

interface ContactItemProps {
  contact: Contact
  isLast?: boolean
  deleteMode?: boolean
  copied?: string | null
  onEdit: (contact: Contact) => void
  onCopy: (id: string, address: string) => void
  onDelete?: (contact: Contact) => void
}

const truncateAddress = (address: string) => {
  return `${address.slice(0, 10)}...${address.slice(-10)}`
}

export function ContactItem({
  contact,
  isLast,
  deleteMode,
  copied,
  onEdit,
  onCopy,
  onDelete,
}: ContactItemProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const isSafe = contact.status === "safe"

  const containerClass = isLightMode
    ? `w-full flex items-center gap-4 px-4 py-3.5 transition-colors text-left bg-white ${!isLast ? "border-b" : ""} hover:bg-surface-container-lowest`
    : `w-full flex items-center gap-4 px-5 py-4 rounded-3xl bg-surface-container-high hover:bg-surface-container-highest transition-colors`

  const deleteButton = deleteMode && onDelete ? (
    <button
      onClick={() => onDelete(contact)}
      className="shrink-0 pr-2"
    >
      <div className="w-6 h-6 rounded-full bg-negative flex items-center justify-center">
        <Minus className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
      </div>
    </button>
  ) : null

  const innerContent = (
    <>
      {deleteButton}
      {/* Status indicator */}
      <div className="shrink-0">
        {isSafe ? (
          <div className="w-5 h-5 rounded-full border-2 border-outline-variant" />
        ) : (
          <div className="w-6 h-6 rounded-full bg-color-negative-bg flex items-center justify-center">
            <ShieldAlert className="w-3.5 h-3.5 text-color-negative" strokeWidth={2} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-foreground truncate">{contact.name}</span>
          <button
            onClick={() => onEdit(contact)}
            className="shrink-0 p-0.5 rounded active:scale-90 transition-transform"
          >
            <Pencil className="w-3.5 h-3.5 text-on-surface-variant" strokeWidth={1.8} />
          </button>
        </div>
        <p className="text-xs text-on-surface-variant/60 mt-0.5 truncate">
          {truncateAddress(contact.address)}
        </p>
      </div>

      {/* Copy button */}
      <button
        onClick={() => onCopy(contact.id, contact.address)}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-surface-container-highest active:scale-90 transition-transform"
      >
        {copied === contact.id ? (
          <Check className="w-4 h-4 text-safe" strokeWidth={2} />
        ) : (
          <Copy className="w-4 h-4 text-on-surface-variant" strokeWidth={1.8} />
        )}
      </button>
    </>
  )

  // 暗色模式：返回一个单独卡片；亮色模式：返回一个列表行
  return (
    <div
      className={containerClass}
      style={isLightMode && !isLast ? { borderColor: "var(--token-card-divider)" } : undefined}
    >
      {innerContent}
    </div>
  )
}
