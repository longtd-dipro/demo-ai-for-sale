'use client'

/**
 * Seminar Discovery V2 - Netflix-style scroll-based discovery layout
 * Features: event detail drawer, cart, seminar registration dialog
 */

import React, { useState } from 'react'
import { ChevronRight, Calendar, ShoppingCart, X, MapPin, Clock, Users, User, CheckCircle2, ChevronLeft, Trash2, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import {
  getFeaturedSeminar,
  getAiRecommendations,
  getSeminarsByCategory,
  getSeminarsByTimePeriod,
  getPopularRanking,
  type DummySeminar,
  type SeminarCategory,
  type TimePeriod,
} from '@/lib/dummy-seminar-data'

const CATEGORY_LABELS: Record<SeminarCategory, string> = {
  ビジネス: 'ビジネスセミナー',
  ベーシック: 'ベーシックセミナー',
  金融: '金融セミナー',
  不動産: '不動産セミナー',
}

const TIME_PERIOD_LABELS: Record<TimePeriod, string> = {
  来週: '来週開催',
  今月: '今月開催',
  来月: '来月開催',
}

const CATEGORY_FILTERS: SeminarCategory[] = ['ビジネス', 'ベーシック', '金融', '不動産']
const TIME_FILTERS = ['今週', '今月', '来月'] as const
const TARGET_FILTERS = ['新規向け', '既存向け'] as const
const PRICE_FILTERS = ['無料', '有料'] as const

// ─── Cart item ───────────────────────────────────────────────
type CartItem = { seminar: DummySeminar; quantity: number }

// ─── Seminar Card ─────────────────────────────────────────────
function SeminarCard({
  seminar,
  showRank,
  compact = false,
  fullWidth = false,
  onSelect,
  inCart,
}: {
  seminar: DummySeminar
  showRank?: number
  compact?: boolean
  fullWidth?: boolean
  onSelect: (s: DummySeminar) => void
  inCart: boolean
}) {
  return (
    <div
      onClick={() => onSelect(seminar)}
      className={cn(
        'group rounded-2xl overflow-hidden bg-white shadow-md transition-all duration-300 cursor-pointer relative',
        fullWidth ? 'hover:shadow-xl' : 'hover:scale-[1.03] hover:shadow-xl',
        fullWidth ? 'w-full flex' : 'flex-shrink-0',
        fullWidth ? '' : compact ? 'w-48' : 'w-56'
      )}
    >
      {/* Cart indicator */}
      {inCart && (
        <span className="absolute top-2 right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 shadow-md">
          <CheckCircle2 className="h-3 w-3 text-white" />
        </span>
      )}
      <div
        className={cn(
          'relative overflow-hidden flex-shrink-0 bg-slate-200',
          fullWidth ? 'aspect-video w-64' : 'aspect-video'
        )}
      >
        <img
          src={seminar.thumbnail}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
            const fallback = e.currentTarget.nextElementSibling as HTMLElement
            if (fallback) fallback.style.display = 'block'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600" style={{ display: 'none' }} aria-hidden />
        {showRank !== undefined && (
          <div className="absolute top-2 left-2 w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-white font-bold text-sm">
            {showRank}位
          </div>
        )}
        <div className="absolute bottom-2 left-2 right-2 flex gap-1.5 flex-wrap">
          <span className="inline-block px-2 py-0.5 rounded-full bg-black/50 text-white text-xs">
            {seminar.format}
          </span>
          {seminar.priceType === '無料' ? (
            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/80 text-white text-xs font-bold">無料</span>
          ) : (
            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-500/80 text-white text-xs font-bold">¥{seminar.price.toLocaleString()}</span>
          )}
        </div>
      </div>
      <div className={cn('p-4 flex-1', compact ? 'p-3' : '')}>
        <h3
          className={cn(
            'font-semibold text-slate-900 line-clamp-2',
            compact ? 'text-sm' : 'text-base'
          )}
        >
          {seminar.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          {seminar.date.replace(/-/g, '/')} {seminar.time}
        </p>
        <div className="flex gap-1.5 mt-2 flex-wrap">
          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">
            {seminar.target}
          </span>
          {seminar.remainingSeats <= 5 && (
            <span className="inline-block px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-medium">
              残り{seminar.remainingSeats}席
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function HorizontalScrollRow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide',
        'snap-x snap-mandatory [&>*]:snap-start',
        className
      )}
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {children}
    </div>
  )
}

// ─── Detail Drawer ────────────────────────────────────────────
function DetailDrawer({
  seminar,
  onClose,
  onAddToCart,
  onRegister,
  inCart,
}: {
  seminar: DummySeminar | null
  onClose: () => void
  onAddToCart: (s: DummySeminar) => void
  onRegister: (s: DummySeminar) => void
  inCart: boolean
}) {
  if (!seminar) return null

  const isFull = seminar.remainingSeats === 0
  const isAlmostFull = seminar.remainingSeats <= 5

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Thumbnail header */}
        <div className="relative h-52 flex-shrink-0">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/40 flex items-center justify-center text-white hover:bg-black/60 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex gap-2 mb-2">
              <Badge className="bg-white/20 text-white border-0 text-xs">{seminar.category}</Badge>
              <Badge className="bg-white/20 text-white border-0 text-xs">{seminar.format}</Badge>
              {seminar.priceType === '無料'
                ? <Badge className="bg-emerald-500/80 text-white border-0 text-xs font-bold">無料</Badge>
                : <Badge className="bg-amber-500/80 text-white border-0 text-xs font-bold">¥{seminar.price.toLocaleString()}</Badge>
              }
            </div>
            <h2 className="text-xl font-bold text-white leading-tight">{seminar.title}</h2>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Meta info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{seminar.date.replace(/-/g, '/')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{seminar.time}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 col-span-2">
                <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{seminar.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <User className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{seminar.speaker}（{seminar.speakerTitle}）</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Users className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>
                  定員 {seminar.capacity}名
                  {isAlmostFull && !isFull
                    ? <span className="ml-1 text-red-500 font-semibold">（残り{seminar.remainingSeats}席）</span>
                    : isFull
                      ? <span className="ml-1 text-red-600 font-bold">（満席）</span>
                      : <span className="ml-1 text-slate-400">（空きあり）</span>
                  }
                </span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">セミナー概要</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{seminar.description}</p>
            </div>

            {/* Agenda */}
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3">アジェンダ</h3>
              <ol className="space-y-2">
                {seminar.agenda.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-100 text-slate-500 font-bold text-xs flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>

            {/* Seat availability bar */}
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>残席状況</span>
                <span>{seminar.remainingSeats} / {seminar.capacity} 席</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    isFull ? 'bg-red-400' : isAlmostFull ? 'bg-amber-400' : 'bg-emerald-400'
                  )}
                  style={{ width: `${Math.max(0, 100 - (seminar.remainingSeats / seminar.capacity) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="flex-shrink-0 border-t border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-slate-500">参加費</span>
            <span className="text-xl font-bold text-slate-900">
              {seminar.price === 0 ? '無料' : `¥${seminar.price.toLocaleString()}`}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className={cn(
                'h-12 flex-1 gap-2 font-bold border-2',
                inCart
                  ? 'border-emerald-500 text-emerald-600 bg-emerald-50'
                  : 'border-slate-300 text-slate-700'
              )}
              disabled={isFull}
              onClick={() => !inCart && onAddToCart(seminar)}
            >
              <ShoppingCart className="h-4 w-4" />
              {inCart ? 'カートに追加済み' : 'カートに追加'}
            </Button>
            <Button
              className="h-12 flex-1 gap-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={isFull}
              onClick={() => onRegister(seminar)}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isFull ? '満席' : 'セミナーに申し込む'}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Cart Drawer ──────────────────────────────────────────────
function CartDrawer({
  items,
  onClose,
  onRemove,
  onCheckout,
}: {
  items: CartItem[]
  onClose: () => void
  onRemove: (id: string) => void
  onCheckout: () => void
}) {
  const total = items.reduce((sum, i) => sum + i.seminar.price * i.quantity, 0)

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-emerald-600" />
            カート
            <span className="ml-1 text-sm font-medium text-slate-500">（{items.length}件）</span>
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingCart className="h-12 w-12 text-slate-200 mb-4" />
              <p className="text-sm text-slate-500">カートは空です</p>
              <p className="text-xs text-slate-400 mt-1">気になるセミナーをカートに追加してください</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.seminar.id} className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="relative w-14 h-14 flex-shrink-0 overflow-hidden rounded-lg bg-slate-200">
                  <img
                    src={item.seminar.thumbnail}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement
                      if (fallback) fallback.style.display = 'block'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600" style={{ display: 'none' }} aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-tight">{item.seminar.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{item.seminar.date.replace(/-/g, '/')} {item.seminar.time}</p>
                  <p className="text-xs text-slate-400">{item.seminar.format} · {item.seminar.target}</p>
                  <p className="text-sm font-bold text-slate-800 mt-1">
                    {item.seminar.price === 0 ? '無料' : `¥${item.seminar.price.toLocaleString()}`}
                  </p>
                </div>
                <button
                  onClick={() => onRemove(item.seminar.id)}
                  className="flex-shrink-0 w-7 h-7 rounded-full bg-slate-200 hover:bg-red-100 hover:text-red-500 flex items-center justify-center transition-colors text-slate-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="flex-shrink-0 border-t border-slate-200 p-5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">合計金額（税込）</span>
              <span className="text-2xl font-bold text-slate-900">
                {total === 0 ? '無料' : `¥${total.toLocaleString()}`}
              </span>
            </div>
            <Button
              className="w-full h-13 bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 text-base py-3"
              onClick={onCheckout}
            >
              <CreditCard className="h-5 w-5" />
              まとめて申し込む
            </Button>
          </div>
        )}
      </div>
    </>
  )
}

// ─── Registration Success Dialog ──────────────────────────────
function RegisterDialog({
  seminar,
  onClose,
}: {
  seminar: DummySeminar | null
  onClose: () => void
}) {
  if (!seminar) return null
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">申し込み完了！</h2>
            <p className="text-sm text-slate-500 mb-1">以下のセミナーへの申し込みを受け付けました。</p>
            <div className="mt-4 p-4 rounded-2xl bg-slate-50 text-left space-y-2">
              <p className="text-sm font-bold text-slate-800 leading-snug">{seminar.title}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {seminar.date.replace(/-/g, '/')} {seminar.time}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {seminar.location}
              </p>
            </div>
            <p className="text-xs text-slate-400 mt-4">
              確認メールをご登録のアドレスに送信しました。
            </p>
            <Button
              className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
              onClick={onClose}
            >
              閉じる
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Checkout Success Dialog ──────────────────────────────────
function CheckoutDialog({
  count,
  onClose,
}: {
  count: number
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-emerald-400 to-teal-500" />
        <div className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">申し込み完了！</h2>
          <p className="text-sm text-slate-500">
            {count}件のセミナーへの申し込みを受け付けました。<br />
            確認メールをご登録のアドレスに送信しました。
          </p>
          <Button
            className="mt-6 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
            onClick={onClose}
          >
            閉じる
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────
export default function SeminarDiscoveryV2Page() {
  const { toast } = useToast()
  const [viewMode, setViewMode] = useState<'discovery' | 'calendar'>('discovery')
  const [filters, setFilters] = useState({
    category: null as SeminarCategory | null,
    time: null as (typeof TIME_FILTERS)[number] | null,
    target: null as (typeof TARGET_FILTERS)[number] | null,
    price: null as (typeof PRICE_FILTERS)[number] | null,
  })

  const [selectedSeminar, setSelectedSeminar] = useState<DummySeminar | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [registerSeminar, setRegisterSeminar] = useState<DummySeminar | null>(null)
  const [checkoutCount, setCheckoutCount] = useState<number | null>(null)

  const featured = getFeaturedSeminar()
  const aiRecs = getAiRecommendations()
  const byCategory = getSeminarsByCategory()
  const byTimePeriod = getSeminarsByTimePeriod()
  const popular = getPopularRanking()

  const cartIds = new Set(cartItems.map((i) => i.seminar.id))
  const cartCount = cartItems.length

  const handleAddToCart = (seminar: DummySeminar) => {
    if (cartIds.has(seminar.id)) return
    setCartItems((prev) => [...prev, { seminar, quantity: 1 }])
    toast({ title: 'カートに追加しました', description: seminar.title })
  }

  const handleRemoveFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.seminar.id !== id))
  }

  const handleRegister = (seminar: DummySeminar) => {
    setSelectedSeminar(null)
    setRegisterSeminar(seminar)
    // If in cart, remove it after individual registration
    setCartItems((prev) => prev.filter((i) => i.seminar.id !== seminar.id))
  }

  const handleCheckout = () => {
    const count = cartItems.length
    setCheckoutCount(count)
    setCartItems([])
    setCartOpen(false)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('discovery')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                viewMode === 'discovery' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              発見する
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                viewMode === 'calendar' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              カレンダーで見る
            </button>
          </div>
          {/* Cart button */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 font-medium text-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            カート
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Calendar className="w-16 h-16 mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">カレンダー表示は今後実装予定です</p>
        </div>
      ) : (
        <>
          {/* Hero Section */}
          <section
            className="relative w-full aspect-[21/9] max-h-[420px] overflow-hidden cursor-pointer"
            onClick={() => setSelectedSeminar(featured)}
          >
            <img
              src={featured.thumbnail}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
                const fallback = e.currentTarget.nextElementSibling as HTMLElement
                if (fallback) fallback.style.display = 'block'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600" style={{ display: 'none' }} aria-hidden />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
              <div className="max-w-3xl">
                <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-sm mb-3">
                  {featured.category}
                </span>
                <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">{featured.title}</h1>
                <p className="text-white/90 text-sm md:text-base mb-4 line-clamp-2">{featured.description}</p>
                <p className="text-white/80 text-sm mb-5">
                  {featured.date.replace(/-/g, '/')} {featured.time} ・ {featured.location}
                </p>
                <div className="flex gap-3">
                  <Button
                    size="lg"
                    className="bg-white text-slate-900 hover:bg-slate-100 font-bold"
                    onClick={(e) => { e.stopPropagation(); setSelectedSeminar(featured) }}
                  >
                    詳細を見る
                  </Button>
                  <Button
                    size="lg"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold gap-2"
                    onClick={(e) => { e.stopPropagation(); handleAddToCart(featured) }}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {cartIds.has(featured.id) ? 'カート追加済み' : 'カートに追加'}
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* Filter Bar */}
          <section className="bg-white border-b border-slate-200 py-4">
            <div className="max-w-7xl mx-auto px-4">
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-slate-500">カテゴリー:</span>
                  {CATEGORY_FILTERS.map((cat) => (
                    <button key={cat} onClick={() => setFilters((f) => ({ ...f, category: f.category === cat ? null : cat }))}
                      className={cn('px-3 py-1.5 rounded-full text-sm font-medium transition-colors', filters.category === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-slate-500">開催時期:</span>
                  {TIME_FILTERS.map((t) => (
                    <button key={t} onClick={() => setFilters((f) => ({ ...f, time: f.time === t ? null : t }))}
                      className={cn('px-3 py-1.5 rounded-full text-sm font-medium transition-colors', filters.time === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-slate-500">対象:</span>
                  {TARGET_FILTERS.map((t) => (
                    <button key={t} onClick={() => setFilters((f) => ({ ...f, target: f.target === t ? null : t }))}
                      className={cn('px-3 py-1.5 rounded-full text-sm font-medium transition-colors', filters.target === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-slate-500">価格:</span>
                  {PRICE_FILTERS.map((p) => (
                    <button key={p} onClick={() => setFilters((f) => ({ ...f, price: f.price === p ? null : p }))}
                      className={cn('px-3 py-1.5 rounded-full text-sm font-medium transition-colors', filters.price === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
            {/* AI Recommendation */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-1">あなたへのおすすめ</h2>
              <p className="text-sm text-slate-500 mb-4">参加履歴に基づいたおすすめセミナー</p>
              <HorizontalScrollRow>
                {aiRecs.map((s) => (
                  <SeminarCard key={s.id} seminar={s} compact onSelect={setSelectedSeminar} inCart={cartIds.has(s.id)} />
                ))}
              </HorizontalScrollRow>
            </section>

            {/* Category Rows */}
            {(Object.keys(byCategory) as SeminarCategory[]).map((category) => {
              const items = byCategory[category]
              if (items.length === 0) return null
              return (
                <section key={category}>
                  <div className="group flex items-center gap-2 mb-4">
                    <h2 className="text-xl font-bold text-slate-900">{CATEGORY_LABELS[category]}</h2>
                    <ChevronRight className="w-5 h-5 text-slate-500" />
                  </div>
                  <HorizontalScrollRow>
                    {items.map((s) => (
                      <SeminarCard key={s.id} seminar={s} onSelect={setSelectedSeminar} inCart={cartIds.has(s.id)} />
                    ))}
                  </HorizontalScrollRow>
                </section>
              )
            })}

            {/* Time-based Discovery */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6">開催時期で探す</h2>
              <div className="space-y-8">
                {(Object.keys(byTimePeriod) as TimePeriod[]).map((period) => {
                  const items = byTimePeriod[period]
                  if (items.length === 0) return null
                  return (
                    <div key={period}>
                      <h3 className="text-base font-semibold text-slate-700 mb-3">{TIME_PERIOD_LABELS[period]}</h3>
                      <HorizontalScrollRow>
                        {items.map((s) => (
                          <SeminarCard key={s.id} seminar={s} compact onSelect={setSelectedSeminar} inCart={cartIds.has(s.id)} />
                        ))}
                      </HorizontalScrollRow>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Popular Ranking */}
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6">人気ランキング</h2>
              <div className="flex flex-col gap-4">
                {popular.map((s, i) => (
                  <SeminarCard
                    key={s.id}
                    seminar={s}
                    showRank={i + 1}
                    fullWidth
                    onSelect={setSelectedSeminar}
                    inCart={cartIds.has(s.id)}
                  />
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Detail Drawer */}
      {selectedSeminar && (
        <DetailDrawer
          seminar={selectedSeminar}
          onClose={() => setSelectedSeminar(null)}
          onAddToCart={handleAddToCart}
          onRegister={handleRegister}
          inCart={cartIds.has(selectedSeminar.id)}
        />
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <CartDrawer
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onRemove={handleRemoveFromCart}
          onCheckout={handleCheckout}
        />
      )}

      {/* Single Registration Success */}
      {registerSeminar && (
        <RegisterDialog
          seminar={registerSeminar}
          onClose={() => setRegisterSeminar(null)}
        />
      )}

      {/* Checkout (bulk) Success */}
      {checkoutCount !== null && (
        <CheckoutDialog
          count={checkoutCount}
          onClose={() => setCheckoutCount(null)}
        />
      )}
    </div>
  )
}
