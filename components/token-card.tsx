import React from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"

export interface TokenCardToken {
  symbol: string
  name: string
  logo: string
  verified?: boolean
}

interface TokenCardBaseProps {
  token: TokenCardToken
  selected?: boolean
  /** Quantity of the token to display before the symbol. */
  quantity?: string | number
  /** Content rendered on the right side of the card. */
  right?: React.ReactNode
  className?: string
  /** Whether this is the last item in a list (controls divider display). */
  isLast?: boolean
}

type TokenCardProps =
  | (TokenCardBaseProps & { href: string; onClick?: never })
  | (TokenCardBaseProps & { onClick: () => void; href?: never })

const cardClassName = (selected?: boolean, isLightMode?: boolean, isLast?: boolean, extra?: string) => {
  if (isLightMode) {
    // 亮色模式：列表样式，无背景卡片，底部分隔线（最后一个不显示）
    const borderClass = !isLast ? "border-b" : ""
    return `w-full flex items-center gap-4 px-4 py-3.5 transition-colors text-left ${borderClass} ${
      selected ? "bg-surface-container/10" : "hover:bg-surface-container-lowest"
    } ${extra ?? ""}`
  }
  // 暗色模式：保持原有卡片样式
  return `w-full flex items-center gap-4 px-5 py-4 rounded-3xl transition-colors text-left ${
    selected
      ? "bg-primary-container/15 ring-1 ring-primary-container/40"
      : "bg-surface-container-high hover:bg-surface-container-highest"
  } ${extra ?? ""}`
}

function TokenCardInner({ token, quantity, right }: Pick<TokenCardBaseProps, "token" | "quantity" | "right">) {
  return (
    <>
      <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-surface-container-highest">
        <img
          src={token.logo}
          alt={token.name}
          width={44}
          height={44}
          className="w-full h-full object-cover"
          loading="eager"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-sm font-semibold text-foreground">{token.name}</span>
          {token.verified && (
            <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/50 shrink-0" strokeWidth={1.5} />
          )}
        </div>
        <span className="text-xs text-on-surface-variant/70">{quantity !== undefined && quantity !== "" ? `${quantity} ` : ""}{token.symbol}</span>
      </div>
      {right !== undefined && (
        <div className="shrink-0 text-right">{right}</div>
      )}
    </>
  )
}

export function TokenCard({ token, selected, onClick, href, quantity, right, className, isLast }: TokenCardProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  
  if (href) {
    return (
      <Link href={href} prefetch={true} className={cardClassName(selected, isLightMode, isLast, className)} style={isLightMode && !isLast ? { borderColor: "var(--token-card-divider)" } : undefined}>
        <TokenCardInner token={token} quantity={quantity} right={right} />
      </Link>
    )
  }
  return (
    <button onClick={onClick} className={cardClassName(selected, isLightMode, isLast, className)} style={isLightMode && !isLast ? { borderColor: "var(--token-card-divider)" } : undefined}>
      <TokenCardInner token={token} quantity={quantity} right={right} />
    </button>
  )
}
