'use client'

export const dynamic = 'force-dynamic'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    ArrowLeft,
    MessageCircle,
    LayoutList,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    X,
    Clock,
    User,
    Tag,
    Calendar,
    Phone,
    Video,
    TrendingUp,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { getBookingsByAdvisor, CURRENT_USER, type BookingRecord } from '@/lib/coaching-booking-data'
import { cn } from '@/lib/utils'

type ViewMode = 'table' | 'calendar'

function formatScheduledAt(iso: string | null): { date: string; time: string } {
    if (!iso) return { date: '—', time: '—' }
    const d = new Date(iso)
    return {
        date: d.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-'),
        time: d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false }),
    }
}

const STATUS_CONFIG: Record<BookingRecord['status'], {
    label: string
    badge: string
    chip: string
    chipHover: string
    dot: string
    glow: string
    stripeBg: string
}> = {
    '予約済み': {
        label: '予約済み',
        badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        chip: 'bg-emerald-500 text-white shadow-emerald-200',
        chipHover: 'hover:bg-emerald-600',
        dot: 'bg-emerald-500',
        glow: 'shadow-emerald-100',
        stripeBg: 'bg-emerald-500',
    },
    '日程未確定': {
        label: '日程未確定',
        badge: 'bg-amber-100 text-amber-800 border border-amber-200',
        chip: 'bg-amber-400 text-white shadow-amber-200',
        chipHover: 'hover:bg-amber-500',
        dot: 'bg-amber-400',
        glow: 'shadow-amber-100',
        stripeBg: 'bg-amber-400',
    },
    '完了': {
        label: '完了',
        badge: 'bg-blue-100 text-blue-700 border border-blue-200',
        chip: 'bg-blue-500 text-white shadow-blue-200',
        chipHover: 'hover:bg-blue-600',
        dot: 'bg-blue-500',
        glow: 'shadow-blue-100',
        stripeBg: 'bg-blue-500',
    },
    'キャンセル': {
        label: 'キャンセル',
        badge: 'bg-red-100 text-red-700 border border-red-200',
        chip: 'bg-red-400 text-white shadow-red-200',
        chipHover: 'hover:bg-red-500',
        dot: 'bg-red-400',
        glow: 'shadow-red-100',
        stripeBg: 'bg-red-400',
    },
}

const ALL_STATUSES = Object.keys(STATUS_CONFIG) as BookingRecord['status'][]

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfMonth(year: number, month: number) {
    return new Date(year, month, 1).getDay()
}
function getBookingsForDay(bookings: BookingRecord[], year: number, month: number, day: number) {
    return bookings.filter(b => {
        if (!b.scheduled_at) return false
        const d = new Date(b.scheduled_at)
        return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day
    })
}

