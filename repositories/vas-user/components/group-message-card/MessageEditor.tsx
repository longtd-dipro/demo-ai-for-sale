'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CardPreview } from './CardPreview'

interface MessageEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  templateEmoji?: string
  templateGradient?: string
}

export function MessageEditor({
  value,
  onChange,
  placeholder = 'メッセージを入力...',
}: MessageEditorProps) {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div>
        <Label className="text-sm font-semibold text-slate-700 mb-2 block">
          メッセージ編集
        </Label>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[180px] resize-none rounded-xl border-slate-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-slate-400/30"
          rows={6}
        />
        <p className="text-xs text-slate-500 mt-2">
          ※ 改行や絵文字もそのままカードに反映されます
        </p>
      </div>
      <div>
        <Label className="text-sm font-semibold text-slate-700 mb-2 block">
          プレビュー
        </Label>
        <CardPreview message={value} template={null} />
      </div>
    </motion.div>
  )
}
