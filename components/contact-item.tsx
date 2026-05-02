"use client"

import React from "react"
import { Minus, Pencil, Copy, Check } from "lucide-react"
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
  onClick?: () => void
  /** Custom right-side content (replaces default edit/copy buttons) */
  right?: React.ReactNode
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
  onClick,
  right,
}: ContactItemProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const isSafe = contact.status === "safe"

  const containerClass = isLightMode
    ? `w-full flex items-center gap-4 px-4 py-3.5 transition-colors text-left bg-white ${!isLast ? "border-b" : ""} hover:bg-surface-container-lowest`
    : `w-full flex items-center gap-4 px-5 py-4 rounded-3xl bg-surface-container-high hover:bg-surface-container-highest transition-colors text-left`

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
      {/* Avatar with first letter */}
      <div className="shrink-0 w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center flex-none">
        <span className="text-sm font-semibold text-white">{contact.name.charAt(0).toUpperCase()}</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{contact.name}</p>
        <p className="text-xs text-on-surface-variant/60 mt-0.5 truncate">
          {truncateAddress(contact.address)}
        </p>
      </div>

      {/* Right content */}
      {right !== undefined ? (
        right
      ) : !onClick ? (
        <>
          {/* Default: Edit button (only when no onClick, to avoid button nesting) */}
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(contact) }}
            className="shrink-0 p-0.5 rounded active:scale-90 transition-transform"
          >
            <Pencil className="w-4 h-4 text-on-surface-variant" strokeWidth={1.8} />
          </button>

          {/* Default: Copy button */}
          <button
            onClick={(e) => { e.stopPropagation(); onCopy(contact.id, contact.address) }}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg active:scale-90 transition-transform"
          >
            {copied === contact.id ? (
              <Check className="w-4 h-4 text-safe" strokeWidth={2} />
            ) : (
              <Copy className="w-4 h-4 text-on-surface-variant" strokeWidth={1.8} />
            )}
          </button>
        </>
      ) : null}
    </>
  )

  // 暗色模式：返回一个单独卡片；亮色模式：返回一个列表行
  const style = isLightMode && !isLast ? { borderColor: "var(--divider-variant)" } : undefined

  if (onClick) {
    return (
      <button
        className={containerClass}
        style={style}
        onClick={onClick}
      >
        {innerContent}
      </button>
    )
  }

  return (
    <div className={containerClass} style={style}>
      {innerContent}
    </div>
  )
}
