import React from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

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

const cardClassName = (selected?: boolean, isLast?: boolean, extra?: string) => {
  // Light mode (default): list style with border divider (no bottom border for last item)
  // Dark mode: card style with rounded corners and different background
  const borderClass = !isLast ? "border-b dark:border-0" : ""
  const selectedClass = selected 
    ? "bg-surface-container-low dark:bg-primary-container/15 dark:ring-1 dark:ring-primary-container/40"
    : "hover:bg-surface-container-low dark:bg-surface-container-high dark:hover:bg-surface-container-highest"
  
  return `w-full flex items-center gap-4 px-4 py-4 dark:px-5 dark:py-5 dark:rounded-3xl transition-colors text-left ${borderClass} ${selectedClass} ${extra ?? ""}`
}

function TokenCardInner({ token, quantity, right }: Pick<TokenCardBaseProps, "token" | "quantity" | "right">) {
  return (
    <>
      <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-surface-container-low">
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
        <div className="flex items-center gap-1.5">
          <span className="text-base font-semibold text-foreground">{token.name}</span>
          {token.verified && (
            <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/50 shrink-0" strokeWidth={1.5} />
          )}
        </div>
        <span className="text-sm text-on-surface-variant/70">{quantity !== undefined && quantity !== "" ? `${quantity} ` : ""}{token.symbol}</span>
      </div>
      {right !== undefined && (
        <div className="shrink-0 text-right">{right}</div>
      )}
    </>
  )
}

export function TokenCard({ token, selected, onClick, href, quantity, right, className, isLast }: TokenCardProps) {
  const dividerStyle = !isLast ? { borderColor: "var(--divider-variant)" } : undefined
  
  if (href) {
    return (
      <Link href={href} prefetch={true} className={cardClassName(selected, isLast, className)} style={dividerStyle}>
        <TokenCardInner token={token} quantity={quantity} right={right} />
      </Link>
    )
  }
  return (
    <button onClick={onClick} className={cardClassName(selected, isLast, className)} style={dividerStyle}>
      <TokenCardInner token={token} quantity={quantity} right={right} />
    </button>
  )
}
