'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TemplateCard } from './TemplateCard'
import { TemplateCategoryFilter } from './TemplateCategoryFilter'
import { CardPreview } from './CardPreview'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  MESSAGE_CARD_CATEGORIES,
  getTemplatesByCategory,
  getTemplateById,
  type MessageCardCategory,
  type MessageCardTemplate,
} from '@/lib/group-message-card-types'

interface TemplateGalleryProps {
  selectedTemplateId: string | null
  messageContent: string
  onSelectTemplate: (template: MessageCardTemplate | null) => void
  onMessageChange: (value: string) => void
  eventTitle?: string // for smart suggestion (e.g. 誕生日 → highlight birthday)
  sectionId?: string // unique per participant for textarea id
}

export function TemplateGallery({
  selectedTemplateId,
  messageContent,
  onSelectTemplate,
  onMessageChange,
  eventTitle = '',
  sectionId: sectionIdProp,
}: TemplateGalleryProps) {
  const [activeCategory, setActiveCategory] =
    React.useState<MessageCardCategory>('All')
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<MessageCardTemplate | null>(null)
  const [modalMessage, setModalMessage] = useState('')
  const fallbackId = React.useId()
  const sectionId = sectionIdProp ?? fallbackId

  const templates = getTemplatesByCategory(activeCategory)
  const selectedTemplate = selectedTemplateId
    ? getTemplateById(selectedTemplateId)
    : null

  const isBirthdayEvent = eventTitle.includes('誕生日')
  const suggestedCategory: MessageCardCategory | null = isBirthdayEvent
    ? '誕生日'
    : null

  useEffect(() => {
    if (suggestedCategory && suggestedCategory !== activeCategory) {
      setActiveCategory(suggestedCategory)
    }
  }, [suggestedCategory])

  const handleCardClick = (template: MessageCardTemplate) => {
    setEditingTemplate(template)
    const isAlreadySelected = selectedTemplateId === template.id
    setModalMessage(isAlreadySelected ? messageContent : template.default_message)
    setEditModalOpen(true)
  }

  const handleConfirmSelect = () => {
    if (editingTemplate) {
      onSelectTemplate(editingTemplate)
      onMessageChange(modalMessage)
      setEditModalOpen(false)
      setEditingTemplate(null)
    }
  }

  const handleCancelModal = () => {
    setEditModalOpen(false)
    setEditingTemplate(null)
  }

  return (
    <div className="space-y-6 min-w-0 w-full max-w-full overflow-hidden">
      <div className="min-w-0">
        <Label className="text-sm font-semibold text-slate-700 mb-2 block">
          カテゴリー
        </Label>
        <TemplateCategoryFilter
          categories={MESSAGE_CARD_CATEGORIES}
          active={activeCategory}
          onSelect={setActiveCategory}
        />
      </div>

      {/* Responsive grid: 2 cols mobile, 3 tablet, 5 desktop. No horizontal overflow. */}
      <div
        className="w-full max-w-full min-w-0 overflow-x-hidden"
        style={{ width: '100%', maxWidth: '100%' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full max-w-full min-w-0"
          >
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                selected={selectedTemplateId === template.id}
                onSelect={() => handleCardClick(template)}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modal: メッセージカードを編集 (when user clicks a template card) */}
      <Dialog open={editModalOpen} onOpenChange={(open) => !open && handleCancelModal()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>メッセージカードを編集</DialogTitle>
          </DialogHeader>
          {editingTemplate && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-semibold text-slate-700 mb-2 block">選択したカード</Label>
                <CardPreview
                  message={modalMessage}
                  template={editingTemplate}
                  className="min-h-[160px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${sectionId}-modal-message`} className="text-sm font-semibold text-slate-700 block">
                  メッセージを入力
                </Label>
                <Textarea
                  id={`${sectionId}-modal-message`}
                  value={modalMessage}
                  onChange={(e) => setModalMessage(e.target.value)}
                  placeholder={editingTemplate.default_message}
                  className="min-h-[100px] resize-none rounded-xl border-slate-200 w-full"
                  rows={4}
                />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={handleCancelModal}>
              キャンセル
            </Button>
            <Button type="button" onClick={handleConfirmSelect}>
              選択する
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 選択したメッセージカード: preview + editable message (only when a template is selected) */}
      <AnimatePresence initial={false}>
        {selectedTemplate && (
          <motion.div
            className="mt-6 space-y-4 rounded-2xl border border-slate-200/80 bg-white/50 backdrop-blur-sm p-4 min-w-0"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Label className="text-sm font-bold text-slate-800">
              選択したメッセージカード
            </Label>
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-600 mb-2 block">
                  選択したカード
                </span>
                <CardPreview
                  message={messageContent}
                  template={selectedTemplate}
                  className="min-h-[180px]"
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor={`${sectionId}-message-edit`}
                  className="text-sm font-semibold text-slate-700 block"
                >
                  メッセージ編集
                </Label>
                <Textarea
                  id={`${sectionId}-message-edit`}
                  value={messageContent ?? ''}
                  onChange={(e) => onMessageChange(e.target.value)}
                  placeholder={selectedTemplate.default_message}
                  className="min-h-[120px] resize-none rounded-xl border-slate-200 bg-white/80 backdrop-blur-sm w-full"
                  rows={4}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
