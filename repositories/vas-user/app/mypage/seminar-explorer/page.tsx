'use client'

/**
 * Premium Seminar Explorer – booking-platform style UX
 * Glassmorphism, gradient system, micro-interactions, skeleton loading.
 * No API – dummy data only.
 */

import React, { useState, useEffect } from 'react'
import {
  Search,
  SlidersHorizontal,
  Calendar,
  User,
  Users,
  ShoppingCart,
  ChevronRight,
  X,
  Grid3X3,
  List,
  CheckCircle2,
  MapPin,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import {
  DUMMY_SEMINARS,
  type DummySeminar,
  type SeminarCategory,
  type SeminarFormat,
} from '@/lib/dummy-seminar-data'

// ─── Gradient system by category & format ─────────────────────
const CATEGORY_GRADIENTS: Record<SeminarCategory, string> = {
  ベーシック: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
  ビジネス: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
  金融: 'linear-gradient(135deg, #f97316 0%, #ef4444 100%)',
  不動産: 'linear-gradient(135deg, #14b8a6 0%, #3b82f6 100%)',
}

const FORMAT_GRADIENTS: Record<SeminarFormat, string> = {
  オンライン: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
  対面: 'linear-gradient(135deg, #475569 0%, #64748b 100%)',
}

const CATEGORY_GLOW: Record<SeminarCategory, string> = {
  ベーシック: '0 20px 40px -12px rgba(59, 130, 246, 0.35)',
  ビジネス: '0 20px 40px -12px rgba(139, 92, 246, 0.35)',
  金融: '0 20px 40px -12px rgba(249, 115, 22, 0.35)',
  不動産: '0 20px 40px -12px rgba(20, 184, 166, 0.35)',
}

const CATEGORY_FILTERS: SeminarCategory[] = ['ビジネス', 'ベーシック', '金融', '不動産']
const FORMAT_FILTERS: SeminarFormat[] = ['オンライン', '対面']

type CartItem = { seminar: DummySeminar; quantity: number }

// ─── Loading skeleton card ─────────────────────────────────────
function SeminarCardSkeleton({ isList }: { isList?: boolean }) {
  if (isList) {
    return (
      <div className="flex gap-6 p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-white/35 shadow-lg overflow-hidden">
        <Skeleton className="w-64 h-40 rounded-xl flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-3">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-6 max-w-[75%]" />
          <Skeleton className="h-4 w-full max-w-md" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-10 w-28 rounded-full" />
            <Skeleton className="h-10 w-32 rounded-full" />
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="rounded-2xl overflow-hidden bg-white/80 border border-white/35 shadow-lg">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-[80%]" />
        <div className="flex gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-8 w-20 mt-2" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-10 flex-1 rounded-full" />
          <Skeleton className="h-10 flex-1 rounded-full" />
        </div>
      </div>
    </div>
  )
}

// ─── Premium seminar card (booking-style) ───────────────────────
function SeminarCard({
  seminar,
  viewMode,
  inCart,
  onSelect,
  onAddToCart,
}: {
  seminar: DummySeminar
  viewMode: 'grid' | 'list'
  inCart: boolean
  onSelect: (s: DummySeminar) => void
  onAddToCart: (s: DummySeminar) => void
}) {
  const gradient = CATEGORY_GRADIENTS[seminar.category]
  const formatGradient = FORMAT_GRADIENTS[seminar.format]
  const glow = CATEGORY_GLOW[seminar.category]
  const isOnline = seminar.format === 'オンライン'

  const cardContent = (
    <>
      {/* Gradient glow on hover */}
      <div
        className="absolute -inset-[2px] rounded-[18px] pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100 -z-10"
        style={{
          boxShadow: `0 0 0 2px rgba(255,255,255,0.9), ${glow}`,
        }}
      />
      {/* Glass overlay on hover */}
      <div className="absolute inset-0 rounded-2xl bg-white/5 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Image area with zoom on hover */}
      <div
        className={cn(
          'relative overflow-hidden flex-shrink-0 bg-slate-200 transition-transform duration-500 ease-out group-hover:scale-105',
          viewMode === 'list' ? 'h-40 w-64' : 'aspect-[4/3]'
        )}
      >
        <img
          src={seminar.thumbnail}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            const fallback = e.currentTarget.nextElementSibling as HTMLElement
            if (fallback) fallback.style.display = 'block'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600" style={{ display: 'none' }} aria-hidden />
        {/* Gradient tag: ONLINE / OFFLINE */}
        <span
          className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold text-white shadow-lg opacity-95 seminar-badge-shimmer"
          style={{ background: formatGradient }}
        >
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </span>
        {inCart && (
          <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/90 text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className={cn('relative p-5 flex flex-col flex-1 min-w-0', viewMode === 'list' && 'py-4')}>
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 text-base leading-snug">
          {seminar.title}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
          {seminar.description}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-sm text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
            {seminar.date.replace(/-/g, '/')}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="h-4 w-4 text-slate-400 flex-shrink-0" />
            {seminar.speaker}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-slate-400 flex-shrink-0" />
            残り{seminar.remainingSeats}席
          </span>
        </div>

        {/* Price */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xl font-bold text-slate-900 dark:text-white">
            {seminar.price === 0 ? '無料' : `¥${seminar.price.toLocaleString()}`}
          </p>
        </div>

        {/* CTAs – always visible on mobile; on desktop visible on hover */}
        <div className="flex gap-2 mt-4 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity duration-250">
          <Button
            variant="outline"
            className="rounded-full px-5 py-2.5 font-semibold text-sm border-2 border-slate-200 hover:border-slate-300 hover:scale-[1.03] hover:shadow-md transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation()
              onSelect(seminar)
            }}
          >
            詳細を見る
          </Button>
          <Button
            className="rounded-full px-5 py-2.5 font-semibold text-sm bg-slate-900 hover:bg-slate-800 text-white hover:scale-[1.03] hover:shadow-lg hover:shadow-slate-900/25 transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation()
              onAddToCart(seminar)
            }}
            disabled={inCart}
          >
            {inCart ? '追加済み' : 'カートに追加'}
          </Button>
        </div>
      </div>
    </>
  )

  if (viewMode === 'list') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(seminar)}
        onKeyDown={(e) => e.key === 'Enter' && onSelect(seminar)}
        className={cn(
          'group flex rounded-2xl overflow-hidden cursor-pointer',
          'bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80',
          'shadow-lg hover:shadow-xl transition-all duration-300 ease-out',
          'hover:-translate-y-1',
          'relative'
        )}
        style={{ boxShadow: `0 4px 24px -4px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.02)` }}
      >
        {cardContent}
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(seminar)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(seminar)}
      className={cn(
        'group flex flex-col rounded-2xl overflow-hidden cursor-pointer',
        'bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80',
        'shadow-lg hover:shadow-xl transition-all duration-[250ms] ease-out',
        'hover:-translate-y-[6px]',
        'relative'
      )}
      style={{ boxShadow: `0 4px 24px -4px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.02)` }}
    >
      {cardContent}
    </div>
  )
}

