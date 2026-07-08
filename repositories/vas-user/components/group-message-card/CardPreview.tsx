'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { MessageCardTemplate } from '@/lib/group-message-card-types'

interface CardPreviewProps {
  message: string
  template?: MessageCardTemplate | null
  className?: string
}

export function CardPreview({ message, template, className }: CardPreviewProps) {
  const emoji = template?.emoji ?? '💌'
  const gradient = template?.background_style ?? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'

  return (
    <motion.div
      className={cn(
        'rounded-2xl overflow-hidden border border-white/30 shadow-xl',
        'bg-white/20 backdrop-blur-xl',
        'min-h-[200px] flex flex-col items-center justify-center p-8 text-center',
        className
      )}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div
        className="absolute inset-0 rounded-2xl opacity-90 -z-10"
        style={{ background: gradient }}
      />
      <div className="relative z-0">
        <span className="text-4xl mb-4 block" aria-hidden>
          {emoji}
        </span>
        <h3 className="font-semibold text-white text-lg drop-shadow-sm mb-3">
          {template?.title ?? 'メッセージカード'}
        </h3>
        <p className="text-white/95 text-sm leading-relaxed whitespace-pre-wrap max-w-sm">
          {message || 'メッセージを入力してください'}
        </p>
      </div>
    </motion.div>
  )
}
