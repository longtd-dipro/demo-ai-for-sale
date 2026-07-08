'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { MessageCardCategory } from '@/lib/group-message-card-types'

const CATEGORY_LABELS: Record<MessageCardCategory, string> = {
  All: 'すべて',
  招待: '招待',
  ありがとう: 'ありがとう',
  誕生日: '誕生日',
  恋人: '恋人',
  お祝い: 'お祝い',
}

interface TemplateCategoryFilterProps {
  categories: MessageCardCategory[]
  active: MessageCardCategory
  onSelect: (category: MessageCardCategory) => void
}

export function TemplateCategoryFilter({
  categories,
  active,
  onSelect,
}: TemplateCategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <motion.button
          key={cat}
          type="button"
          onClick={() => onSelect(cat)}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200',
            'shadow-md border',
            active === cat
              ? 'bg-slate-900 text-white border-slate-900 shadow-slate-900/20'
              : 'bg-white/70 text-slate-600 border-white/40 hover:bg-white/90 hover:text-slate-800 backdrop-blur-sm'
          )}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          {CATEGORY_LABELS[cat]}
        </motion.button>
      ))}
    </div>
  )
}
