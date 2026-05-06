"use client"

import { Sheet, SheetContent } from "@/components/ui/sheet"
import { ShieldAlert } from "lucide-react"
import { useTranslation } from "@/lib/language-context"

interface BackupReminderSheetProps {
  open: boolean
  onClose: () => void
  onBackupClick: () => void
}

export function BackupReminderSheet({ open, onClose, onBackupClick }: BackupReminderSheetProps) {
  const { t } = useTranslation()

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-auto max-h-[60vh] bg-background rounded-t-[24px] p-0 border-0 outline-none"
      >
        <div className="flex flex-col items-center px-6 pt-8 pb-8">
          {/* Icon */}
          <div className="w-20 h-20 rounded-full bg-primary-weak flex items-center justify-center mb-5">
            <div className="w-14 h-14 rounded-full bg-primary-container/20 flex items-center justify-center">
              <ShieldAlert className="w-7 h-7 text-primary-container" strokeWidth={1.8} />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-xl font-bold text-foreground mb-2 text-center text-balance">
            {t("backup.title")}
          </h2>

          {/* Description */}
          <p className="text-sm text-on-surface-variant text-center mb-8 leading-relaxed text-pretty max-w-[280px]">
            {t("backup.reminder")}
          </p>

          {/* Buttons */}
          <div className="w-full space-y-3">
            <button
              onClick={onBackupClick}
              className="w-full py-4 rounded-2xl text-base font-semibold bg-primary-container text-on-primary-container glow-primary"
            >
              {t("backup.backupNow")}
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl text-sm font-medium text-on-surface-variant"
            >
              {t("backup.laterCta")}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
