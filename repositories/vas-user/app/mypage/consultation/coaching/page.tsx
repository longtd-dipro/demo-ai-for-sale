'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calendar, Phone, Video, Plus, MessageCircle, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import {
    getBookingsByClient,
    CURRENT_USER,
    updateBookingSchedule,
    type BookingRecord,
} from '@/lib/coaching-booking-data'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

const ALLOW_SEND_MESSAGE_FOR_PAST_SESSION = false

type SenderType = 'customer' | 'advisor'

type ChatMessage = {
    id: string
    session_id: number
    sender_type: SenderType
    text: string
    read_status: boolean
    created_at: string
}

const initialMessagesBySession: Record<number, ChatMessage[]> = {
    1: [
        { id: 'm1', session_id: 1, sender_type: 'advisor', text: 'こんにちは。セッションのご予約ありがとうございます。当日はZoomでおつなぎします。', read_status: true, created_at: '2026-02-01T10:00:00' },
        { id: 'm2', session_id: 1, sender_type: 'customer', text: 'よろしくお願いします。事前に確認したい資料はありますか？', read_status: true, created_at: '2026-02-01T10:05:00' },
        { id: 'm3', session_id: 1, sender_type: 'advisor', text: '特に必要はありません。お気軽にご相談ください。', read_status: true, created_at: '2026-02-01T10:08:00' },
    ],
    2: [
        { id: 'm4', session_id: 2, sender_type: 'advisor', text: '本日はありがとうございました。またご不明点があればお知らせください。', read_status: true, created_at: '2026-01-25T17:30:00' },
    ],
    3: [], 4: [], 5: [
        { id: 'm5a', session_id: 5, sender_type: 'advisor', text: '3月12日の電話相談のご予約を承りました。当日15:00におかけします。', read_status: true, created_at: '2026-03-01T12:00:00' },
    ], 6: [], 7: [],
}

function formatScheduledAt(iso: string | null): { date: string; time: string } {
    if (!iso) return { date: '—', time: '—' }
    const d = new Date(iso)
    return {
        date: d.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-'),
        time: d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false }),
    }
}

