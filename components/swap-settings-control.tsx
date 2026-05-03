"use client"

import { useState } from "react"
import { Settings2, ShieldCheck, ShieldOff, X, Zap, Info, BrainCircuit } from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

const GAS_LABEL_KEY: Record<string, string> = {
  auto: "swap.settings.gasAuto",
  low: "swap.settings.gasLow",
  medium: "swap.settings.gasMedium",
  high: "swap.settings.gasHigh",
}

const SLIPPAGE_PRESETS = ["0.1", "0.5", "1.0"]

const GAS_OPTIONS: { id: "auto" | "low" | "medium" | "high"; labelKey: string; icon: string }[] = [
  { id: "auto",   labelKey: "swap.settings.gasAuto",   icon: "⚡" },
  { id: "low",    labelKey: "swap.settings.gasLow",    icon: "🐢" },
  { id: "medium", labelKey: "swap.settings.gasMedium", icon: "🚗" },
  { id: "high",   labelKey: "swap.settings.gasHigh",   icon: "🚀" },
]

export interface SwapSettingsValues {
  slippage: string
  gasPriority: "auto" | "low" | "medium" | "high"
  aiRiskControl: boolean
}

interface SwapSettingsControlProps {
  values: SwapSettingsValues
  onChange: (values: SwapSettingsValues) => void
  className?: string
}

/**
 * Self-contained component: renders the capsule button + the settings sheet together.
 * Parent only needs to hold the settings values state and pass onChange.
 */
export function SwapSettingsControl({ values, onChange, className = "" }: SwapSettingsControlProps) {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === "light"
  const [open, setOpen] = useState(false)
  const [customSlippage, setCustomSlippage] = useState("")
  const [isCustom, setIsCustom] = useState(!SLIPPAGE_PRESETS.includes(values.slippage))

  const cardStyle = isLightMode
    ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
    : { backgroundColor: "var(--surface-container-high)" }

  function handleSlippagePreset(v: string) {
    setIsCustom(false)
    setCustomSlippage("")
    onChange({ ...values, slippage: v })
  }

  function handleCustomChange(raw: string) {
    const v = raw.replace(/[^0-9.]/g, "")
    setCustomSlippage(v)
    setIsCustom(true)
    if (v && parseFloat(v) > 0) onChange({ ...values, slippage: v })
  }

  const isHighSlippage = parseFloat(values.slippage) > 1

  return (
    <>
      {/* Capsule Button */}
      <button
        onClick={() => setOpen(true)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all active:scale-95 ${className}`}
        style={{
          backgroundColor: "var(--primary-weak)",
          border: "1px solid var(--primary-accent)",
        }}
      >
        <Settings2
          className="w-3.5 h-3.5"
          style={{ color: "var(--primary-container)" }}
          strokeWidth={2}
        />
        <span
          className="text-xs font-semibold tracking-wide"
          style={{ color: "var(--primary-container)" }}
        >
          {values.slippage}% · {t(GAS_LABEL_KEY[values.gasPriority])}
        </span>
        <span
          className="w-px h-3 mx-0.5"
          style={{ backgroundColor: "var(--primary-accent)" }}
        />
        {values.aiRiskControl ? (
          <ShieldCheck
            className="w-3.5 h-3.5"
            style={{ color: "var(--primary-container)" }}
            strokeWidth={2}
          />
        ) : (
          <ShieldOff
            className="w-3.5 h-3.5"
            style={{ color: "var(--on-surface-variant)" }}
            strokeWidth={2}
          />
        )}
      </button>

      {/* Settings Sheet */}
      <Sheet open={open} onOpenChange={(o) => !o && setOpen(false)}>
        <SheetContent side="bottom" className="h-[85vh] bg-background rounded-t-[28px] p-0 border-0 outline-none flex flex-col">
          {/* Header */}
          <header className="flex items-center justify-between px-4 py-4 border-b border-outline-variant/30 shrink-0">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary-container" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-foreground">{t("swap.settings.title")}</h2>
            </div>
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors">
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

              <div className="flex gap-2">
                {SLIPPAGE_PRESETS.map((v) => (
                  <button
                    key={v}
                    onClick={() => handleSlippagePreset(v)}
                    className="flex-1 h-11 rounded-2xl text-sm font-medium transition-all active:scale-95"
                    style={!isCustom && values.slippage === v
                      ? { backgroundColor: "var(--primary-container)", color: "var(--on-primary-container)" }
                      : { ...cardStyle }
                    }
                  >
                    {v}%
                  </button>
                ))}
                <div
                  className="flex-1 h-11 rounded-2xl flex items-center px-3 transition-all"
                  style={isCustom
                    ? { backgroundColor: "var(--primary-container)" }
                    : { ...cardStyle }
                  }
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

              {isHighSlippage && (
                <div className="flex items-start gap-2 mt-3 p-3 rounded-xl" style={{ backgroundColor: "color-mix(in srgb, #f59e0b 12%, transparent)", border: "1px solid color-mix(in srgb, #f59e0b 30%, transparent)" }}>
                  <Info className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "#f59e0b" }} />
                  <p className="text-xs leading-relaxed" style={{ color: "#f59e0b" }}>{t("swap.settings.slippageWarning")}</p>
                </div>
              )}
            </section>

            {/* Gas Priority */}
            <section>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-sm font-semibold text-foreground">{t("swap.settings.gasTitle")}</h3>
                <Info className="w-4 h-4 text-on-surface-variant/60" strokeWidth={1.5} />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {GAS_OPTIONS.map((opt) => {
                  const isActive = values.gasPriority === opt.id
                  return (
                    <button
                      key={opt.id}
                      onClick={() => onChange({ ...values, gasPriority: opt.id })}
                      className="p-2.5 rounded-xl text-center transition-all active:scale-[0.97]"
                      style={isActive
                        ? { backgroundColor: "var(--primary-container)", border: "1px solid var(--primary-container)" }
                        : { ...cardStyle }
                      }
                    >
                      <span className="text-lg mb-0.5 block">{opt.icon}</span>
                      <p className="text-xs font-semibold" style={{ color: isActive ? "var(--on-primary-container)" : "var(--foreground)" }}>
                        {t(opt.labelKey)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* AI Risk Control */}
            <section>
              <div className="flex items-center justify-between">
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-2 mb-1">
                    <BrainCircuit className="w-4 h-4 text-primary-container" />
                    <h3 className="text-sm font-semibold text-foreground">{t("swap.settings.aiRiskControlTitle")}</h3>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{t("swap.settings.aiRiskControlDesc")}</p>
                </div>
                <Switch
                  checked={values.aiRiskControl}
                  onCheckedChange={(v) => onChange({ ...values, aiRiskControl: v })}
                />
              </div>
            </section>
          </div>

          <div className="px-5 pb-8 pt-2 shrink-0">
            <button
              onClick={() => setOpen(false)}
              className="w-full h-14 rounded-2xl bg-primary-container text-on-primary-container text-base font-semibold transition-all active:scale-[0.98]"
            >
              {t("swap.settings.confirm")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
