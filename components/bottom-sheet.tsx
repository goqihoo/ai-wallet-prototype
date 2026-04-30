"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface BottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  title?: string
}

export function BottomSheet({ open, onOpenChange, children, title }: BottomSheetProps) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => onOpenChange(false)}
        />
      )}

      {/* Bottom Sheet */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl border-t border-outline transition-all duration-300 ease-out",
          open ? "translate-y-0" : "translate-y-full"
        )}
        style={{
          maxWidth: "480px",
          margin: "0 auto",
          left: "50%",
          transform: `translateX(-50%) ${open ? "translateY(0)" : "translateY(100%)"}`,
        }}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1 bg-surface-container-high rounded-full" />
        </div>

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-6 pb-4 pt-2">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            <button
              onClick={() => onOpenChange(false)}
              className="p-1 hover:bg-surface-container-high rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-on-surface-variant" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="px-6 pb-8 max-h-[calc(100vh-200px)] overflow-y-auto">
          {children}
        </div>
      </div>
    </>
  )
}
