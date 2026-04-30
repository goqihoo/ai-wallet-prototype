"use client"

import { Gift, CheckCircle2, Circle, Users, Twitter, MessageCircle, Share2 } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"
import { useAppTheme } from "@/lib/theme-context"

const tasksConfig = [
  { id: 1, titleKey: "airdrop.createWallet", descKey: "airdrop.createWalletDesc", reward: "10", completed: true, icon: CheckCircle2 },
  { id: 2, titleKey: "airdrop.backupMnemonic", descKey: "airdrop.backupMnemonicDesc", reward: "20", completed: false, icon: Circle },
  { id: 3, titleKey: "airdrop.firstDeposit", descKey: "airdrop.firstDepositDesc", reward: "50", completed: false, icon: Circle },
  { id: 4, titleKey: "airdrop.firstTransaction", descKey: "airdrop.firstTransactionDesc", reward: "30", completed: false, icon: Circle },
  { id: 5, titleKey: "airdrop.inviteFriend", descKey: "airdrop.inviteFriendDesc", reward: "100", completed: false, icon: Users },
]

const socialTasksConfig = [
  { id: "twitter", titleKey: "airdrop.followTwitter", icon: Twitter, reward: "15" },
  { id: "telegram", titleKey: "airdrop.joinTelegram", icon: MessageCircle, reward: "15" },
  { id: "share", titleKey: "airdrop.shareOnSocial", icon: Share2, reward: "10" },
]

export default function AirdropPage() {
  const { t } = useTranslation()
  const { currentDef } = useAppTheme()
  const isLightMode = currentDef?.mode === 'light'
  const completedCount = tasksConfig.filter(t => t.completed).length
  const totalPoints = 250
  const earnedPoints = 10

  const tasks = tasksConfig.map(task => ({
    ...task,
    title: t(task.titleKey),
    description: t(task.descKey),
    rewardText: `${task.reward} ${t("airdrop.points")}`,
  }))

  const socialTasks = socialTasksConfig.map(task => ({
    ...task,
    title: t(task.titleKey),
    rewardText: `${task.reward} ${t("airdrop.points")}`,
  }))

  return (
    <div className={`h-full overflow-y-auto ${isLightMode ? "bg-background" : "bg-surface-container"}`}>
      <WalletHeader />
      <div className="px-5 pb-3">
        <h1 className="text-[22px] font-bold text-foreground">{t("nav.airdrop")}</h1>
      </div>

      {/* Hero Banner */}
      <div className={`mx-5 mb-6 p-6 rounded-2xl relative overflow-hidden ${
        isLightMode
          ? "bg-surface-container border border-outline-variant"
          : "bg-gradient-to-br from-primary-container to-[color-mix(in_srgb,var(--primary-container)_70%,black)]"
      }`}>
        {!isLightMode && <>
          <div className="absolute top-4 right-4 text-white/20 text-5xl">✦</div>
          <div className="absolute bottom-6 right-10 text-white/10 text-3xl">+</div>
        </>}
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
            isLightMode ? "bg-primary-container/10" : "bg-white/20"
          }`}>
            <Gift className={`w-7 h-7 ${isLightMode ? "text-primary-container" : "text-white"}`} />
          </div>
          <div>
            <h2 className={`text-[20px] font-bold ${isLightMode ? "text-foreground" : "text-white"}`}>{t("nav.airdrop")}</h2>
            <p className={`text-sm ${isLightMode ? "text-on-surface-variant" : "text-white/80"}`}>{t("airdrop.completed")} {t("airdrop.reward")}</p>
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className={`text-[36px] font-bold ${isLightMode ? "text-foreground" : "text-white"}`}>{earnedPoints}</span>
          <span className={`text-base ${isLightMode ? "text-on-surface-variant" : "text-white/70"}`}>/ {totalPoints} {t("airdrop.points")}</span>
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${isLightMode ? "bg-outline-variant" : "bg-white/20"}`}>
          <div 
            className={`h-full rounded-full transition-all ${isLightMode ? "bg-primary-container" : "bg-white"}`}
            style={{ width: `${(earnedPoints / totalPoints) * 100}%` }}
          />
        </div>
        <p className={`text-xs mt-2 ${isLightMode ? "text-on-surface-variant" : "text-white/70"}`}>{completedCount}/{tasks.length} {t("airdrop.completed")}</p>
      </div>

      {/* Main Tasks */}
      <div className="px-5 mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">{t("airdrop.mainTasks")}</h3>
        <div className="bg-surface-container-high border border-outline-variant rounded-xl overflow-hidden">
          {tasks.map((task, i) => (
            <div 
              key={task.id}
              className={`flex items-center gap-4 p-4 ${i < tasks.length - 1 ? "border-b border-outline-variant" : ""}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                task.completed ? "bg-color-positive/10" : "bg-surface-container-highest"
              }`}>
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-color-positive" />
                ) : (
                  <Circle className="w-5 h-5 text-on-surface-variant" />
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${task.completed ? "text-on-surface-variant line-through" : "text-foreground"}`}>
                  {task.title}
                </p>
                <p className="text-xs text-on-surface-variant">{task.description}</p>
              </div>
              <span className={`text-xs font-medium ${task.completed ? "text-color-positive" : "text-primary-container"}`}>
                {task.completed ? t("airdrop.completed") : task.rewardText}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Social Tasks */}
      <div className="px-5 pb-10">
        <h3 className="text-sm font-semibold text-foreground mb-3">{t("airdrop.socialTasks")}</h3>
        <div className="grid grid-cols-3 gap-3">
          {socialTasks.map((task) => (
            <button 
              key={task.id}
              className="flex flex-col items-center gap-2 p-4 bg-surface-container-high border border-outline-variant rounded-xl hover:border-outline transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center">
                <task.icon className="w-5 h-5 text-primary-container" />
              </div>
              <p className="text-xs text-foreground text-center leading-tight">{task.title}</p>
              <span className="text-[11px] text-primary-container">{task.rewardText}</span>
            </button>
          ))}
        </div>
      </div>
      <BottomNav active="airdrop" />
    </div>
  )
}
