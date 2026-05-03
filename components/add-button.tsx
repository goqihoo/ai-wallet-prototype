"use client"

import { Plus, type LucideIcon } from "lucide-react"

interface AddButtonProps {
  label: string
  onClick?: () => void
  icon?: LucideIcon
  className?: string
}

export function AddButton({ label, onClick, icon: Icon = Plus, className = "" }: AddButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl transition-colors hover:bg-primary-container/5 active:bg-primary-container/10 ${className}`}
      style={{ border: "1.5px dashed color-mix(in srgb, var(--primary-container) 50%, transparent)" }}
    >
      <Icon className="w-5 h-5 text-primary-container" />
      <span className="text-sm font-medium text-primary-container">{label}</span>
    </button>
  )
}
