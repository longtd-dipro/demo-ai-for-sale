'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MessageCardTemplate } from '@/lib/group-message-card-types'

interface TemplateCardProps {
  template: MessageCardTemplate
  selected: boolean
  onSelect: () => void
}

export function TemplateCard({ template, selected, onSelect }: TemplateCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      className={cn(
        'relative w-full min-w-0 rounded-2xl overflow-hidden text-left aspect-[4/3] p-4 cursor-pointer',
        'transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 hover:scale-105 focus:scale-105',
        selected && 'ring-2 ring-emerald-400 ring-offset-2 shadow-lg shadow-emerald-500/20 scale-105'
      )}
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={cn(
          'absolute inset-0 rounded-2xl border border-white/30 pointer-events-none',
          'bg-white/20 backdrop-blur-xl shadow-xl',
          selected && 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-white/50'
        )}
        style={{
          background: selected
            ? `linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.15) 100%), ${template.background_style ?? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}`
            : undefined,
        }}
      />
      <div
        className="absolute inset-0 rounded-2xl opacity-90 pointer-events-none"
        style={{
          background: !selected
            ? template.background_style ?? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : undefined,
        }}
      />
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white pointer-events-none">
        <span className="text-2xl lg:text-3xl mb-1" aria-hidden>
          {template.emoji}
        </span>
        <span className="font-semibold text-xs lg:text-sm drop-shadow-sm">{template.title}</span>
        <p className="text-[10px] lg:text-xs text-white/90 mt-1 line-clamp-2 text-center leading-tight">
          {template.default_message}
        </p>
      </div>
      {selected && (
        <motion.div
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
        </motion.div>
      )}
    </motion.button>
  )
}
