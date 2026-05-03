"use client"

import Link from "next/link"
import { type LucideIcon } from "lucide-react"

interface ActionButtonBaseProps {
  icon: LucideIcon
  label: string
}

type ActionButtonProps =
  | (ActionButtonBaseProps & { href: string; onClick?: never })
  | (ActionButtonBaseProps & { onClick: () => void; href?: never })

const innerContent = (icon: LucideIcon, label: string) => {
  const Icon = icon
  return (
    <div className="w-full aspect-square flex flex-col items-center justify-center rounded-3xl gap-1.5 bg-primary-weak dark:bg-surface-container-high hover:brightness-105 dark:hover:bg-surface-container-highest transition-colors cursor-pointer">
      <Icon
        className="w-6 h-6 text-primary-container"
        strokeWidth={1.75}
      />
      <span className="text-xs font-medium text-primary-container dark:text-on-surface-variant">
        {label}
      </span>
    </div>
  )
}

export function ActionButton({ icon, label, onClick, href }: ActionButtonProps) {
  const base = "flex-1 active:scale-95 transition-all duration-150"

  if (href) {
    return (
      <Link href={href} className={base}>
        {innerContent(icon, label)}
      </Link>
    )
  }

  return (
    <button onClick={onClick} className={base}>
      {innerContent(icon, label)}
    </button>
  )
}
