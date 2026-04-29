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
      <DrawerContent className="bg-[#1e1b24] border-t border-[#494454] rounded-t-[24px]">
        <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-[#494454] mt-4 mb-6" />
        
        <DrawerHeader className="px-5 pb-4">
          <div className="flex items-center gap-2">
            <DrawerTitle 
              className="text-[20px] font-semibold text-[#e7e0ed] tracking-[-0.01em]"
              style={{ fontFamily: 'var(--font-manrope), Manrope, sans-serif' }}
            >
              选择导入方式
            </DrawerTitle>
            <button className="flex items-center justify-center w-6 h-6 rounded-full border border-[#494454] hover:bg-[#211e27] transition-colors">
              <HelpCircle className="w-4 h-4 text-[#a078ff]" />
            </button>
          </div>
          <p className="text-[14px] text-[#cbc3d7] mt-1 text-left">
            选择助记词或私钥导入已有钱包
          </p>
        </DrawerHeader>

        <div className="px-5 pb-8 flex flex-col gap-3">
          {/* Mnemonic option - Recommended */}
          <Link
            href="/import/mnemonic"
            className="w-full flex items-center gap-4 p-4 bg-[rgba(208,188,255,0.06)] hover:bg-[rgba(208,188,255,0.10)] border-2 border-[#a078ff] rounded-[16px] transition-all duration-200 active:scale-[0.98] group"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#a078ff]">
              <FileText className="w-6 h-6 text-[#340080]" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-[16px] font-medium text-[#e7e0ed] leading-6">
                导入助记词 <span className="text-[#a078ff]">[推荐]</span>
              </h3>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0] group-hover:text-[#e7e0ed] transition-colors" />
          </Link>

          {/* Private key option */}
          <Link
            href="/import/private-key"
            className="w-full flex items-center gap-4 p-4 bg-[#211e27] hover:bg-[#2c2832] border border-[#494454] rounded-[16px] transition-all duration-200 active:scale-[0.98] group"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#37333d]">
              <Key className="w-6 h-6 text-[#cbc3d7]" strokeWidth={1.5} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-[16px] font-medium text-[#e7e0ed] leading-6">导入私钥</h3>
            </div>
            <ChevronRight className="w-5 h-5 text-[#958ea0] group-hover:text-[#e7e0ed] transition-colors" />
          </Link>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
