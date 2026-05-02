import React from "react"
import Image from "next/image"
import { ShieldCheck } from "lucide-react"

export interface TokenCardToken {
  symbol: string
  name: string
  logo: string
  verified?: boolean
}

interface TokenCardProps {
  token: TokenCardToken
  selected?: boolean
  onClick: () => void
  /** Quantity of the token to display before the symbol. */
  quantity?: string | number
  /** Content rendered on the right side of the card. */
  right?: React.ReactNode
}

export function TokenCard({ token, selected, onClick, quantity, right }: TokenCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-colors text-left ${
        selected
          ? "bg-primary-container/15 ring-1 ring-primary-container/40"
          : "bg-surface-container-high hover:bg-surface-container-highest"
      }`}
    >
      <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
        <Image
          src={token.logo}
          alt={token.name}
          width={40}
          height={40}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-sm font-medium text-foreground">{token.name}</span>
          {token.verified && (
            <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40 shrink-0" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex items-center gap-1">
          {quantity && (
            <span className="text-xs text-on-surface-variant">{quantity}</span>
          )}
          <span className="text-xs text-on-surface-variant">{token.symbol}</span>
        </div>
      </div>
      {right !== undefined && (
        <div className="shrink-0 text-right">{right}</div>
      )}
    </button>
  )
}
