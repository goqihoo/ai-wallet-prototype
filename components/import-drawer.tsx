"use client"

import { ChevronRight, FileText, Key, HelpCircle } from "lucide-react"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import Link from "next/link"

interface ImportDrawerProps {
  children: React.ReactNode
}

export function ImportDrawer({ children }: ImportDrawerProps) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        {children}
      </DrawerTrigger>
      
      {/* 手机等宽外壳容器 */}
      <div className="fixed inset-0 pointer-events-none z-[51] flex items-end justify-center">
        <div className="w-full max-w-[480px] pointer-events-auto">
          <DrawerContent className="bg-background border-t border-outline rounded-t-[24px]">
            <DrawerHeader className="px-5 pb-4 pt-2">
              <div className="flex items-center gap-2">
                <DrawerTitle 
                  className="text-[20px] font-semibold text-foreground tracking-[-0.01em]"
                  style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
                >
                  选择导入方式
                </DrawerTitle>
                <button className="flex items-center justify-center w-6 h-6 rounded-full border border-outline hover:bg-surface-container-high transition-colors">
                  <HelpCircle className="w-4 h-4 text-primary-container" />
                </button>
              </div>
              <p className="text-sm text-on-surface-variant mt-1 text-left">
                选择助记词或私钥导入已有钱包
              </p>
            </DrawerHeader>

            <div className="px-5 pb-8 flex flex-col gap-3">
              {/* Mnemonic option - Recommended */}
              <Link
                href="/import/mnemonic"
                className="w-full flex items-center gap-4 p-4 bg-primary-weak hover:bg-primary-accent border-2 border-primary-container rounded-xl transition-all duration-200 active:scale-[0.98] group"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-container">
                  <FileText className="w-6 h-6 text-white" strokeWidth={1.5} />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-base font-medium text-foreground leading-6">
                    导入助记词 <span className="text-primary-container">[推荐]</span>
                  </h3>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-foreground transition-colors" />
              </Link>

              {/* Private key option */}
              <Link
                href="/import/private-key"
                className="w-full flex items-center gap-4 p-4 bg-surface-container-high hover:bg-surface-container-highest border border-outline rounded-xl transition-all duration-200 active:scale-[0.98] group"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container">
                  <Key className="w-6 h-6 text-on-surface-variant" strokeWidth={1.5} />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-base font-medium text-foreground leading-6">导入私钥</h3>
                </div>
                <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-foreground transition-colors" />
              </Link>
            </div>
          </DrawerContent>
        </div>
      </div>
    </Drawer>
  )
}
