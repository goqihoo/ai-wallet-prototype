"use client"

import { Gift, CheckCircle2, Circle, Users, Twitter, MessageCircle, Share2, Sparkles } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

const tasksConfig = [
  { id: 1, titleKey: "airdrop.createWallet",      descKey: "airdrop.createWalletDesc",      reward: "10",  completed: true  },
  { id: 2, titleKey: "airdrop.backupMnemonic",     descKey: "airdrop.backupMnemonicDesc",     reward: "20",  completed: false },
  { id: 3, titleKey: "airdrop.firstDeposit",       descKey: "airdrop.firstDepositDesc",       reward: "50",  completed: false },
  { id: 4, titleKey: "airdrop.firstTransaction",   descKey: "airdrop.firstTransactionDesc",   reward: "30",  completed: false },
  { id: 5, titleKey: "airdrop.inviteFriend",       descKey: "airdrop.inviteFriendDesc",       reward: "100", completed: false },
]

const socialTasksConfig = [
  { id: "twitter",  titleKey: "airdrop.followTwitter",  Icon: Twitter,       reward: "15" },
  { id: "telegram", titleKey: "airdrop.joinTelegram",   Icon: MessageCircle, reward: "15" },
  { id: "share",    titleKey: "airdrop.shareOnSocial",  Icon: Share2,        reward: "10" },
]

const totalPoints  = 250
const earnedPoints = 10

export default function AirdropPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'

  const completedCount = tasksConfig.filter(task => task.completed).length
  const progressPct    = Math.round((earnedPoints / totalPoints) * 100)

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      <WalletHeader />

      <div className="flex-1 overflow-y-auto pb-24">
        {/* Hero card */}
        <div
        className="mx-5 mb-5 rounded-2xl overflow-hidden"
        style={isLightMode
          ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
          : { backgroundColor: "var(--surface-container-high)" }
        }
      >
          {/* Top accent strip */}
          <div className="h-1 w-full bg-primary-container" />

          <div className="p-5">
            {/* Icon + title row */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-primary-weak flex items-center justify-center shrink-0">
                <Gift className="w-6 h-6 text-primary-container" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">{t("nav.airdrop")}</h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {completedCount}/{tasksConfig.length} {t("airdrop.completed")}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-1 px-3 py-1 rounded-full bg-primary-weak">
                <Sparkles className="w-3.5 h-3.5 text-primary-container" />
                <span className="text-xs font-semibold text-primary-container">{earnedPoints} pts</span>
              </div>
            </div>

            {/* Progress */}
            <div className="mb-1 flex items-end justify-between">
              <span className="text-[32px] font-bold text-foreground leading-none">{earnedPoints}</span>
              <span className="text-sm text-on-surface-variant mb-1">/ {totalPoints} {t("airdrop.points")}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden mt-3">
              <div
                className="h-full rounded-full bg-primary-container transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs text-on-surface-variant mt-2">{progressPct}% {t("airdrop.completed")}</p>
          </div>
        </div>

        {/* Main tasks */}
        <div className="px-5 mb-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
            {t("airdrop.mainTasks")}
          </h3>
          <div
            className="rounded-2xl overflow-hidden"
            style={isLightMode
              ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
              : { backgroundColor: "var(--surface-container-high)" }
            }
          >
            {tasksConfig.map((task, i) => (
              <div
                key={task.id}
                className={`flex items-center gap-3 px-4 py-3.5 ${
                  i < tasksConfig.length - 1 ? (isLightMode ? "border-b border-outline-variant/50" : "border-b border-outline-variant/30") : ""
                }`}
              >
                {/* Status icon */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: task.completed
                      ? "var(--color-positive-bg)"
                      : "var(--surface-container-highest)",
                  }}
                >
                  {task.completed ? (
                    <CheckCircle2
                      className="w-5 h-5"
                      style={{ color: "var(--color-positive)" }}
                    />
                  ) : (
                    <Circle className="w-5 h-5 text-on-surface-variant" />
                  )}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium leading-tight ${
                      task.completed
                        ? "line-through text-on-surface-variant"
                        : "text-foreground"
                    }`}
                  >
                    {t(task.titleKey)}
                  </p>
                  <p className="text-xs text-on-surface-variant mt-0.5 truncate">
                    {t(task.descKey)}
                  </p>
                </div>

                {/* Reward / done badge */}
                {task.completed ? (
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                    style={{
                      color: "var(--color-positive)",
                      backgroundColor: "var(--color-positive-bg)",
                    }}
                  >
                    {t("airdrop.completed")}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-primary-container bg-primary-weak px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                    +{task.reward} {t("airdrop.points")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Social tasks */}
        <div className="px-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
            {t("airdrop.socialTasks")}
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {socialTasksConfig.map(({ id, titleKey, Icon, reward }) => (
              <button
                key={id}
                className="flex flex-col items-center gap-2.5 p-4 rounded-2xl active:scale-95 transition-all"
                style={isLightMode
                  ? { backgroundColor: "var(--surface-container)", border: "1px solid color-mix(in srgb, var(--outline-variant) 50%, transparent)" }
                  : { backgroundColor: "var(--surface-container-high)" }
                }
              >
                <div className="w-10 h-10 rounded-xl bg-primary-weak flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary-container" />
                </div>
                <p className="text-xs font-medium text-foreground text-center leading-tight">
                  {t(titleKey)}
                </p>
                <span className="text-[11px] font-semibold text-primary-container">
                  +{reward} {t("airdrop.points")}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <BottomNav active="airdrop" />
    </div>
  )
}
