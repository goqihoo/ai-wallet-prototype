import React from "react"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"
import { useAppTheme } from "@/lib/theme-context"
import { useTranslation } from "@/lib/language-context"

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
  /** Translation key for tag badge (e.g. "explore.paxgTag"). */
  tagKey?: string
  /** Translation key for description text (e.g. "explore.paxg"). */
  descriptionKey?: string
}

type TokenCardProps =
  | (TokenCardBaseProps & { href: string; onClick?: never })
  | (TokenCardBaseProps & { onClick: () => void; href?: never })

function TokenCardInner({ token, quantity, right, tagKey, descriptionKey }: Pick<TokenCardBaseProps, "token" | "quantity" | "right" | "tagKey" | "descriptionKey">) {
  const { t } = useTranslation()
  const tag = tagKey ? t(tagKey as any) : undefined
  const description = descriptionKey ? t(descriptionKey as any) : undefined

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
        {/* Row 1: name + tag + verified */}
        <div className="flex items-center gap-1.5 min-w-0 h-6">
          <span className="text-base font-semibold text-foreground truncate leading-6">{token.name}</span>
          {tag && (
            <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded-md bg-primary-container/60 text-on-primary-container">
              {tag}
            </span>
          )}
          {token.verified && (
            <ShieldCheck className="w-3 h-3 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
          )}
        </div>
        {/* Row 2: description when available, otherwise symbol + quantity */}
        {description ? (
          <p className="text-xs text-on-surface-variant/60 truncate h-5 leading-5">{description}</p>
        ) : (
          <span className="text-sm text-on-surface-variant/60 block h-5 leading-5">
            {quantity !== undefined && quantity !== "" ? `${quantity} ` : ""}{token.symbol}
          </span>
        )}
      </div>
      {right !== undefined && (
        <div className="shrink-0 text-right flex flex-col justify-between h-11">
          {right}
        </div>
      )}
    </>
  )
}

export function TokenCard({ token, selected, onClick, href, quantity, right, className, isLast, tagKey, descriptionKey }: TokenCardProps) {
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"

  const cardStyle: React.CSSProperties = isLightMode
    ? {
        borderBottom: !isLast ? `1px solid var(--divider-variant)` : undefined,
        backgroundColor: selected ? "var(--surface-container-low)" : undefined,
      }
    : {
        backgroundColor: selected ? "var(--primary-container-dim, color-mix(in srgb, var(--primary-container) 15%, transparent))" : "var(--surface-container-high)",
        borderRadius: "1.5rem",
        ...(selected ? { boxShadow: `0 0 0 1px color-mix(in srgb, var(--primary-container) 40%, transparent)` } : {}),
      }

  const cardClass = isLightMode
    ? `w-full flex items-center gap-4 px-4 py-3.5 transition-colors text-left ${!selected ? "hover:bg-surface-container-low" : ""} ${className ?? ""}`
    : `w-full flex items-center gap-4 px-5 py-4 transition-colors text-left ${!selected ? "hover:bg-surface-container-highest" : ""} ${className ?? ""}`

  if (href) {
    return (
      <Link href={href} prefetch={true} className={cardClass} style={cardStyle}>
        <TokenCardInner token={token} quantity={quantity} right={right} tagKey={tagKey} descriptionKey={descriptionKey} />
      </Link>
    )
  }
  return (
    <button onClick={onClick} className={cardClass} style={cardStyle}>
      <TokenCardInner token={token} quantity={quantity} right={right} tagKey={tagKey} descriptionKey={descriptionKey} />
    </button>
  )
}
