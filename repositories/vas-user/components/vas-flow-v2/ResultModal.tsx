'use client'

import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PropertyCard } from './PropertyCard'
import type { DummyPropertyItem } from '@/lib/dummy-properties'
import { cn } from '@/lib/utils'

interface ResultModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  results: DummyPropertyItem[]
  onInsert: (item: DummyPropertyItem) => void
  className?: string
}

export function ResultModal({
  open,
  onOpenChange,
  results,
  onInsert,
  className,
}: ResultModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'max-w-[1100px] w-[95vw] max-h-[90vh] p-0 overflow-hidden flex flex-col rounded-2xl shadow-xl',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          className
        )}
        style={{ width: '80vw', maxWidth: '80vw' }}
      >
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 bg-white shrink-0">
          <DialogTitle className="text-xl font-bold text-slate-900">
            検索結果
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium mt-1">
            {results.length}件の物件が見つかりました。インサートでリストに追加できます。
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="flex-1 min-h-0 p-6 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {results.map((item) => (
              <PropertyCard
                key={item.id}
                item={item}
                onInsert={onInsert}
              />
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
