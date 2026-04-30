"use client"

import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Info, ChevronRight } from "lucide-react"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

interface BackupReminderSheetProps {
  open: boolean
  onClose: () => void
  onBackupClick: () => void
}

export function BackupReminderSheet({ open, onClose, onBackupClick }: BackupReminderSheetProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent 
        side="bottom" 
        className={`h-auto ${isLightMode ? "bg-background" : "bg-surface-container"} rounded-t-[24px] p-0 border-0 outline-none`}
      >
        <div className="flex flex-col px-5 py-6">
          {/* Icon */}
          <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center">
              <Info className="w-8 h-8 text-warning" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-[20px] font-semibold text-foreground mb-2 text-center">
            {t("backup.title")}
          </h2>

          {/* Description */}
          <p className="text-sm text-on-surface-variant text-center mb-6 leading-relaxed">
            {t("backup.reminder")}
          </p>

          {/* Buttons */}
          <div className="space-y-3">
            <button
              onClick={onBackupClick}
              className="w-full py-4 rounded-[12px] text-base font-semibold bg-primary-container text-on-primary-container flex items-center justify-center gap-2 btn-elevated"
              
            >
              {t("backup.backupNow")}
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 rounded-[12px] text-base font-medium bg-surface-container-high border border-outline-variant text-on-surface-variant"
            >
              {t("backup.laterCta")}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