// ─── Detail Popup ─────────────────────────────────────────────────────────────
function DetailPopup({ booking, onClose, onChat }: { booking: BookingRecord; onClose: () => void; onChat: (id: number) => void }) {
    const { date, time } = formatScheduledAt(booking.scheduled_at)
    const cfg = STATUS_CONFIG[booking.status]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <div
                className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
                style={{ animation: 'fadeZoomIn 0.18s ease-out' }}
                onClick={e => e.stopPropagation()}
            >
                {/* Colored top accent + header */}
                <div className={cn('px-6 pt-6 pb-5', cfg.stripeBg.replace('bg-', 'bg-').replace('-500', '-50').replace('-400', '-50'))}>
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg', cfg.stripeBg)}>
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900">予約詳細</h2>
                                <p className="text-xs text-slate-500">第{booking.session_number}回 セッション</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-white/70 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="px-6 pb-6 pt-4 space-y-0">
                    {/* Info rows */}
                    {[
                        { icon: <User className="h-4 w-4 text-slate-500" />, label: 'IVP会員', value: booking.client_name },
                        { icon: <Tag className="h-4 w-4 text-slate-500" />, label: 'カテゴリ', value: booking.category },
                        {
                            icon: <Calendar className="h-4 w-4 text-slate-500" />, label: '日時',
                            value: booking.scheduled_at ? `${date}  ${time}` : '日程未確定'
                        },
                        { icon: <Clock className="h-4 w-4 text-slate-500" />, label: '所要時間', value: booking.duration != null ? `${booking.duration}分` : '—' },
                        {
                            icon: booking.method?.toLowerCase().includes('zoom')
                                ? <Video className="h-4 w-4 text-slate-500" />
                                : <Phone className="h-4 w-4 text-slate-500" />,
                            label: '方法', value: booking.method ?? '—'
                        },
                    ].map(({ icon, label, value }, i, arr) => (
                        <div key={label} className={cn('flex items-center gap-3 py-3', i < arr.length - 1 && 'border-b border-slate-100')}>
                            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                                {icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] text-slate-400 font-medium">{label}</p>
                                <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
                            </div>
                        </div>
                    ))}

                    {/* Status */}
                    <div className="flex items-center gap-3 py-3 border-b border-slate-100">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                            <span className={cn('w-2.5 h-2.5 rounded-full', cfg.dot)} />
                        </div>
                        <div>
                            <p className="text-[11px] text-slate-400 font-medium">ステータス</p>
                            <Badge className={cn('text-xs mt-0.5 px-2 py-0.5', cfg.badge)}>{booking.status}</Badge>
                        </div>
                    </div>

                    <div className="pt-4">
                        <Button
                            className={cn('w-full h-11 font-bold rounded-xl gap-2 text-white shadow-md transition-all', cfg.stripeBg, cfg.chipHover)}
                            onClick={() => { onClose(); onChat(booking.id) }}
                        >
                            <MessageCircle className="h-4 w-4" />
                            チャットを開く
                        </Button>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fadeZoomIn {
                    from { opacity: 0; transform: scale(0.94) translateY(8px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
            `}</style>
        </div>
    )
}

// ─── Calendar View ────────────────────────────────────────────────────────────
function CalendarView({ bookings, onSelectBooking }: { bookings: BookingRecord[]; onSelectBooking: (b: BookingRecord) => void }) {
    const today = new Date()
    const [year, setYear] = useState(today.getFullYear())
    const [month, setMonth] = useState(today.getMonth())

    const daysInMonth = getDaysInMonth(year, month)
    const firstDay = getFirstDayOfMonth(year, month)

    const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11) } else setMonth(m => m - 1) }
    const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0) } else setMonth(m => m + 1) }
    const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()) }

    const dayNames = ['日', '月', '火', '水', '木', '金', '土']
    const monthLabel = new Date(year, month, 1).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' })

    // Count bookings in this month by status
    const monthBookings = bookings.filter(b => {
        if (!b.scheduled_at) return false
        const d = new Date(b.scheduled_at)
        return d.getFullYear() === year && d.getMonth() === month
    })
    const countByStatus = Object.fromEntries(ALL_STATUSES.map(s => [s, monthBookings.filter(b => b.status === s).length]))

    // Build grid
    const cells: (number | null)[] = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    while (cells.length % 7 !== 0) cells.push(null)

    const isToday = (day: number) =>
        day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
    const isPast = (day: number) =>
        new Date(year, month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate())

    return (
        <div className="space-y-4">
            {/* Stats bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ALL_STATUSES.map(status => {
                    const cfg = STATUS_CONFIG[status]
                    const count = countByStatus[status] ?? 0
                    return (
                        <div
                            key={status}
                            className={cn(
                                'flex items-center gap-3 bg-white rounded-xl px-4 py-3 border border-slate-200 shadow-sm',
                            )}
                        >
                            <span className={cn('w-3 h-3 rounded-full flex-shrink-0', cfg.dot)} />
                            <div className="min-w-0">
                                <p className="text-[11px] text-slate-500 truncate">{status}</p>
                                <p className="text-xl font-bold text-slate-900 leading-tight">{count}</p>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-2.5 items-center px-0.5">
                {ALL_STATUSES.map(s => {
                    const cfg = STATUS_CONFIG[s]
                    return (
                        <div key={s} className="flex items-center gap-1.5 bg-white rounded-full border border-slate-200 px-3 py-1 shadow-sm text-xs text-slate-600 font-medium">
                            <span className={cn('w-2 h-2 rounded-full', cfg.dot)} />
                            {s}
                        </div>
                    )
                })}
            </div>

            {/* Calendar card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
                {/* Month nav */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <button
                        onClick={prevMonth}
                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="flex items-center gap-3">
                        <h3 className="text-base font-bold text-slate-900 tracking-tight">{monthLabel}</h3>
                        <button
                            onClick={goToday}
                            className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-2.5 py-1 transition-colors"
                        >
                            今日
                        </button>
                    </div>
                    <button
                        onClick={nextMonth}
                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>

                {/* Day headers */}
                <div className="grid grid-cols-7 bg-slate-50/60 border-b border-slate-100">
                    {dayNames.map((d, i) => (
                        <div
                            key={d}
                            className={cn(
                                'py-2.5 text-center text-[11px] font-bold uppercase tracking-wider',
                                i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-slate-400'
                            )}
                        >
                            {d}
                        </div>
                    ))}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7">
                    {cells.map((day, idx) => {
                        const dayBookings = day ? getBookingsForDay(bookings, year, month, day) : []
                        const col = idx % 7
                        const row = Math.floor(idx / 7)
                        const totalRows = cells.length / 7
                        const isLastRow = row === totalRows - 1
                        const isWeekend = col === 0 || col === 6
                        const todayCell = day ? isToday(day) : false
                        const pastCell = day ? isPast(day) : false

                        return (
                            <div
                                key={idx}
                                className={cn(
                                    'min-h-[100px] p-1.5',
                                    !isLastRow && 'border-b border-slate-100',
                                    col < 6 && 'border-r border-slate-100',
                                    !day && 'bg-slate-50/30',
                                    isWeekend && day && !todayCell && 'bg-slate-50/50',
                                    todayCell && 'bg-emerald-50/40',
                                    pastCell && !todayCell && 'opacity-75',
                                )}
                            >
                                {day && (
                                    <>
                                        {/* Day number */}
                                        <div className="flex items-center justify-between mb-1">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center justify-center w-6 h-6 text-[11px] font-bold rounded-full',
                                                    todayCell
                                                        ? 'bg-emerald-600 text-white shadow-sm'
                                                        : col === 0
                                                            ? 'text-red-400'
                                                            : col === 6
                                                                ? 'text-blue-400'
                                                                : 'text-slate-500'
                                                )}
                                            >
                                                {day}
                                            </span>
                                            {dayBookings.length > 0 && (
                                                <span className="text-[9px] font-bold text-slate-400 leading-none">
                                                    {dayBookings.length}件
                                                </span>
                                            )}
                                        </div>

                                        {/* Booking chips */}
                                        <div className="space-y-0.5">
                                            {dayBookings.slice(0, 3).map(b => {
                                                const cfg = STATUS_CONFIG[b.status]
                                                const { time } = formatScheduledAt(b.scheduled_at)
                                                return (
                                                    <button
                                                        key={b.id}
                                                        onClick={() => onSelectBooking(b)}
                                                        className={cn(
                                                            'group w-full text-left rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-snug truncate transition-all shadow-sm',
                                                            cfg.chip,
                                                            cfg.chipHover,
                                                            'active:scale-95'
                                                        )}
                                                        title={`${b.client_name} - ${b.category}`}
                                                    >
                                                        <span className="opacity-80 mr-0.5">
                                                            {time !== '—' ? `${time}` : ''}
                                                        </span>
                                                        {' '}{b.client_name}
                                                    </button>
                                                )
                                            })}
                                            {dayBookings.length > 3 && (
                                                <div className="flex items-center gap-1 px-1 py-0.5">
                                                    <div className="flex gap-0.5">
                                                        {dayBookings.slice(3).map(b => (
                                                            <span
                                                                key={b.id}
                                                                className={cn('w-1.5 h-1.5 rounded-full', STATUS_CONFIG[b.status].dot)}
                                                            />
                                                        ))}
                                                    </div>
                                                    <button
                                                        onClick={() => onSelectBooking(dayBookings[3])}
                                                        className="text-[10px] text-slate-400 hover:text-slate-600 font-medium transition-colors"
                                                    >
                                                        +{dayBookings.length - 3}件
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdvisorySessionsPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const advisorId = CURRENT_USER.advisorId || 'tanaka'
    const [viewMode, setViewMode] = useState<ViewMode>('table')

    useEffect(() => {
        if (!CURRENT_USER.isAdvisory) router.replace('/mypage/ivp')
    }, [router])

    const [bookings] = useState<BookingRecord[]>(() => getBookingsByAdvisor(advisorId))
    const [openChatBookingId, setOpenChatBookingId] = useState<number | null>(null)
    const [detailBooking, setDetailBooking] = useState<BookingRecord | null>(null)
    const openSession = openChatBookingId != null ? bookings.find(b => b.id === openChatBookingId) : null

    const handleOpenChat = (bookingId: number) => {
        setOpenChatBookingId(bookingId)
    }

    useEffect(() => {
        const raw = searchParams.get('booking')
        if (!raw) return
        const n = Number(raw)
        if (!Number.isFinite(n)) return
        const b = bookings.find((x) => x.id === n)
        if (b) setDetailBooking(b)
    }, [searchParams, bookings])

    if (!CURRENT_USER.isAdvisory) return null

    return (
        <div className="min-h-screen bg-slate-50/60 p-4 md:p-8">
            {/* Page Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                    <Link
                        href="/mypage/advisory"
                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-emerald-600" />
                            担当セッション管理
                        </h1>
                        <p className="text-xs text-slate-400 mt-0.5">自分が担当するセッション一覧</p>
                    </div>
                </div>

                {/* View Toggle */}
                <div className="flex items-center gap-1 bg-white border border-slate-200 shadow-sm p-1 rounded-xl self-start sm:self-auto">
                    {[
                        { mode: 'table' as const, icon: <LayoutList className="h-3.5 w-3.5" />, label: 'リスト' },
                        { mode: 'calendar' as const, icon: <CalendarDays className="h-3.5 w-3.5" />, label: 'カレンダー' },
                    ].map(({ mode, icon, label }) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={cn(
                                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                                viewMode === mode
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                            )}
                        >
                            {icon}
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider">【自分が担当するセッション一覧】</h2>
                    <span className="text-xs text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-sm">
                        {bookings.length}件
                    </span>
                </div>

                {bookings.length === 0 ? (
                    <Card className="border-slate-200">
                        <CardContent className="p-8 text-center text-slate-500">
                            担当セッションはありません
                        </CardContent>
                    </Card>
                ) : viewMode === 'table' ? (
                    /* ── Table View ── */
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/80 border-b border-slate-100">
                                    {['IVP会員名', 'カテゴリ', '回数', '日時', 'ステータス', '詳細'].map((h, i) => (
                                        <TableHead
                                            key={h}
                                            className={cn(
                                                'font-bold text-[10px] uppercase tracking-widest text-slate-400 py-3',
                                                i === 5 && 'text-right pr-6'
                                            )}
                                        >
                                            {h}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bookings.map((b) => {
                                    const { date: d, time: t } = formatScheduledAt(b.scheduled_at)
                                    const cfg = STATUS_CONFIG[b.status]
                                    return (
                                        <TableRow
                                            key={b.id}
                                            className="group hover:bg-slate-50/60 cursor-pointer border-b border-slate-100/80 transition-colors"
                                            onClick={() => setDetailBooking(b)}
                                        >
                                            <TableCell className="py-3 align-top">
                                                <p className="font-semibold text-slate-900 leading-tight">{b.client_name}</p>
                                            </TableCell>
                                            <TableCell className="text-sm text-slate-600 align-top">{b.category}</TableCell>
                                            <TableCell className="text-sm text-slate-600 align-top whitespace-nowrap">第{b.session_number}回</TableCell>
                                            <TableCell className="text-sm text-slate-600 align-top">
                                                <p className="font-medium text-slate-700 leading-tight">{d}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">{t} ・ {b.duration != null ? `${b.duration}分` : '時間未設定'}</p>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={cn('text-[11px] px-2 py-0.5', cfg.badge)}>{b.status}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right pr-6" onClick={e => e.stopPropagation()}>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 px-3 text-[11px] font-bold rounded-lg border-slate-200 text-slate-600 hover:bg-slate-50"
                                                    onClick={() => setDetailBooking(b)}
                                                >
                                                    詳細
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    /* ── Calendar View ── */
                    <CalendarView bookings={bookings} onSelectBooking={setDetailBooking} />
                )}
            </div>

            {/* Detail Popup */}
            {detailBooking && (
                <DetailPopup
                    booking={detailBooking}
                    onClose={() => setDetailBooking(null)}
                    onChat={handleOpenChat}
                />
            )}

            {/* Chat Drawer */}
            <Sheet open={openSession != null} onOpenChange={(open) => !open && setOpenChatBookingId(null)}>
                <SheetContent side="right" className="w-full sm:max-w-[480px] flex flex-col p-0 gap-0 rounded-l-xl">
                    {openSession && (
                        <>
                            <SheetHeader className="flex-shrink-0 border-b border-slate-200 bg-slate-50/80 px-4 py-4 space-y-0">
                                <div className="flex items-start gap-3 pr-8">
                                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-2xl">👤</div>
                                    <div className="flex-1 min-w-0">
                                        <SheetTitle className="text-base font-bold text-slate-900">{openSession.client_name}</SheetTitle>
                                        <p className="text-sm text-slate-600 mt-0.5">{openSession.category} ・ 第{openSession.session_number}回</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {openSession.scheduled_at
                                                ? `${formatScheduledAt(openSession.scheduled_at).date} ${formatScheduledAt(openSession.scheduled_at).time}`
                                                : '日程未確定'}
                                        </p>
                                    </div>
                                </div>
                            </SheetHeader>
                            <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center text-slate-500 text-sm">
                                <MessageCircle className="h-12 w-12 mb-3 text-slate-300" />
                                <p>チャット履歴はここに表示されます。</p>
                                <p className="text-xs mt-1">（IVP会員とのやりとりを閲覧・返信できます）</p>
                            </div>
                            <div className="flex-shrink-0 border-t border-slate-200 bg-white p-4">
                                <Textarea placeholder="メッセージを入力してください..." rows={2} className="resize-none mb-3 text-sm" />
                                <Button className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl">送信</Button>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    )
}
