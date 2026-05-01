"use client"

import { ChevronRight, FileText, Key, HelpCircle } from "lucide-react"
import { BottomSheet } from "@/components/bottom-sheet"
import Link from "next/link"
import { useState } from "react"
import { useTranslation } from "@/lib/language-context"

interface ImportDrawerProps {
  children: React.ReactNode
}

export function ImportDrawer({ children }: ImportDrawerProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <div onClick={() => setOpen(true)} className="flex-1 cursor-pointer">
        {children}
      </div>

      <BottomSheet open={open} onOpenChange={setOpen} title={t("import.selectMethod")}>
        <div className="text-sm text-on-surface-variant mb-4">
          {t("import.selectMethodDesc")}
        </div>

        <div className="flex flex-col gap-3">
          {/* Mnemonic option - Recommended */}
          <Link
            href="/import/mnemonic"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-4 p-4 bg-primary-weak hover:bg-primary-accent border-2 border-primary-container rounded-xl transition-all duration-200 active:scale-[0.98] group"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-container">
              <FileText className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-base font-medium text-foreground leading-6">
                {t("import.mnemonicTitle")} <span className="text-primary-container">{t("import.mnemonicRecommended")}</span>
              </h3>
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-foreground transition-colors" />
          </Link>

          {/* Private key option */}
          <Link
            href="/import/private-key"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-4 p-4 bg-surface-container-high hover:bg-surface-container-highest border border-outline rounded-xl transition-all duration-200 active:scale-[0.98] group"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container">
              <Key className="w-6 h-6 text-on-surface-variant" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-base font-medium text-foreground leading-6">{t("import.privateKeyTitle")}</h3>
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-foreground transition-colors" />
          </Link>
        </div>
      </BottomSheet>
    </>
  )
}
