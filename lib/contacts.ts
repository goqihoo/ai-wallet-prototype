export type RiskLevel = "safe" | "risky" | "dangerous"

export interface Contact {
  id: string
  name: string
  address: string
  status: RiskLevel      // Address risk level
  txStatus?: RiskLevel   // Transaction content risk level (for simulation)
}

export const INITIAL_CONTACTS: Contact[] = [
  { id: "1", name: "我的冷钱包",        address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", status: "safe",      txStatus: "safe"      },
  { id: "2", name: "王小明 (Binance)",   address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", status: "safe",      txStatus: "safe"      },
  { id: "3", name: "币安充值地址",       address: "0x32Be343B94f860124dC4fEe278FDCBD38C102D88", status: "safe",      txStatus: "dangerous" },
  { id: "4", name: "风险地址（测试）",   address: "0x7a5935703aa7059D5652bB8b8f37F2fAa34082AF", status: "risky",     txStatus: "safe"      },
  { id: "5", name: "危险地址（测试）",   address: "0x1234567890abcdef1234567890abcdef12345678", status: "dangerous", txStatus: "dangerous" },
]

export function loadContacts(): Contact[] {
  if (typeof window === "undefined") return INITIAL_CONTACTS
  try {
    const saved = localStorage.getItem("contacts")
    if (saved) return JSON.parse(saved)
  } catch {}
  return INITIAL_CONTACTS
}

export function saveContacts(contacts: Contact[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem("contacts", JSON.stringify(contacts))
}

/** Format address as 0x1234...abcdef (first 6 chars + last 6 chars) */
export function formatAddress(address: string): string {
  if (!address || address.length < 12) return address
  return `${address.slice(0, 6)}...${address.slice(-6)}`
}
