'use client'

import React from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PREFECTURES } from '@/lib/prefectures'
import { cn } from '@/lib/utils'

/**
 * Filter 1: Chỉ dùng để LỌC list house đang có trên màn hình.
 * Điều kiện: 物件名/管理番号, 価格, 所在地, VAS種別, 共有状態, 確認状態.
 * Không trigger external search.
 */
export interface InternalFilterState {
  keyword: string
  prefecture: string
  priceMax: string
  vasType: string
  shareStatus: string
  confirmStatus: string
}

interface InternalFilterBarProps {
  filters: InternalFilterState
  onFiltersChange: (updates: Partial<InternalFilterState>) => void
  onSearch: () => void
  className?: string
}

export function InternalFilterBar({
  filters,
  onFiltersChange,
  onSearch,
  className,
}: InternalFilterBarProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <Card className="border border-slate-200/80 shadow-lg shadow-slate-200/30 bg-white rounded-2xl overflow-hidden">
        <CardContent className="p-6 lg:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">
                キーワード（物件名 / 管理番号）
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="物件名 / 管理番号"
                  value={filters.keyword}
                  onChange={(e) => onFiltersChange({ keyword: e.target.value })}
                  className="pl-11 h-12 bg-slate-50/50 border-slate-100 hover:border-blue-200 focus:ring-2 focus:ring-blue-100 transition-all rounded-xl text-slate-900 font-medium"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">所在地</label>
              <Select
                value={filters.prefecture}
                onValueChange={(v) => onFiltersChange({ prefecture: v })}
              >
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-100 hover:border-blue-200 rounded-xl font-medium">
                  <SelectValue placeholder="すべて" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  {PREFECTURES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">価格</label>
              <Select
                value={filters.priceMax}
                onValueChange={(v) => onFiltersChange({ priceMax: v })}
              >
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-100 hover:border-blue-200 rounded-xl font-medium">
                  <SelectValue placeholder="上限なし" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  <SelectItem value="5000">5,000万円以下</SelectItem>
                  <SelectItem value="10000">1億円以下</SelectItem>
                  <SelectItem value="30000">3億円以下</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">VAS種別</label>
              <Select
                value={filters.vasType}
                onValueChange={(v) => onFiltersChange({ vasType: v })}
              >
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-100 hover:border-blue-200 rounded-xl font-medium">
                  <SelectValue placeholder="すべて" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  <SelectItem value="FLOW">FLOW</SelectItem>
                  <SelectItem value="OZ">OZ</SelectItem>
                  <SelectItem value="FAST">FAST</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-1 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">共有状態</label>
              <Select
                value={filters.shareStatus}
                onValueChange={(v) => onFiltersChange({ shareStatus: v })}
              >
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-100 rounded-xl font-medium">
                  <SelectValue placeholder="すべて" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  <SelectItem value="shared">共有中</SelectItem>
                  <SelectItem value="not_shared">未共有</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-1 space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">確認状態</label>
              <Select
                value={filters.confirmStatus}
                onValueChange={(v) => onFiltersChange({ confirmStatus: v })}
              >
                <SelectTrigger className="h-12 bg-slate-50/50 border-slate-100 rounded-xl font-medium">
                  <SelectValue placeholder="すべて" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべて</SelectItem>
                  <SelectItem value="confirmed">確認済</SelectItem>
                  <SelectItem value="unconfirmed">未確認</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-1">
              <Button
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95 flex items-center gap-2"
                onClick={onSearch}
              >
                <Search className="w-5 h-5" />
                検索
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
