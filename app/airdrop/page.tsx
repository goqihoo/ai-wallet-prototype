"use client"

import { Gift, CheckCircle2, Circle, Users, Twitter, MessageCircle, Share2 } from "lucide-react"
import { WalletHeader } from "@/components/wallet-header"
import { BottomNav } from "@/components/bottom-nav"
import { useTranslation } from "@/lib/language-context"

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
    <div className="h-full overflow-y-auto bg-[#15121b]">
      <WalletHeader />
      <div className="px-5 pb-3">
        <h1 className="text-[22px] font-bold text-[#e7e0ed]">{t("nav.airdrop")}</h1>
      </div>

      {/* Hero Banner */}
      <div className="mx-5 mb-6 p-6 rounded-[20px] bg-gradient-to-br from-[#a078ff] to-[#7c5ce0] relative overflow-hidden">
        <div className="absolute top-4 right-4 text-white/20 text-5xl">✦</div>
        <div className="absolute bottom-6 right-10 text-white/10 text-3xl">+</div>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-[16px] bg-white/20 flex items-center justify-center">
            <Gift className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-[20px] font-bold text-white">{t("nav.airdrop")}</h2>
            <p className="text-[14px] text-white/80">{t("airdrop.completed")} {t("airdrop.reward")}</p>
          </div>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-[36px] font-bold text-white">{earnedPoints}</span>
          <span className="text-[16px] text-white/70">/ {totalPoints} {t("airdrop.points")}</span>
        </div>
        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white rounded-full transition-all"
            style={{ width: `${(earnedPoints / totalPoints) * 100}%` }}
          />
        </div>
        <p className="text-[13px] text-white/70 mt-2">{completedCount}/{tasks.length} {t("airdrop.completed")}</p>
      </div>

      {/* Main Tasks */}
      <div className="px-5 mb-6">
        <h3 className="text-[15px] font-semibold text-[#e7e0ed] mb-3">{t("airdrop.mainTasks")}</h3>
        <div className="bg-[#211e27] border border-[#2c2832] rounded-[16px] overflow-hidden">
          {tasks.map((task, i) => (
            <div 
              key={task.id}
              className={`flex items-center gap-4 p-4 ${i < tasks.length - 1 ? "border-b border-[#2c2832]" : ""}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                task.completed ? "bg-[#22c55e]/10" : "bg-[#2c2832]"
              }`}>
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#22c55e]" />
                ) : (
                  <Circle className="w-5 h-5 text-[#958ea0]" />
                )}
              </div>
              <div className="flex-1">
                <p className={`text-[15px] font-medium ${task.completed ? "text-[#958ea0] line-through" : "text-[#e7e0ed]"}`}>
                  {task.title}
                </p>
                <p className="text-[13px] text-[#958ea0]">{task.description}</p>
              </div>
              <span className={`text-[13px] font-medium ${task.completed ? "text-[#22c55e]" : "text-[#a078ff]"}`}>
                {task.completed ? t("airdrop.completed") : task.rewardText}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Social Tasks */}
      <div className="px-5 pb-10">
        <h3 className="text-[15px] font-semibold text-[#e7e0ed] mb-3">{t("airdrop.socialTasks")}</h3>
        <div className="grid grid-cols-3 gap-3">
          {socialTasks.map((task) => (
            <button 
              key={task.id}
              className="flex flex-col items-center gap-2 p-4 bg-[#211e27] border border-[#2c2832] rounded-[16px] hover:border-[#494454] transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#2c2832] flex items-center justify-center">
                <task.icon className="w-5 h-5 text-[#a078ff]" />
              </div>
              <p className="text-[12px] text-[#e7e0ed] text-center leading-tight">{task.title}</p>
              <span className="text-[11px] text-[#a078ff]">{task.rewardText}</span>
            </button>
          ))}
        </div>
      </div>
      <BottomNav active="airdrop" />
    </div>
  )
}
