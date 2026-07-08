'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { MessageCardSection } from './MessageCardSection'
import { cn } from '@/lib/utils'
import type { ParticipantWithMessage } from '@/lib/group-message-card-types'

interface ParticipantCardProps {
  participant: ParticipantWithMessage
  index: number
  onChange: (patch: Partial<ParticipantWithMessage>) => void
  eventTitle?: string
  emailError?: string
  defaultExpanded?: boolean
  /** 指定時は「この参加者を削除」ボタンを表示 */
  onRemove?: () => void
}

export function ParticipantCard({
  participant,
  index,
  onChange,
  eventTitle = '',
  emailError,
  defaultExpanded = false,
  onRemove,
}: ParticipantCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded)

  return (
    <motion.div
      layout
      className={cn(
        'rounded-2xl border overflow-hidden',
        'bg-white/80 backdrop-blur-sm border-white/40 shadow-lg shadow-slate-200/50'
      )}
      initial={false}
    >
      <div className="flex items-center gap-2 w-full p-4">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex-1 flex items-center justify-between text-left hover:bg-white/50 transition-colors rounded-xl -m-2 p-2"
        >
          <span className="font-bold text-slate-900">
            参加者{index + 2}
          </span>
          {expanded ? (
            <ChevronUp className="h-5 w-5 text-slate-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slate-500" />
          )}
        </button>
        {onRemove && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            className="flex-shrink-0 p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="この参加者を削除"
            aria-label="この参加者を削除"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-5 pt-2 space-y-5 border-t border-slate-200/80 min-w-0 overflow-hidden">
              <div>
                <Label className="text-xs font-semibold text-slate-600 mb-1 block">
                  メールアドレス <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="email"
                  placeholder="example@email.com"
                  value={participant.email}
                  onChange={(e) => onChange({ email: e.target.value })}
                  className={cn(
                    'rounded-xl border-slate-200 bg-white/90 backdrop-blur-sm h-10',
                    emailError && 'border-red-500 focus-visible:ring-red-500'
                  )}
                />
                {emailError && (
                  <p className="text-xs text-red-600 mt-1">{emailError}</p>
                )}
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-600 mb-1 block">
                  氏名（任意）
                </Label>
                <Input
                  type="text"
                  placeholder="山田 太郎"
                  value={participant.name}
                  onChange={(e) => onChange({ name: e.target.value })}
                  className="rounded-xl border-slate-200 bg-white/90 backdrop-blur-sm h-10"
                />
              </div>

              <MessageCardSection
                sectionId={participant.participant_id}
                mode={participant.message_mode ?? 'template'}
                onModeChange={(mode) => onChange({ message_mode: mode })}
                templateId={participant.template_id ?? null}
                onTemplateSelect={(id) => onChange({ template_id: id })}
                messageContent={participant.message_content ?? ''}
                onMessageChange={(value) => onChange({ message_content: value })}
                eventTitle={eventTitle}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
