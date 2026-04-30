"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/language-context"
import {
  ChevronLeft,
  Minus,
  Search,
  Plus,
  Pencil,
  Copy,
  X,
  Check,
  ShieldAlert,
  QrCode,
  ClipboardPaste,
  Trash2,
} from "lucide-react"

// ─── Types ───────────────────────────────────────────────────────────────────

type ContactStatus = "safe" | "risky"

interface Contact {
  id: string
  name: string
  address: string
  status: ContactStatus
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_CONTACTS: Contact[] = [
  {
    id: "1",
    name: "我的冷钱包",
    address: "0x71C7656EC7ab88b098defB72",
    status: "safe",
  },
  {
    id: "2",
    name: "币安充值地址",
    address: "0x71C7656EC7ab88b098defB72",
    status: "safe",
  },
  {
    id: "3",
    name: "小明 (朋友)",
    address: "0x32Be343B94f860124dC4fEe2",
    status: "risky",
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function truncateAddress(addr: string, head = 10, tail = 6) {
  if (addr.length <= head + tail) return addr
  return `${addr.slice(0, head)}...${addr.slice(-tail)}`
}

// Validates EVM (0x + 40 hex chars) or Solana (base58, 32-44 chars) addresses
function validateAddress(addr: string, t: (key: string) => string): string | null {
  const trimmed = addr.trim()
  if (!trimmed) return t("contacts.enterAddress")
  const isEVM = /^0x[0-9a-fA-F]{40}$/.test(trimmed)
  const isSolana = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(trimmed)
  if (!isEVM && !isSolana) return t("contacts.invalidAddress")
  return null
}

// ─── Delete Confirm Dialog ────────────────────────────────────────────────────

function DeleteConfirmDialog({
  contact,
  onCancel,
  onConfirm,
  t,
}: {
  contact: Contact
  onCancel: () => void
  onConfirm: () => void
  t: (key: string) => string
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/70" onClick={onCancel} />
      <div className="relative bg-surface-container-high rounded-2xl w-full max-w-sm border border-outline-variant overflow-hidden">
        {/* Icon */}
        <div className="flex flex-col items-center pt-7 pb-5 px-6">
          <div className="w-14 h-14 rounded-full bg-color-negative-bg flex items-center justify-center mb-4">
            <Trash2 className="w-7 h-7 text-color-negative" strokeWidth={1.8} />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1.5">{t("contacts.deleteContact")}</h3>
          <p className="text-xs text-on-surface-variant text-center leading-relaxed">
            {t("contacts.deleteConfirm")} <span className="text-foreground font-medium">{contact.name}</span>?
          </p>
          <p className="text-xs text-on-surface-variant/60 text-center mt-1 leading-relaxed">
            {truncateAddress(contact.address)}
          </p>
        </div>

        {/* Buttons */}
        <div className="flex border-t border-outline-variant">
          <button
            onClick={onCancel}
            className="flex-1 h-13 py-4 text-sm font-medium text-on-surface-variant border-r border-outline-variant active:bg-surface-container-high transition-colors"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-13 py-4 text-sm font-semibold text-color-negative active:bg-color-negative-bg transition-colors"
          >
            {t("common.delete")}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ContactRow({
  contact,
  onEdit,
  onCopy,
  copied,
}: {
  contact: Contact
  onEdit: (c: Contact) => void
  onCopy: (id: string, address: string) => void
  copied: string | null
}) {
  const isSafe = contact.status === "safe"

  return (
    <div className="flex items-center gap-3 px-4 py-4 border-b border-outline-variant last:border-b-0">
      {/* Status indicator */}
      <div className="shrink-0">
        {isSafe ? (
          <div className="w-5 h-5 rounded-full border-2 border-outline-variant" />
        ) : (
          <div className="w-6 h-6 rounded-full bg-color-negative-bg flex items-center justify-center">
            <ShieldAlert className="w-3.5 h-3.5 text-color-negative" strokeWidth={2} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-foreground truncate">{contact.name}</span>
          <button
            onClick={() => onEdit(contact)}
            className="shrink-0 p-0.5 rounded active:scale-90 transition-transform"
          >
            <Pencil className="w-3.5 h-3.5 text-on-surface-variant" strokeWidth={1.8} />
          </button>
        </div>
        <p className="text-xs text-on-surface-variant/60 mt-0.5 truncate">
          {truncateAddress(contact.address)}
        </p>
      </div>

      {/* Copy */}
      <button
        onClick={() => onCopy(contact.id, contact.address)}
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-surface-container-high active:scale-90 transition-transform"
      >
        {copied === contact.id ? (
          <Check className="w-4 h-4 text-safe" strokeWidth={2} />
        ) : (
          <Copy className="w-4 h-4 text-on-surface-variant" strokeWidth={1.8} />
        )}
      </button>
    </div>
  )
}

// ─── Add Contact Sheet ────────────────────────────────────────────────────────

function AddContactSheet({
  onClose,
  onSave,
  t,
}: {
  onClose: () => void
  onSave: (name: string, address: string) => void
  t: (key: string) => string
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const [address, setAddress] = useState("")
  const [name, setName] = useState("")
  const [addressError, setAddressError] = useState<string | null>(null)
  const addressValid = validateAddress(address, t) === null
  const canSave = addressValid && name.trim().length > 0

  function handleNextStep() {
    const error = validateAddress(address, t)
    if (error) {
      setAddressError(error)
      return
    }
    setAddressError(null)
    setStep(2)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-surface-container rounded-t-[28px] w-full max-w-[430px] flex flex-col">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <ChevronLeft className="w-5 h-5 text-foreground" strokeWidth={2} />
          </button>
          <h2 className="text-base font-semibold text-foreground">{t("contacts.addContact")}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-foreground" strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex flex-col gap-5">
          {step === 1 ? (
            <>
              {/* Step 1: enter address first */}
              <div>
                <label className="text-xs font-medium text-on-surface-variant mb-2 block">{t("contacts.name")}</label>
                <div className="flex items-center gap-3 px-4 h-12 rounded-[12px] bg-surface-container-high border border-outline-variant">
                  <input
                    type="text"
                    placeholder={t("contacts.namePlaceholder")}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-foreground placeholder-[#494454] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-on-surface-variant mb-2 block">{t("contacts.address")}</label>
                <div className={`flex items-center gap-3 px-4 h-12 rounded-[12px] bg-surface-container-high border transition-colors ${addressError ? "border-color-negative" : "border-outline-variant focus-within:border-outline"}`}>
                  <input
                    type="text"
                    placeholder={t("contacts.addressPlaceholder")}
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); setAddressError(null) }}
                    className="flex-1 bg-transparent text-sm text-foreground placeholder-on-surface-variant/50 outline-none"
                  />
                  <button className="shrink-0">
                    <QrCode className="w-5 h-5 text-primary-container" strokeWidth={1.8} />
                  </button>
                </div>
                {addressError ? (
                  <p className="text-xs text-color-negative mt-1.5">{addressError}</p>
                ) : (
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.readText().then((text) => {
                          setAddress(text)
                          setAddressError(null)
                        }).catch(() => {})
                      }}
                      className="flex items-center gap-1.5 text-xs text-primary-container"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" strokeWidth={1.8} />
                      {t("common.paste")}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Step 2: address confirmed, enter name */}
              <div>
                <p className="text-xs font-medium text-primary-container mb-1">{t("contacts.address")}</p>
                <p className="text-sm font-medium text-foreground break-all leading-relaxed">{address}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-primary-container mb-2 block">
                  {t("contacts.name")} <span className="text-color-negative">*</span>
                </label>
                <div className="flex items-center gap-3 px-4 h-12 rounded-[12px] bg-surface-container-high border border-primary-container/40 focus-within:border-primary-container transition-colors">
                  <input
                    type="text"
                    placeholder={t("contacts.namePlaceholder")}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    className="flex-1 bg-transparent text-sm text-foreground placeholder-on-surface-variant/50 outline-none"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-10 pt-2">
          <button
            disabled={step === 2 && !canSave}
            onClick={() => {
              if (step === 1) {
                handleNextStep()
              } else if (step === 2 && canSave) {
                onSave(name.trim(), address.trim())
              }
            }}
            className={`w-full h-14 rounded-[14px] text-base font-semibold transition-all active:scale-[0.98] ${
              step === 2 && !canSave
                ? "bg-primary-weak text-primary-container/50"
                : "bg-primary-container text-on-primary-container"
            }`}
          >
            {step === 1 ? t("contacts.addContact") : t("contacts.saveContact")}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Edit Contact Sheet ───────────────────────────────────────────────────────

function EditContactSheet({
  contact,
  onClose,
  onSave,
  t,
}: {
  contact: Contact
  onClose: () => void
  onSave: (id: string, newName: string) => void
  t: (key: string) => string
}) {
  const [name, setName] = useState(contact.name)
  const canSave = name.trim().length > 0 && name.trim() !== contact.name

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-surface-container rounded-t-[28px] w-full max-w-[430px] flex flex-col">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-surface-container-highest" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <ChevronLeft className="w-5 h-5 text-foreground" strokeWidth={2} />
          </button>
          <h2 className="text-base font-semibold text-foreground">{t("contacts.editContact")}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-foreground" strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex flex-col gap-5">
          {/* Address (read-only) */}
          <div>
            <p className="text-xs font-medium text-on-surface-variant mb-1">{t("contacts.address")}</p>
            <p className="text-xs text-[#494454] break-all leading-relaxed">{contact.address}</p>
          </div>

          {/* Name field */}
          <div>
            <label className="text-xs font-medium text-primary-container mb-2 block">
              {t("contacts.name")}
            </label>
            <div className="flex items-center gap-3 px-4 h-12 rounded-[12px] bg-surface-container-high border border-primary-container/40 focus-within:border-primary-container transition-colors">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent text-sm text-foreground outline-none"
              />
              {name.length > 0 && (
                <button onClick={() => setName("")} className="shrink-0">
                  <X className="w-4 h-4 text-on-surface-variant/50" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pb-10 pt-2">
          <button
            disabled={!canSave}
            onClick={() => canSave && onSave(contact.id, name.trim())}
            className={`w-full h-14 rounded-[14px] text-base font-semibold transition-all active:scale-[0.98] ${
              canSave
                ? "bg-[#a078ff] text-[#1a1425]"
                : "bg-[#a078ff]/30 text-primary-container/50"
            }`}
          >
            {t("common.save")}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ContactsPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS)
  const [search, setSearch] = useState("")
  const [copied, setCopied] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [editTarget, setEditTarget] = useState<Contact | null>(null)
  const [deleteMode, setDeleteMode] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null)

  const safeContacts = contacts.filter((c) => c.status === "safe")
  const riskyContacts = contacts.filter((c) => c.status === "risky")

  function applySearch(list: Contact[]) {
    const q = search.toLowerCase()
    if (!q) return list
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    )
  }

  function handleCopy(id: string, address: string) {
    navigator.clipboard.writeText(address).catch(() => {})
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  function handleSaveAdd(name: string, address: string) {
    const newContact: Contact = {
      id: Date.now().toString(),
      name,
      address,
      status: "safe",
    }
    setContacts((prev) => [newContact, ...prev])
    setShowAdd(false)
  }

  function handleSaveEdit(id: string, newName: string) {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: newName } : c))
    )
    setEditTarget(null)
  }

  function handleDelete(id: string) {
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }

  const filteredSafe = applySearch(safeContacts)
  const filteredRisky = applySearch(riskyContacts)
  const hasResults = filteredSafe.length > 0 || filteredRisky.length > 0

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-surface-container">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-4 pt-14 pb-4">
        <button
          onClick={() => router.push("/settings")}
          className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-foreground" strokeWidth={2} />
        </button>

        <h1 className="text-base font-semibold text-foreground">{t("contacts.title")}</h1>

        <button
          onClick={() => setDeleteMode((v) => !v)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
            deleteMode ? "bg-[#ef4444]/15" : "hover:bg-surface-container-high"
          }`}
        >
          <Minus
            className={`w-5 h-5 ${deleteMode ? "text-[#ef4444]" : "text-foreground"}`}
            strokeWidth={2}
          />
        </button>
      </header>

      {/* Search */}
      <div className="shrink-0 px-4 pb-3">
        <div className="flex items-center gap-2.5 px-4 h-11 rounded-[12px] bg-surface-container-high border border-outline-variant focus-within:border-outline transition-colors">
          <Search className="w-4 h-4 text-[#494454] shrink-0" strokeWidth={1.8} />
          <input
            type="text"
            placeholder={t("contacts.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-xs text-foreground placeholder-[#494454] outline-none"
          />
          {search.length > 0 && (
            <button onClick={() => setSearch("")}>
              <X className="w-4 h-4 text-[#494454]" />
            </button>
          )}
        </div>
      </div>

      {/* Add button */}
      <div className="shrink-0 px-4 pb-4">
        <button
          onClick={() => setShowAdd(true)}
          className="w-full h-11 rounded-[12px] border border-dashed border-[#a078ff]/40 flex items-center justify-center gap-2 hover:bg-[#a078ff]/5 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4 text-primary-container" strokeWidth={2} />
          <span className="text-sm font-medium text-primary-container">{t("contacts.addContact")}</span>
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto min-h-0 px-4 pb-8">
        {!hasResults ? (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <Search className="w-10 h-10 text-[#2c2832]" />
            <p className="text-sm text-[#494454]">未找到相关联系人</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Safe contacts */}
            {filteredSafe.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#494454] mb-2 px-1">{t("contacts.savedAddresses")}</p>
                <div className="bg-[#1e1b24] rounded-xl overflow-hidden border border-outline-variant">
                  {filteredSafe.map((contact) => (
                    <div key={contact.id} className="flex items-center">
                      {deleteMode && (
                        <button
                          onClick={() => setDeleteTarget(contact)}
                          className="pl-4 shrink-0"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#ef4444] flex items-center justify-center">
                            <Minus className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                          </div>
                        </button>
                      )}
                      <div className="flex-1 min-w-0">
                        <ContactRow
                          contact={contact}
                          onEdit={setEditTarget}
                          onCopy={handleCopy}
                          copied={copied}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risky contacts */}
            {filteredRisky.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#494454] mb-2 px-1">{t("contacts.riskyAddresses")}</p>
                <div className="bg-[#1e1b24] rounded-xl overflow-hidden border border-[rgba(239,68,68,0.2)]">
                  {filteredRisky.map((contact) => (
                    <div key={contact.id} className="flex items-center">
                      {deleteMode && (
                        <button
                          onClick={() => setDeleteTarget(contact)}
                          className="pl-4 shrink-0"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#ef4444] flex items-center justify-center">
                            <Minus className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                          </div>
                        </button>
                      )}
                      <div className="flex-1 min-w-0">
                        <ContactRow
                          contact={contact}
                          onEdit={setEditTarget}
                          onCopy={handleCopy}
                          copied={copied}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add sheet */}
      {showAdd && (
        <AddContactSheet
          onClose={() => setShowAdd(false)}
          onSave={handleSaveAdd}
          t={t}
        />
      )}

      {/* Edit sheet */}
      {editTarget && (
        <EditContactSheet
          contact={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveEdit}
          t={t}
        />
      )}

      {/* Delete confirm dialog */}
      {deleteTarget && (
        <DeleteConfirmDialog
          contact={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            handleDelete(deleteTarget.id)
            setDeleteTarget(null)
          }}
          t={t}
        />
      )}
    </div>
  )
}