function formatMessageTime(iso: string) {
    const d = new Date(iso)
    return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export default function CoachingHistoryPage() {
    const { toast } = useToast()
    const [bookings, setBookings] = useState<BookingRecord[]>(() => getBookingsByClient(CURRENT_USER.id))
    const [detailBooking, setDetailBooking] = useState<BookingRecord | null>(null)
    const [scheduleDate, setScheduleDate] = useState('')
    const [scheduleTime, setScheduleTime] = useState('')
    const [scheduleMethod, setScheduleMethod] = useState('zoom')
    const [messagesBySession, setMessagesBySession] = useState<Record<number, ChatMessage[]>>(initialMessagesBySession)
    const [unreadBySession, setUnreadBySession] = useState<Record<number, number>>({})
    const [openChatBookingId, setOpenChatBookingId] = useState<number | null>(null)
    const [typingSessionId, setTypingSessionId] = useState<number | null>(null)
    const [inputText, setInputText] = useState('')
    const [sending, setSending] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const openChatBookingIdRef = useRef<number | null>(null)
    openChatBookingIdRef.current = openChatBookingId

    const upcomingSessions = bookings.filter(b => b.status === '予約済み' || b.status === '日程未確定')
    const pastSessions = bookings.filter(b => b.status === '完了' || b.status === 'キャンセル')

    // Satisfaction ratings: initialised from seeded data, editable in local state
    const [ratings, setRatings] = useState<Record<number, number | null>>(() => {
        const init: Record<number, number | null> = {}
        bookings.forEach(b => { init[b.id] = b.satisfaction_rating ?? null })
        return init
    })
    const [hoverRating, setHoverRating] = useState<{ bookingId: number; star: number } | null>(null)

    const openSession = openChatBookingId != null ? bookings.find(b => b.id === openChatBookingId) : null
    const openMessages = openChatBookingId != null ? (messagesBySession[openChatBookingId] ?? []) : []
    const isPastSession = openSession?.status === '完了' || openSession?.status === 'キャンセル'
    const canSend = !isPastSession || ALLOW_SEND_MESSAGE_FOR_PAST_SESSION
    const isAdvisorTyping = openChatBookingId != null && typingSessionId === openChatBookingId

    const refreshBookings = () => setBookings(getBookingsByClient(CURRENT_USER.id))

    const handleRating = (bookingId: number, star: number) => {
        setRatings(prev => ({ ...prev, [bookingId]: star }))
        toast({ title: '評価を登録しました', description: `満足度: ${star} / 5 ★` })
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [openMessages.length, isAdvisorTyping])

    const handleOpenChat = (bookingId: number) => {
        setOpenChatBookingId(bookingId)
        setInputText('')
        setUnreadBySession(prev => ({ ...prev, [bookingId]: 0 }))
    }

    const handleSendMessage = () => {
        const text = inputText.trim()
        if (!text || openChatBookingId == null || !canSend) return

        setSending(true)
        const newMsg: ChatMessage = {
            id: `m-${Date.now()}`,
            session_id: openChatBookingId,
            sender_type: 'customer',
            text,
            read_status: false,
            created_at: new Date().toISOString(),
        }
        setMessagesBySession(prev => ({
            ...prev,
            [openChatBookingId]: [...(prev[openChatBookingId] ?? []), newMsg],
        }))
        setInputText('')
        setSending(false)

        const currentOpenId = openChatBookingId
        setTypingSessionId(openChatBookingId)
        setTimeout(() => {
            setTypingSessionId(null)
            const reply: ChatMessage = {
                id: `m-${Date.now()}-r`,
                session_id: currentOpenId,
                sender_type: 'advisor',
                text: 'メッセージありがとうございます。確認いたしました。',
                read_status: true,
                created_at: new Date().toISOString(),
            }
            setMessagesBySession(prev => ({
                ...prev,
                [currentOpenId]: [...(prev[currentOpenId] ?? []), reply],
            }))
            if (openChatBookingIdRef.current !== currentOpenId) {
                setUnreadBySession(prev => ({ ...prev, [currentOpenId]: (prev[currentOpenId] ?? 0) + 1 }))
                toast({ title: '新しいメッセージがあります', description: 'チャットを開いてご確認ください。' })
            }
        }, 1500)
    }

    const unreadCount = (bookingId: number) => unreadBySession[bookingId] ?? 0
    const hasUnread = (bookingId: number) => unreadCount(bookingId) > 0

    const handleScheduleSubmit = () => {
        if (!detailBooking || !scheduleDate || !scheduleTime) return
        const scheduledAt = `${scheduleDate}T${scheduleTime}:00+09:00`
        updateBookingSchedule(detailBooking.id, scheduledAt, scheduleMethod === 'zoom' ? 'Zoom' : '電話')
        refreshBookings()
        setDetailBooking(null)
        setScheduleDate('')
        setScheduleTime('')
        setScheduleMethod('zoom')
        toast({ title: '日程を登録しました' })
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/ivp" className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        マイページに戻る
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">コーチング</h1>
                            <p className="text-sm text-slate-600 mt-1">専門アドバイザーとの1対1相談</p>
                        </div>
                        <Button
                            asChild
                            className="h-11 gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md rounded-xl px-6 font-bold"
                        >
                            <Link href="/mypage/consultation/coaching/advisor">
                                <Plus className="h-4 w-4" />
                                新規予約
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 space-y-6 max-w-5xl mx-auto">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-slate-900">{bookings.length}</p>
                            <p className="text-xs text-slate-600 mt-1">総セッション数</p>
                        </CardContent>
                    </Card>
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-emerald-600">{upcomingSessions.length}</p>
                            <p className="text-xs text-slate-600 mt-1">予約済み</p>
                        </CardContent>
                    </Card>
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-blue-600">{pastSessions.length}</p>
                            <p className="text-xs text-slate-600 mt-1">完了</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Upcoming Sessions */}
                {upcomingSessions.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-emerald-500" />
                            予約済みのセッション
                        </h2>
                        <Card className="border-slate-200 shadow-md overflow-hidden">
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50/50">
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">カテゴリ</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">アドバイザー</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">回数</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">時間</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">日時</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">方法</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                            <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {upcomingSessions.map((b) => {
                                            const { date: d, time: t } = formatScheduledAt(b.scheduled_at)
                                            return (
                                                <TableRow key={b.id} className="hover:bg-slate-50/30">
                                                    <TableCell className="font-medium text-slate-900">{b.category}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{b.advisor_name}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">第{b.session_number}回</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{b.duration != null ? `${b.duration}分` : '—'}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{d} {t}</TableCell>
                                                    <TableCell>
                                                        {b.method ? (
                                                            <div className="flex items-center gap-1.5">
                                                                {b.method === 'Zoom' ? <Video className="h-3.5 w-3.5 text-blue-500" /> : <Phone className="h-3.5 w-3.5 text-green-500" />}
                                                                <span className="text-sm text-slate-700">{b.method}</span>
                                                            </div>
                                                        ) : <span className="text-slate-400">—</span>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={cn(
                                                            b.status === '日程未確定' && 'bg-amber-100 text-amber-800',
                                                            b.status === '予約済み' && 'bg-emerald-100 text-emerald-800'
                                                        )}>
                                                            {b.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right pr-6">
                                                        <div className="flex justify-end gap-2 flex-wrap">
                                                            <Link href={`/mypage/messages?advisor_id=${encodeURIComponent(b.advisor_user_id)}`}>
                                                                <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold">
                                                                    <MessageCircle className="h-3.5 w-3.5 mr-1" /> メッセージ
                                                                </Button>
                                                            </Link>
                                                            <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold" onClick={() => setDetailBooking(b)}>詳細</Button>
                                                            <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold border-red-200 text-red-600 hover:bg-red-50">キャンセル</Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Past Sessions */}
                {pastSessions.length > 0 && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-slate-400" />
                            過去のセッション
                        </h2>
                        <Card className="border-slate-200 shadow-md overflow-hidden">
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50/50">
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">カテゴリ</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">アドバイザー</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">回数</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">時間</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">日時</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">満足度</TableHead>
                                            <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                            <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {pastSessions.map((b) => {
                                            const { date: d, time: t } = formatScheduledAt(b.scheduled_at)
                                            return (
                                                <TableRow key={b.id} className="hover:bg-slate-50/30">
                                                    <TableCell className="font-medium text-slate-900">{b.category}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{b.advisor_name}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">第{b.session_number}回</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{b.duration != null ? `${b.duration}分` : '—'}</TableCell>
                                                    <TableCell className="text-sm text-slate-700">{d} {t}</TableCell>
                                                    <TableCell>
                                                        {b.status === '完了' ? (
                                                            <div className="flex items-center gap-1">
                                                                {[1, 2, 3, 4, 5].map((star) => {
                                                                    const active = hoverRating?.bookingId === b.id
                                                                        ? star <= hoverRating.star
                                                                        : star <= (ratings[b.id] ?? 0)
                                                                    return (
                                                                        <button
                                                                            key={star}
                                                                            type="button"
                                                                            onClick={() => handleRating(b.id, star)}
                                                                            onMouseEnter={() => setHoverRating({ bookingId: b.id, star })}
                                                                            onMouseLeave={() => setHoverRating(null)}
                                                                            className="focus:outline-none"
                                                                            title={`${star}星`}
                                                                        >
                                                                            <Star
                                                                                className={cn(
                                                                                    'h-4 w-4 transition-colors',
                                                                                    active
                                                                                        ? 'fill-amber-400 text-amber-400'
                                                                                        : 'fill-slate-200 text-slate-300 hover:text-amber-300'
                                                                                )}
                                                                            />
                                                                        </button>
                                                                    )
                                                                })}
                                                                {ratings[b.id] != null && (
                                                                    <span className="ml-1 text-[11px] font-semibold text-amber-600">{ratings[b.id]}/5</span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400 text-sm">—</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell><Badge className="bg-blue-100 text-blue-700 font-bold text-[10px]">{b.status}</Badge></TableCell>
                                                    <TableCell className="text-right pr-6">
                                                        <div className="flex justify-end gap-2">
                                                            <Link href={`/mypage/messages?advisor_id=${encodeURIComponent(b.advisor_user_id)}`}>
                                                            <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold"><MessageCircle className="h-3.5 w-3.5 mr-1" /> メッセージ</Button>
                                                            </Link>
                                                            <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold" onClick={() => setDetailBooking(b)}>詳細</Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>

            {/* Detail Modal (詳細) with 日程を登録する for 日程未確定 */}
            <Dialog open={detailBooking != null} onOpenChange={(open) => !open && setDetailBooking(null)}>
                <DialogContent className="sm:max-w-md">
                    {detailBooking && (
                        <>
                            <DialogHeader>
                                <DialogTitle>予約詳細</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-3 text-sm">
                                <p><span className="text-slate-500">カテゴリ</span> {detailBooking.category}</p>
                                <p><span className="text-slate-500">アドバイザー</span> {detailBooking.advisor_name}</p>
                                <p><span className="text-slate-500">回数</span> 第{detailBooking.session_number}回</p>
                                <p><span className="text-slate-500">時間</span> {detailBooking.duration != null ? `${detailBooking.duration}分` : '—'}</p>
                                <p><span className="text-slate-500">日時</span> {detailBooking.scheduled_at ? formatScheduledAt(detailBooking.scheduled_at).date + ' ' + formatScheduledAt(detailBooking.scheduled_at).time : '—'}</p>
                                <p><span className="text-slate-500">方法</span> {detailBooking.method ?? '—'}</p>
                                <p><span className="text-slate-500">ステータス</span> {detailBooking.status}</p>
                            </div>
                            {detailBooking.status === '日程未確定' && (
                                <div className="border-t pt-4 space-y-3">
                                    <p className="font-bold text-slate-900">日程を登録する</p>
                                    <div className="grid gap-2">
                                        <Label>日付</Label>
                                        <Input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
                                        <Label>時間</Label>
                                        <Input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
                                        <Label>方法</Label>
                                        <RadioGroup value={scheduleMethod} onValueChange={setScheduleMethod} className="flex gap-4">
                                            <div className="flex items-center gap-2"><RadioGroupItem value="zoom" id="dm-zoom" /><Label htmlFor="dm-zoom">Zoom</Label></div>
                                            <div className="flex items-center gap-2"><RadioGroupItem value="phone" id="dm-phone" /><Label htmlFor="dm-phone">電話</Label></div>
                                        </RadioGroup>
                                    </div>
                                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleScheduleSubmit} disabled={!scheduleDate || !scheduleTime}>
                                        日程を登録する
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Chat Drawer */}
            <Sheet open={openSession != null} onOpenChange={(open) => !open && setOpenChatBookingId(null)}>
                <SheetContent
                    side="right"
                    className="w-full sm:max-w-[480px] flex flex-col p-0 gap-0 rounded-l-xl border-slate-200 shadow-xl"
                >
                    {openSession && (
                        <>
                            {/* Header */}
                            <SheetHeader className="flex-shrink-0 border-b border-slate-200 bg-slate-50/80 px-4 py-4 space-y-0">
                                <div className="flex items-start gap-3 pr-8">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-2xl flex-shrink-0">
                                        {openSession.advisor_avatar}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <SheetTitle className="text-base font-bold text-slate-900">
                                            {openSession.advisor_name}
                                        </SheetTitle>
                                        <p className="text-sm text-slate-600 mt-0.5">{openSession.category} ・ 第{openSession.session_number}回</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {openSession.scheduled_at ? `${formatScheduledAt(openSession.scheduled_at).date} ${formatScheduledAt(openSession.scheduled_at).time}` : '日程未確定'} ・ {openSession.duration != null ? `${openSession.duration}分` : '—'}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-2">
                                            <span className={cn(
                                                "w-2 h-2 rounded-full",
                                                !isPastSession ? "bg-emerald-500" : "bg-slate-400"
                                            )} />
                                            <span className="text-xs font-medium text-slate-600">
                                                {!isPastSession ? 'オンライン' : 'オフライン'}
                                            </span>
                                        </div>
                                        {isAdvisorTyping && (
                                            <p className="text-xs text-emerald-600 mt-1 font-medium">入力中...</p>
                                        )}
                                    </div>
                                </div>
                                {isPastSession && (
                                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3">
                                        このセッションは終了しました
                                    </p>
                                )}
                            </SheetHeader>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3 bg-slate-50/30">
                                {openMessages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                                        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                                            <MessageCircle className="h-8 w-8 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-medium text-slate-700 mb-1">まだメッセージはありません。</p>
                                        <p className="text-xs text-slate-500 leading-relaxed">
                                            セッション前に質問があればお気軽にご連絡ください。
                                        </p>
                                    </div>
                                ) : (
                                    openMessages.map((msg) => (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                "flex",
                                                msg.sender_type === 'customer' ? 'justify-end' : 'justify-start'
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    "max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm",
                                                    msg.sender_type === 'advisor'
                                                        ? "bg-white border border-slate-200 rounded-bl-md text-slate-800"
                                                        : "bg-emerald-500 text-white rounded-br-md"
                                                )}
                                            >
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                                <div className={cn(
                                                    "flex items-center gap-2 mt-1.5 text-xs",
                                                    msg.sender_type === 'advisor' ? "text-slate-400" : "text-emerald-100"
                                                )}>
                                                    <span>{formatMessageTime(msg.created_at)}</span>
                                                    {msg.sender_type === 'customer' && (
                                                        <span>{msg.read_status ? '既読' : ''}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input area */}
                            <div className="flex-shrink-0 border-t border-slate-200 bg-white p-4">
                                {canSend ? (
                                    <>
                                        <Textarea
                                            placeholder="メッセージを入力してください..."
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault()
                                                    handleSendMessage()
                                                }
                                            }}
                                            rows={2}
                                            className="resize-none border-slate-200 rounded-xl mb-3 text-sm"
                                            disabled={sending}
                                        />
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={!inputText.trim() || sending}
                                            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
                                        >
                                            {sending ? '送信中...' : '送信'}
                                        </Button>
                                    </>
                                ) : (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                                        <p className="text-sm text-slate-500">このチャットは現在送信できません</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    )
}
