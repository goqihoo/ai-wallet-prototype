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
        className="w-full aspect-square flex items-center justify-center rounded-2xl"
        style={{ backgroundColor: isLightMode ? "var(--primary-weak)" : "var(--surface-container-high)" }}
      >
        <Icon
          className={`w-6 h-6 ${isLightMode ? "text-primary-container" : "text-primary-container"}`}
          strokeWidth={1.75}
        />
      </div>
      <span className={`text-xs font-medium mt-2 ${
        isLightMode ? "text-primary-container" : "text-on-surface-variant/70"
      }`}>
        {label}
      </span>
    </>
  )
}

export function ActionButton({ icon, label, isLightMode, onClick, href }: ActionButtonProps) {
  const base = "flex flex-col items-center flex-1 active:scale-95 transition-all duration-150"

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
