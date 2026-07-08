'use client'

import React, { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface LoadingModalProps {
  open: boolean
  title?: string
  subtitle?: string
  className?: string
}

export function LoadingModal({
  open,
  title = '物件データを検索中...',
  subtitle = '外部サイトから物件情報を収集中です。しばらくお待ちください。',
  className,
}: LoadingModalProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!open) {
      setProgress(0)
      return
    }
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 95) return p
        return p + Math.random() * 12 + 4
      })
    }, 400)
    return () => clearInterval(interval)
  }, [open])

  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        className={cn('sm:max-w-md p-8 text-center', className)}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            {title}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-slate-500 font-medium mt-2">{subtitle}</p>
        <div className="flex flex-col items-center gap-6 py-8">
          <div className="w-14 h-14 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
          <div className="w-full max-w-[240px] space-y-2">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${Math.min(progress, 98)}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {Math.round(Math.min(progress, 98))}%
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
