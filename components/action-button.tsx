"use client"

import Link from "next/link"
import { type LucideIcon } from "lucide-react"

interface ActionButtonBaseProps {
  icon: LucideIcon
  label: string
  isLightMode?: boolean
}

type ActionButtonProps =
  | (ActionButtonBaseProps & { href: string; onClick?: never })
  | (ActionButtonBaseProps & { onClick: () => void; href?: never })

const innerContent = (icon: LucideIcon, label: string, isLightMode?: boolean) => {
  const Icon = icon
  return (
    <>
      <div
        className="w-14 h-14 flex items-center justify-center rounded-3xl mb-2"
        style={isLightMode ? { backgroundColor: "var(--primary-weak)" } : { backgroundColor: "var(--surface-container-high)" }}
      >
        <Icon
          className={`w-6 h-6 ${isLightMode ? "text-primary-container" : "text-on-surface-variant"}`}
          strokeWidth={1.75}
        />
      </div>
      <span className={`text-xs font-semibold tracking-tight ${
        isLightMode ? "text-primary-container" : "text-on-surface-variant/70"
      }`}>
        {label}
      </span>
    </>
  )
}

export function ActionButton({ icon, label, isLightMode, onClick, href }: ActionButtonProps) {
  const base = "flex flex-col items-center gap-1 flex-1 active:scale-95 transition-all duration-150"

  if (href) {
    return (
      <Link href={href} className={base}>
        {innerContent(icon, label, isLightMode)}
      </Link>
    )
  }

  return (
    <button onClick={onClick} className={base}>
      {innerContent(icon, label, isLightMode)}
    </button>
  )
}