// ─── Filter panel (glass, slide from left) ─────────────────────
function FilterPanel({
  open,
  onClose,
  filters,
  setFilters,
  isMobile,
}: {
  open: boolean
  onClose: () => void
  filters: { category: SeminarCategory | null; format: SeminarFormat | null }
  setFilters: React.Dispatch<React.SetStateAction<{ category: SeminarCategory | null; format: SeminarFormat | null }>>
  isMobile: boolean
}) {
  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden
      >
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
      </div>
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full overflow-y-auto transition-transform duration-300 ease-out',
          'rounded-r-2xl border-r border-white/35',
          'bg-[rgba(255,255,255,0.65)] dark:bg-[rgba(15,23,42,0.75)]',
          'backdrop-blur-[16px]',
          open ? 'translate-x-0' : '-translate-x-full',
          isMobile ? 'w-full max-w-sm' : 'w-80'
        )}
        style={{
          boxShadow: open ? '4px 0 24px -4px rgba(0,0,0,0.1)' : 'none',
        }}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">フィルター</h3>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors"
              aria-label="閉じる"
            >
              <X className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">カテゴリー</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, category: f.category === cat ? null : cat }))}
                    className={cn(
                      'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                      filters.category === cat
                        ? 'text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    )}
                    style={filters.category === cat ? { background: CATEGORY_GRADIENTS[cat] } : undefined}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">形式</p>
              <div className="flex flex-wrap gap-2">
                {FORMAT_FILTERS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, format: f.format === fmt ? null : fmt }))}
                    className={cn(
                      'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                      filters.format === fmt
                        ? 'text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    )}
                    style={filters.format === fmt ? { background: FORMAT_GRADIENTS[fmt] } : undefined}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

// ─── Detail drawer (simplified) ─────────────────────────────────
function DetailDrawer({
  seminar,
  onClose,
  onAddToCart,
  inCart,
}: {
  seminar: DummySeminar | null
  onClose: () => void
  onAddToCart: (s: DummySeminar) => void
  inCart: boolean
}) {
  if (!seminar) return null
  const gradient = CATEGORY_GRADIENTS[seminar.category]
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden rounded-l-2xl">
        <div className="relative h-56 flex-shrink-0">
          <img
            src={seminar.thumbnail}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
              const fallback = e.currentTarget.nextElementSibling as HTMLElement
              if (fallback) fallback.style.display = 'block'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600" style={{ display: 'none' }} aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white hover:bg-black/60 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <span
              className="inline-block px-3 py-1 rounded-full text-white text-xs font-semibold mb-2"
              style={{ background: gradient }}
            >
              {seminar.format}
            </span>
            <h2 className="text-xl font-bold text-white leading-tight">{seminar.title}</h2>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <p className="text-slate-600 dark:text-slate-400 text-sm">{seminar.description}</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              {seminar.date.replace(/-/g, '/')} {seminar.time}
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{seminar.location}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 col-span-2">
              <User className="h-4 w-4 flex-shrink-0" />
              {seminar.speaker}（{seminar.speakerTitle}）
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Users className="h-4 w-4 flex-shrink-0" />
              残り{seminar.remainingSeats}席 / 定員{seminar.capacity}名
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-800 p-5 flex gap-3">
          <p className="text-2xl font-bold text-slate-900 dark:text-white mr-auto">
            {seminar.price === 0 ? '無料' : `¥${seminar.price.toLocaleString()}`}
          </p>
          <Button
            variant="outline"
            className="rounded-full font-semibold"
            onClick={() => onAddToCart(seminar)}
            disabled={inCart}
          >
            {inCart ? '追加済み' : 'カートに追加'}
          </Button>
          <Button className="rounded-full font-semibold bg-slate-900 hover:bg-slate-800" onClick={onClose}>
            閉じる
          </Button>
        </div>
      </div>
    </>
  )
}

// ─── Main page ─────────────────────────────────────────────────
export default function SeminarExplorerPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filterOpen, setFilterOpen] = useState(false)
  const [filters, setFilters] = useState<{ category: SeminarCategory | null; format: SeminarFormat | null }>({
    category: null,
    format: null,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSeminar, setSelectedSeminar] = useState<DummySeminar | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isMobile, setIsMobile] = useState(false)

  const handleViewModeChange = (mode: 'grid' | 'list') => setViewMode(mode)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const fn = () => setIsMobile(mq.matches)
    fn()
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const filtered = DUMMY_SEMINARS.filter((s) => {
    if (filters.category && s.category !== filters.category) return false
    if (filters.format && s.format !== filters.format) return false
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      if (
        !s.title.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.speaker.toLowerCase().includes(q)
      )
        return false
    }
    return true
  })

  const cartIds = new Set(cartItems.map((i) => i.seminar.id))

  const handleAddToCart = (seminar: DummySeminar) => {
    if (cartIds.has(seminar.id)) return
    setCartItems((prev) => [...prev, { seminar, quantity: 1 }])
    toast({ title: 'カートに追加しました', description: seminar.title })
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Subtle background layers */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background: 'linear-gradient(180deg, #F6F9FF 0%, #FFFFFF 35%, #f8fafc 100%)',
        }}
      />
      <div
        className="fixed top-0 right-0 w-[60vw] h-[70vh] pointer-events-none -z-10 opacity-40"
        style={{
          background: 'radial-gradient(ellipse at 80% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 55%)',
        }}
      />
      <div
        className="fixed bottom-0 left-0 w-[50vw] h-[50vh] pointer-events-none -z-10 opacity-40"
        style={{
          background: 'radial-gradient(ellipse at 20% 80%, rgba(139, 92, 246, 0.12) 0%, transparent 55%)',
        }}
      />

      <FilterPanel
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        setFilters={setFilters}
        isMobile={isMobile}
      />

      {/* Hero */}
      <section className="relative pt-10 pb-12 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">
            セミナーを探す
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg mb-8">
            気になるセミナーを検索して、詳細を確認・カートに追加できます
          </p>

          {/* Search bar – glass */}
          <div
            className="max-w-2xl rounded-2xl border border-white/35 shadow-xl mb-6"
            style={{
              background: 'rgba(255,255,255,0.65)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}
          >
            <div className="flex items-center gap-3 px-5 py-3">
              <Search className="h-5 w-5 text-slate-400 flex-shrink-0" />
              <input
                type="search"
                placeholder="キーワードで検索（タイトル・講師名など）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-base"
              />
            </div>
          </div>

          {/* Filter + Sort row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm shadow-lg bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 hover:scale-[1.02] hover:shadow-xl transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
              フィルター
            </button>
            <div className="flex rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-800/80 shadow">
              <button
                type="button"
                onClick={() => handleViewModeChange('grid')}
                className={cn(
                  'p-2.5 transition-colors duration-200',
                  viewMode === 'grid' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                )}
                aria-label="グリッド表示"
                aria-pressed={viewMode === 'grid'}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange('list')}
                className={cn(
                  'p-2.5 transition-colors duration-200',
                  viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                )}
                aria-label="リスト表示"
                aria-pressed={viewMode === 'list'}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 ml-auto">
              {filtered.length}件
            </p>
          </div>
        </div>
      </section>

      {/* Seminar list */}
      <section className="px-4 md:px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div
              key={viewMode}
              className={cn(
                'grid gap-6',
                viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
              )}
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <SeminarCardSkeleton key={i} isList={viewMode === 'list'} />
              ))}
            </div>
          ) : (
            <div
              key={viewMode}
              className={cn(
                'grid gap-6 transition-[grid-template-columns] duration-300 ease-out',
                viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
              )}
            >
              {filtered.map((seminar) => (
                <SeminarCard
                  key={seminar.id}
                  seminar={seminar}
                  viewMode={viewMode}
                  inCart={cartIds.has(seminar.id)}
                  onSelect={setSelectedSeminar}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-16 text-slate-500 dark:text-slate-400">
              <p className="text-lg font-medium">該当するセミナーがありません</p>
              <p className="text-sm mt-1">フィルターやキーワードを変えてお試しください</p>
            </div>
          )}
        </div>
      </section>

      {/* Floating cart button */}
      <button
        type="button"
        onClick={() => toast({ title: 'カート', description: `${cartItems.length}件のセミナーがカートにあります（プロトタイプのため申し込みは未実装です）` })}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-white shadow-xl bg-slate-900 hover:scale-[1.03] hover:shadow-2xl transition-all duration-200"
      >
        <ShoppingCart className="h-5 w-5" />
        カート
        {cartItems.length > 0 && (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 text-xs font-bold">
            {cartItems.length}
          </span>
        )}
      </button>

      <DetailDrawer
        seminar={selectedSeminar}
        onClose={() => setSelectedSeminar(null)}
        onAddToCart={handleAddToCart}
        inCart={selectedSeminar ? cartIds.has(selectedSeminar.id) : false}
      />
    </div>
  )
}
