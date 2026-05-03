"use client"

import Link from "next/link"
import { type LucideIcon } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

interface ActionButtonBaseProps {
  icon: LucideIcon
  label: string
}

type ActionButtonProps =
  | (ActionButtonBaseProps & { href: string; onClick?: never })
  | (ActionButtonBaseProps & { onClick: () => void; href?: never })

function InnerContent({ icon: Icon, label }: ActionButtonBaseProps) {
  const { currentDef } = useAppTheme()
  const isLight = currentDef?.mode === "light"

  return (
    <div
      className="w-full aspect-square flex flex-col items-center justify-center rounded-3xl gap-1.5 hover:brightness-105 transition-colors cursor-pointer"
      style={{
        backgroundColor: isLight ? "var(--primary-weak)" : "var(--surface-container-high)",
      }}
    >
      <Icon className="w-6 h-6" style={{ color: "var(--primary-container)" }} strokeWidth={1.75} />
      <span
        className="text-xs font-medium"
        style={{ color: isLight ? "var(--primary-container)" : "var(--on-surface-variant)" }}
      >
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
        <InnerContent icon={icon} label={label} />
      </Link>
    )
  }

  return (
    <button onClick={onClick} className={base}>
      <InnerContent icon={icon} label={label} />
    </button>
  )
}
