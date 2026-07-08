'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { TemplateGallery } from './TemplateGallery'
import { MessageEditor } from './MessageEditor'
import { CardPreview } from './CardPreview'
import { cn } from '@/lib/utils'
import type { MessageMode } from '@/lib/group-message-card-types'

interface MessageCardSectionProps {
  mode: MessageMode
  onModeChange: (mode: MessageMode) => void
  templateId: string | null
  onTemplateSelect: (templateId: string | null) => void
  messageContent: string
  onMessageChange: (value: string) => void
  eventTitle?: string
  /** Unique id prefix for this participant (avoids duplicate ids when multiple cards) */
  sectionId?: string
}

export function MessageCardSection({
  mode,
  onModeChange,
  templateId,
  onTemplateSelect,
  messageContent,
  onMessageChange,
  eventTitle = '',
  sectionId: sectionIdProp,
}: MessageCardSectionProps) {
  const fallbackId = React.useId()
  const sectionId = sectionIdProp ?? fallbackId
  const idTemplate = `${sectionId}-template`
  const idCustom = `${sectionId}-custom`

  return (
    <div className="space-y-6 min-w-0 overflow-hidden">
      <div>
        <Label className="text-sm font-bold text-slate-900 mb-3 block">
          メッセージカード
        </Label>
        <RadioGroup
          value={mode}
          onValueChange={(v) => onModeChange(v as MessageMode)}
          className="flex flex-col gap-2"
        >
          <motion.label
            htmlFor={idTemplate}
            className={cn(
              'flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-colors',
              mode === 'template'
                ? 'border-slate-900 bg-slate-50/80'
                : 'border-slate-200 hover:border-slate-300'
            )}
            whileTap={{ scale: 0.99 }}
          >
            <RadioGroupItem value="template" id={idTemplate} />
            <span className="font-medium text-slate-800">テンプレートから選ぶ</span>
          </motion.label>
          <motion.label
            htmlFor={idCustom}
            className={cn(
              'flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-colors',
              mode === 'custom'
                ? 'border-slate-900 bg-slate-50/80'
                : 'border-slate-200 hover:border-slate-300'
            )}
            whileTap={{ scale: 0.99 }}
          >
            <RadioGroupItem value="custom" id={idCustom} />
            <span className="font-medium text-slate-800">自分でメッセージを書く</span>
          </motion.label>
        </RadioGroup>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'template' && (
          <motion.div
            key="template"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.25 }}
            className="min-w-0 overflow-hidden"
          >
            <TemplateGallery
              selectedTemplateId={templateId}
              messageContent={messageContent ?? ''}
              onSelectTemplate={(t) => onTemplateSelect(t?.id ?? null)}
              onMessageChange={onMessageChange}
              eventTitle={eventTitle}
              sectionId={sectionId}
            />
          </motion.div>
        )}
        {mode === 'custom' && (
          <motion.div
            key="custom"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.25 }}
            className="min-w-0 overflow-hidden"
          >
            <MessageEditor
              value={messageContent ?? ''}
              onChange={onMessageChange}
              placeholder="メッセージを入力してください..."
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
