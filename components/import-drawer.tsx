"use client"

import { ChevronRight, FileText, Key } from "lucide-react"
import { BottomSheet } from "@/components/bottom-sheet"
import Link from "next/link"
import { useState } from "react"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

interface ImportDrawerProps {
  children: React.ReactNode
}

export function ImportDrawer({ children }: ImportDrawerProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const [open, setOpen] = useState(false)

  const cardClass = isLightMode
    ? "w-full flex items-center gap-4 p-4 bg-surface-container hover:bg-surface-container-high rounded-xl transition-all duration-200 active:scale-[0.98] group"
    : "w-full flex items-center gap-4 p-4 bg-surface-container border border-outline-variant/60 hover:border-primary-accent hover:bg-surface-container-high rounded-xl transition-all duration-200 active:scale-[0.98] group"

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
            className={cardClass}
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-weak">
              <FileText className="w-6 h-6 text-primary-container" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-medium text-foreground leading-6">
                  {t("import.mnemonicTitle")}
                </h3>
                <span className="inline-block px-2 py-0.5 bg-primary-weak text-primary-container text-xs font-medium rounded-full">
                  {t("import.mnemonicRecommended")}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-foreground transition-colors" />
          </Link>

          {/* Private key option */}
          <Link
            href="/import/private-key"
            onClick={() => setOpen(false)}
            className={isLightMode
              ? "w-full flex items-center gap-4 p-4 bg-surface-container hover:bg-surface-container-high rounded-xl transition-all duration-200 active:scale-[0.98] group"
              : "w-full flex items-center gap-4 p-4 bg-surface-container border border-outline-variant/60 hover:border-outline hover:bg-surface-container-high rounded-xl transition-all duration-200 active:scale-[0.98] group"
            }
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-high">
              <Key className="w-6 h-6 text-on-surface-variant group-hover:text-foreground transition-colors" strokeWidth={1.5} />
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
