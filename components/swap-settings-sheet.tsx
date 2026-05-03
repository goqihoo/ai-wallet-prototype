"use client"

import { useState } from "react"
import { X, Zap, Info, ShieldCheck } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"
import { Switch } from "@/components/ui/switch"

interface SwapSettingsSheetProps {
  open: boolean
  onClose: () => void
  slippage: string
  onSlippageChange: (v: string) => void
  gasPriority: "low" | "medium" | "high" | "auto"
  onGasPriorityChange: (v: "low" | "medium" | "high" | "auto") => void
  smartRiskControl: boolean
  onSmartRiskControlChange: (v: boolean) => void
}

const SLIPPAGE_PRESETS = ["0.1", "0.5", "1.0"]

const GAS_OPTIONS: { id: "auto" | "low" | "medium" | "high"; labelKey: string; descKey: string; icon: string }[] = [
  { id: "auto",   labelKey: "swap.settings.gasAuto",   descKey: "swap.settings.gasAutoDesc",   icon: "⚡" },
  { id: "low",    labelKey: "swap.settings.gasLow",    descKey: "swap.settings.gasLowDesc",    icon: "🐢" },
  { id: "medium", labelKey: "swap.settings.gasMedium", descKey: "swap.settings.gasMediumDesc", icon: "🚗" },
  { id: "high",   labelKey: "swap.settings.gasHigh",   descKey: "swap.settings.gasHighDesc",   icon: "🚀" },
]

export function SwapSettingsSheet({
  open, onClose, slippage, onSlippageChange, gasPriority, onGasPriorityChange, smartRiskControl, onSmartRiskControlChange,
}: SwapSettingsSheetProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const [customSlippage, setCustomSlippage] = useState("")
  const [isCustom, setIsCustom] = useState(!SLIPPAGE_PRESETS.includes(slippage))

  const cardStyle = isLightMode
    ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
    : { backgroundColor: "var(--surface-container-high)" }

  function handleSlippagePreset(v: string) {
    setIsCustom(false)
    setCustomSlippage("")
    onSlippageChange(v)
  }

  function handleCustomChange(raw: string) {
    const v = raw.replace(/[^0-9.]/g, "")
    setCustomSlippage(v)
    setIsCustom(true)
    if (v && parseFloat(v) > 0) onSlippageChange(v)
  }

  const isHighSlippage = parseFloat(slippage) > 1

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary-container" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-foreground">{t("swap.settings.title")}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors">
            <X className="w-5 h-5 text-on-surface-variant" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">

          {/* Slippage Tolerance */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-foreground">{t("swap.settings.slippageTitle")}</h3>
              <Info className="w-4 h-4 text-on-surface-variant/60" strokeWidth={1.5} />
            </div>
            <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">{t("swap.settings.slippageDesc")}</p>

            {/* Preset + Custom row */}
            <div className="flex gap-2">
              {SLIPPAGE_PRESETS.map((v) => (
                <button
                  key={v}
                  onClick={() => handleSlippagePreset(v)}
                  className="flex-1 h-11 rounded-2xl text-sm font-medium transition-all active:scale-95"
                  style={!isCustom && slippage === v
                    ? { backgroundColor: "var(--primary-container)", color: "var(--on-primary-container)" }
                    : cardStyle
                  }
                >
                  {v}%
                </button>
              ))}
              {/* Custom input */}
              <div
                className="flex-1 h-11 rounded-2xl flex items-center px-3 transition-all"
                style={isCustom ? { backgroundColor: "var(--primary-container)", border: "none" } : cardStyle}
              >
                <input
                  type="text"
                  inputMode="decimal"
                  value={customSlippage}
                  onChange={(e) => handleCustomChange(e.target.value)}
                  onFocus={() => setIsCustom(true)}
                  placeholder={t("swap.settings.custom")}
                  className="w-full bg-transparent text-sm text-center outline-none placeholder:text-on-surface-variant/50"
                  style={{ color: isCustom ? "var(--on-primary-container)" : "var(--foreground)" }}
                />
                <span className="text-sm shrink-0" style={{ color: isCustom ? "var(--on-primary-container)" : "var(--on-surface-variant)" }}>%</span>
              </div>
            </div>

            {/* High slippage warning */}
            {isHighSlippage && (
              <div className="flex items-start gap-2 mt-3 p-3 rounded-xl" style={{ backgroundColor: "color-mix(in srgb, #f59e0b 12%, transparent)", border: "1px solid color-mix(in srgb, #f59e0b 30%, transparent)" }}>
                <Info className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#f59e0b" }} />
                <p className="text-xs leading-relaxed" style={{ color: "#f59e0b" }}>{t("swap.settings.slippageWarning")}</p>
              </div>
            )}
          </section>

          {/* Gas Priority */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-foreground">{t("swap.settings.gasTitle")}</h3>
              <Info className="w-4 h-4 text-on-surface-variant/60" strokeWidth={1.5} />
            </div>
            <p className="text-xs text-on-surface-variant mb-4 leading-relaxed">{t("swap.settings.gasDesc")}</p>

            <div className="grid grid-cols-2 gap-2.5">
              {GAS_OPTIONS.map((opt) => {
                const isActive = gasPriority === opt.id
                return (
                  <button
                    key={opt.id}
                    onClick={() => onGasPriorityChange(opt.id)}
                    className="p-4 rounded-2xl text-left transition-all active:scale-[0.97]"
                    style={isActive
                      ? { backgroundColor: "var(--primary-container)", border: "none" }
                      : cardStyle
                    }
                  >
                    <span className="text-xl mb-1.5 block">{opt.icon}</span>
                    <p className="text-sm font-semibold mb-0.5" style={{ color: isActive ? "var(--on-primary-container)" : "var(--foreground)" }}>
                      {t(opt.labelKey)}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: isActive ? "color-mix(in srgb, var(--on-primary-container) 75%, transparent)" : "var(--on-surface-variant)" }}>
                      {t(opt.descKey)}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Smart Risk Control */}
          <section>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-primary-container" />
                  <h3 className="text-sm font-semibold text-foreground">{t("swap.settings.riskControlTitle")}</h3>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed pr-4">{t("swap.settings.riskControlDesc")}</p>
              </div>
              <Switch
                checked={smartRiskControl}
                onCheckedChange={onSmartRiskControlChange}
              />
            </div>
          </section>
        </div>

        {/* Confirm Button */}
        <div className="px-5 pb-8 pt-2 shrink-0">
          <button
            onClick={onClose}
            className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold transition-all active:scale-[0.98]"
          >
            {t("swap.settings.confirm")}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
