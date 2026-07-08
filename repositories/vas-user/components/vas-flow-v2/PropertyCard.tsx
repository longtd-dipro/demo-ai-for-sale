'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  PLACEHOLDER_PROPERTY_IMAGE,
  type DummyPropertyItem,
} from '@/lib/dummy-properties'

type ImagePhase = 'primary' | 'placeholder' | 'none'

const SOURCE_BADGE_COLORS: Record<string, string> = {
  '楽待': 'bg-amber-100 text-amber-800 border-amber-200',
  'SUUMO': 'bg-red-100 text-red-800 border-red-200',
  'LIFULL': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  '健美家': 'bg-blue-100 text-blue-800 border-blue-200',
  'アットホーム': 'bg-indigo-100 text-indigo-800 border-indigo-200',
}

interface PropertyCardProps {
  item: DummyPropertyItem
  onInsert: (item: DummyPropertyItem) => void
  className?: string
}

export function PropertyCard({ item, onInsert, className }: PropertyCardProps) {
  const [phase, setPhase] = useState<ImagePhase>(() =>
    item.image ? 'primary' : 'placeholder'
  )
  const badgeClass = SOURCE_BADGE_COLORS[item.source] ?? 'bg-slate-100 text-slate-700 border-slate-200'

  useEffect(() => {
    setPhase(item.image ? 'primary' : 'placeholder')
  }, [item.id, item.image])

  const imageSrc =
    phase === 'primary' && item.image
      ? item.image
      : phase === 'placeholder'
        ? PLACEHOLDER_PROPERTY_IMAGE
        : null

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden min-w-0',
        'shadow-md hover:shadow-lg hover:border-slate-300 transition-all duration-200',
        'min-h-[320px]',
        className
      )}
    >
      {/* 画像エリア + ソースバッジ */}
      <div className="aspect-[4/3] min-h-[120px] bg-slate-100 relative overflow-hidden shrink-0">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt=""
            className="w-full h-full object-cover"
            onError={() => {
              setPhase((p) => {
                if (p === 'primary') return 'placeholder'
                if (p === 'placeholder') return 'none'
                return 'none'
              })
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm font-medium">
            画像なし
          </div>
        )}
        <Badge
          className={cn(
            'absolute top-2 right-2 border font-semibold text-[10px] shadow-sm',
            badgeClass
          )}
          variant="secondary"
        >
          {item.source}
        </Badge>
      </div>
      {/* 情報 + ボタン */}
      <div className="p-4 flex flex-col flex-1 min-h-0 min-w-0">
        <h3 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug mb-2">
          {item.title}
        </h3>
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <span className="text-base font-bold text-blue-600">{item.price}</span>
          <span className="text-emerald-600 font-bold text-sm shrink-0">{item.yield}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-4">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="line-clamp-1">{item.location}</span>
        </div>
        <div className="mt-auto flex gap-3 min-h-[40px] shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 min-w-0 h-10 text-xs font-semibold rounded-lg border-slate-300 bg-white hover:bg-slate-50 text-slate-800 whitespace-nowrap"
            onClick={() => window.open(item.url || '#', '_blank')}
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5 shrink-0" />
            詳細を見る
          </Button>
          <Button
            size="sm"
            className="flex-1 min-w-0 h-10 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
            onClick={() => onInsert(item)}
          >
            インサート
          </Button>
        </div>
      </div>
    </div>
  )
}
