'use client'

import React from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SiteCardGrid } from './SiteCardGrid'

/**
 * Case 1: Drawer khi click 「外部から物件検索」.
 * Chỉ hiển thị SECTION 1: SITE SELECT (card grid).
 * Direct flow: click card → mở site → user copy URL → quay lại → URLインポート → paste → insert.
 */
interface ExternalSearchDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExternalSearchDrawer({
  open,
  onOpenChange,
}: ExternalSearchDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[420px] sm:w-[480px] max-w-[95vw] p-0 flex flex-col border-r border-slate-200 shadow-xl rounded-r-2xl"
      >
        <SheetHeader className="p-6 pb-4 border-b bg-gradient-to-b from-slate-50 to-white shrink-0">
          <SheetTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
            <span className="text-2xl">🌐</span>
            外部から物件検索
          </SheetTitle>
          <SheetDescription className="text-slate-500 font-medium text-sm">
            サイトを選んで検索 → 物件URLをコピー → 「URLインポート」で追加
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="p-6">
            <SiteCardGrid />
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
