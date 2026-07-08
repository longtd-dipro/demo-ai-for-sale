'use client'

import React, { useState } from 'react'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { PREFECTURES } from '@/lib/prefectures'
import { cn } from '@/lib/utils'

// External search only: full 物件種別 list (spec)
const PROPERTY_TYPES = [
  { value: '1001', label: '1棟マンション' },
  { value: '1002', label: '1棟アパート' },
  { value: '1003', label: '1棟商業ビル' },
  { value: '1004', label: '戸建賃貸' },
  { value: '1005', label: '賃貸併用住宅' },
  { value: '1006', label: '倉庫' },
  { value: '1007', label: '工場' },
  { value: '1008', label: '駐車場' },
  { value: '1009', label: 'ホテル' },
  { value: '2001', label: '区分マンション' },
  { value: '2002', label: '区分店舗' },
  { value: '2003', label: '区分事務所' },
  { value: '3001', label: '土地' },
] as const

// External search only: full 価格 list (spec)
const PRICE_OPTIONS = [
  { value: 'all', label: '上限なし' },
  { value: '300', label: '300万円以下' },
  { value: '500', label: '500万円以下' },
  { value: '800', label: '800万円以下' },
  { value: '1000', label: '1000万円以下' },
  { value: '1500', label: '1500万円以下' },
  { value: '2000', label: '2000万円以下' },
  { value: '2500', label: '2500万円以下' },
  { value: '3000', label: '3000万円以下' },
  { value: '4000', label: '4000万円以下' },
  { value: '5000', label: '5000万円以下' },
  { value: '6000', label: '6000万円以下' },
  { value: '7000', label: '7000万円以下' },
  { value: '8000', label: '8000万円以下' },
  { value: '9000', label: '9000万円以下' },
  { value: '10000', label: '1億円以下' },
  { value: '20000', label: '2億円以下' },
  { value: '30000', label: '3億円以下' },
  { value: '50000', label: '5億円以下' },
] as const

export interface ExternalSearchFilters {
  prefecture: string
  yieldMin: number
  yieldMax: number
  propertyTypes: string[]
  priceMax: string
}

const defaultFilters: ExternalSearchFilters = {
  prefecture: 'all',
  yieldMin: 0,
  yieldMax: 20,
  propertyTypes: [],
  priceMax: 'all',
}

const inputClass =
  'h-11 rounded-xl border-slate-200 bg-gray-50 text-slate-900 font-medium transition-shadow focus:ring-2 focus:ring-blue-100'

interface ExternalFilterFormProps {
  onSubmit: (filters: ExternalSearchFilters) => void
  isSearching?: boolean
  className?: string
}

export function ExternalFilterForm({
  onSubmit,
  isSearching = false,
  className,
}: ExternalFilterFormProps) {
  const [prefecture, setPrefecture] = useState(defaultFilters.prefecture)
  const [yieldRange, setYieldRange] = useState<[number, number]>([
    defaultFilters.yieldMin,
    defaultFilters.yieldMax,
  ])
  const [propertyTypes, setPropertyTypes] = useState<string[]>(
    defaultFilters.propertyTypes
  )
  const [priceMax, setPriceMax] = useState(defaultFilters.priceMax)

  const togglePropertyType = (value: string) => {
    setPropertyTypes((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    )
  }

  const handleSubmit = () => {
    onSubmit({
      prefecture,
      yieldMin: yieldRange[0],
      yieldMax: yieldRange[1],
      propertyTypes,
      priceMax,
    })
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* 基本条件 — External only */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          基本条件
        </h4>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">
              都道府県
            </Label>
            <Select value={prefecture} onValueChange={setPrefecture}>
              <SelectTrigger className={inputClass}>
                <SelectValue placeholder="選択" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                {PREFECTURES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">
              利回り (%)
            </Label>
            <div className="relative pt-6 pb-2">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100 shadow-sm">
                <span className="text-sm font-bold text-blue-700 whitespace-nowrap">
                  {yieldRange[0]}% 〜 {yieldRange[1]}%
                </span>
              </div>
              <Slider
                min={0}
                max={20}
                step={0.5}
                value={yieldRange}
                onValueChange={(v) => setYieldRange(v as [number, number])}
                className="pt-4"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 詳細条件 — External only */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          詳細条件
        </h4>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">
              物件種別
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'h-11 w-full justify-between rounded-xl border-slate-200 font-medium bg-gray-50',
                    'hover:bg-gray-100'
                  )}
                >
                  <span className="text-slate-600 truncate">
                    {propertyTypes.length === 0
                      ? '選択'
                      : `${propertyTypes.length}件選択`}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[var(--radix-popover-trigger-width)] max-h-[280px] overflow-y-auto rounded-xl p-3"
                align="start"
              >
                <div className="space-y-2">
                  {PROPERTY_TYPES.map((pt) => (
                    <label
                      key={pt.value}
                      className="flex items-center gap-2 cursor-pointer rounded-lg px-2 py-1.5 hover:bg-slate-50"
                    >
                      <Checkbox
                        checked={propertyTypes.includes(pt.value)}
                        onCheckedChange={() => togglePropertyType(pt.value)}
                      />
                      <span className="text-sm font-medium">{pt.label}</span>
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">
              価格
            </Label>
            <Select value={priceMax} onValueChange={setPriceMax}>
              <SelectTrigger className={inputClass}>
                <SelectValue placeholder="上限なし" />
              </SelectTrigger>
              <SelectContent>
                {PRICE_OPTIONS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Step 2: Click 外部検索 → loading modal → 2–3s simulate scraping → result modal */}
      <Button
        className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        onClick={handleSubmit}
        disabled={isSearching}
      >
        {isSearching ? (
          <span className="flex items-center gap-2">
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            検索中...
          </span>
        ) : (
          '外部検索'
        )}
      </Button>
    </div>
  )
}
