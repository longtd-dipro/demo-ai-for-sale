'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Search, Calendar, MapPin, Monitor, Eye, X, QrCode, Wallet, CreditCard, RefreshCw, ExternalLink
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
    currentRegistrations,
    pastRegistrations,
    getRefundStatusColor,
    type RegisteredEvent,
} from '@/lib/registered-events-data'
import { cn } from '@/lib/utils'

type ShowOnlyMode = 'current' | 'past' | 'cancelled' | 'both'

function getStatusPill(status: RegisteredEvent['status']) {
    const config: Record<RegisteredEvent['status'], { bg: string; icon: string; label: string }> = {
        '支払済み': { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: '🟢', label: '支払済み' },
        '未払い': { bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: '🟡', label: '未払い' },
        'キャンセル待ち': { bg: 'bg-orange-50 text-orange-700 border-orange-200', icon: '🟠', label: 'キャンセル待ち' },
        'キャンセル済み': { bg: 'bg-slate-100 text-slate-600 border-slate-200', icon: '⚪', label: 'キャンセル済み' },
        '未受付': { bg: 'bg-slate-100 text-slate-600 border-slate-200', icon: '⚪', label: '未接収' },
        '受付済み': { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: '🔵', label: '接収済み' },
    }
    const c = config[status] || config['支払済み']
    return <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', c.bg)}>{c.icon} {c.label}</span>
}

export default function RegisteredEventsTab({ showOnly = 'both' }: { showOnly?: ShowOnlyMode }) {
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('all')
    const [detailEvent, setDetailEvent] = useState<RegisteredEvent | null>(null)
    const [detailOpen, setDetailOpen] = useState(false)
    const [qrEvent, setQrEvent] = useState<RegisteredEvent | null>(null)
    const [qrOpen, setQrOpen] = useState(false)
    const [walletEvent, setWalletEvent] = useState<RegisteredEvent | null>(null)
    const [walletOpen, setWalletOpen] = useState(false)
    const [paymentEvent, setPaymentEvent] = useState<RegisteredEvent | null>(null)
    const [paymentOpen, setPaymentOpen] = useState(false)

    const filterEvents = (events: RegisteredEvent[]) => {
        return events.filter(event => {
            if (searchQuery && !event.eventName.toLowerCase().includes(searchQuery.toLowerCase())) return false
            if (statusFilter !== 'all' && event.status !== statusFilter) return false
            if (paymentMethodFilter !== 'all' && event.paymentMethod !== paymentMethodFilter) return false
            return true
        })
    }

    // Current: 未払い, 支払済み, キャンセル待ち (exclude 受付済み, 未受付)
    const currentList = showOnly === 'past' || showOnly === 'cancelled' ? [] : currentRegistrations.filter(e => e.status !== '受付済み' && e.status !== '未受付')
    // Past: 支払済み, キャンセル済み, 受付済み, 未受付 (exclude キャンセル待ち)
    const pastList = showOnly === 'current' || showOnly === 'cancelled' ? [] : pastRegistrations.filter(e => e.status !== 'キャンセル待ち')
    // Cancelled: キャンセル済み only from both
    const cancelledList = showOnly !== 'cancelled' ? [] : [...currentRegistrations, ...pastRegistrations].filter(e => e.status === 'キャンセル済み')

    const filteredCurrent = filterEvents(currentList)
    const filteredPast = filterEvents(pastList)
    const filteredCancelled = filterEvents(cancelledList)

    const currentCount = currentList.length
    const unpaidCount = currentList.filter(e => e.status === '未払い').length
    const waitlistCount = currentList.filter(e => e.status === 'キャンセル待ち').length

    const displayEvents = showOnly === 'current' ? filteredCurrent : showOnly === 'past' ? filteredPast : showOnly === 'cancelled' ? filteredCancelled : []
    const isPast = showOnly === 'past'
    const isCancelled = showOnly === 'cancelled'

    const activeFilters = [
        statusFilter !== 'all' && { key: 'status', label: statusFilter },
        paymentMethodFilter !== 'all' && { key: 'method', label: paymentMethodFilter },
    ].filter(Boolean) as { key: string; label: string }[]

    return (
        <div className="space-y-6">
            {/* Summary stat bar (current tab only) */}
            {showOnly === 'current' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-xl bg-white border border-slate-200/80 p-4 shadow-sm">
                        <p className="text-xs font-medium text-slate-500 mb-1">現在のイベント数</p>
                        <p className="text-2xl font-bold text-slate-900">{currentCount}</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200/80 p-4 shadow-sm">
                        <p className="text-xs font-medium text-slate-500 mb-1">未払い件数</p>
                        <p className="text-2xl font-bold text-amber-600">{unpaidCount}</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200/80 p-4 shadow-sm">
                        <p className="text-xs font-medium text-slate-500 mb-1">キャンセル待ち件数</p>
                        <p className="text-2xl font-bold text-orange-600">{waitlistCount}</p>
                    </div>
                </div>
            )}

            {/* Search + filters */}
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="イベント名で検索"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-11 rounded-xl border-slate-200 bg-white"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700"
                        >
                            <option value="all">ステータス</option>
                            <option value="未払い">未払い</option>
                            <option value="支払済み">支払済み</option>
                            <option value="キャンセル待ち">キャンセル待ち</option>
                            <option value="キャンセル済み">キャンセル済み</option>
                            <option value="受付済み">受付済み</option>
                            <option value="未受付">未受付</option>
                        </select>
                        <select
                            value={paymentMethodFilter}
                            onChange={(e) => setPaymentMethodFilter(e.target.value)}
                            className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700"
                        >
                            <option value="all">決済方法</option>
                            <option value="クレジットカード">クレジットカード</option>
                            <option value="銀行振込">銀行振込</option>
                        </select>
                    </div>
                </div>
                {activeFilters.length > 0 && (
                    <div className="flex flex-wrap gap-2 items-center">
                        {activeFilters.map((f) => (
                            <span
                                key={f.key}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-sm"
                            >
                                {f.label}
                                <button
                                    type="button"
                                    onClick={() => f.key === 'status' ? setStatusFilter('all') : setPaymentMethodFilter('all')}
                                    className="hover:bg-slate-200 rounded p-0.5"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Card list */}
            {displayEvents.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="space-y-6 sm:space-y-8">
                    {displayEvents.map((event) => (
                        <EventCard
                            key={event.id}
                            event={event}
                            isPast={isPast}
                            isCancelled={isCancelled}
                            onDetail={() => { setDetailEvent(event); setDetailOpen(true) }}
                            onShowQr={() => { setQrEvent(event); setQrOpen(true) }}
                            onAddToWallet={() => { setWalletEvent(event); setWalletOpen(true) }}
                            onPayment={() => { setPaymentEvent(event); setPaymentOpen(true) }}
                        />
                    ))}
                </div>
            )}

            <DetailDrawer event={detailEvent} open={detailOpen} onOpenChange={setDetailOpen} />
            <QrCodeDialog event={qrEvent} open={qrOpen} onOpenChange={setQrOpen} />
            <WalletSimulationDialog event={walletEvent} open={walletOpen} onOpenChange={setWalletOpen} />
            <PaymentDialog event={paymentEvent} open={paymentOpen} onOpenChange={setPaymentOpen} />
        </div>
    )
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
            <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mb-5">
                <Calendar className="h-12 w-12 text-slate-400" />
            </div>
            <p className="text-xl font-semibold text-slate-900 mb-2">申込イベントはありません</p>
            <p className="text-sm text-slate-500 mb-8">イベントに申し込むとここに表示されます</p>
            <Button asChild className="rounded-xl bg-slate-900 hover:bg-slate-800 h-12 px-8">
                <Link href="/mypage/events-list">イベント一覧を見る</Link>
            </Button>
        </div>
    )
}

function EventCard({
    event,
    isPast,
    isCancelled,
    onDetail,
    onShowQr,
    onAddToWallet,
    onPayment,
}: {
    event: RegisteredEvent
    isPast: boolean
    isCancelled: boolean
    onDetail: () => void
    onShowQr: () => void
    onAddToWallet: () => void
    onPayment: () => void
}) {
    const isOnline = event.location?.includes('オンライン')
    const isUnpaid = event.status === '未払い'

    const [isExpired, setIsExpired] = React.useState(event.paymentExpired)
    const [isRegenerating, setIsRegenerating] = React.useState(false)

    React.useEffect(() => {
        setIsExpired(event.paymentExpired)
    }, [event.paymentExpired])

    const handleRegenerate = async () => {
        setIsRegenerating(true)
        try {
            const res = await fetch('/api/events/payment-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId: event.eventId })
            })
            const data = await res.json()
            if (data.success) {
                event.paymentUrl = data.data.paymentUrl
                event.paymentExpired = data.data.paymentExpired
                event.paymentDeadline = data.data.paymentDeadline
                setIsExpired(false)
                toast.success('決済リンクを再発行しました')
            } else {
                toast.error('再発行に失敗しました')
            }
        } catch (error) {
            toast.error('通信エラーが発生しました')
        } finally {
            setIsRegenerating(false)
        }
    }

    return (
        <div
            className={cn(
                "rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden",
                "transition-all duration-200 hover:shadow-md hover:border-slate-300/80 hover:bg-slate-50/30"
            )}
        >
            <div className="p-6 sm:p-8">
                {/* Desktop: 3-column | Tablet: image top | Mobile: stacked */}
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                    {/* LEFT: Image */}
                    <div className="flex-shrink-0 lg:w-[160px]">
                        <div className="relative aspect-[4/3] lg:aspect-square w-full max-w-[180px] lg:max-w-none rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden shadow-sm">
                            <div className="absolute inset-0 flex items-center justify-center">
                                {isOnline ? (
                                    <Monitor className="h-12 w-12 text-slate-400" />
                                ) : (
                                    <MapPin className="h-12 w-12 text-slate-400" />
                                )}
                            </div>
                            <span className={cn(
                                "absolute top-2 left-2 px-2 py-0.5 rounded-md text-xs font-medium",
                                isOnline ? "bg-emerald-500/90 text-white" : "bg-slate-600/90 text-white"
                            )}>
                                {isOnline ? 'オンライン' : '対面'}
                            </span>
                        </div>
                    </div>

                    {/* CENTER: Info */}
                    <div className="flex-1 min-w-0 space-y-4">
                        <div>
                            <Link
                                href={`/mypage/events/registered/${event.id}`}
                                className="text-lg sm:text-xl font-bold text-slate-900 hover:text-blue-600 transition-colors block"
                            >
                                {event.eventName}
                            </Link>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-slate-600">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    {event.eventDate}
                                    {event.eventEndDate !== event.eventDate && ` 〜 ${event.eventEndDate}`}
                                </span>
                                {!isOnline && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4 text-slate-400" />
                                        {event.location}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="h-px bg-slate-200" />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">利用者</p>
                                <p className="font-semibold text-slate-900">{event.userName}</p>
                                <span className={cn(
                                    "inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium",
                                    event.userType === '主登録' ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"
                                )}>
                                    {event.userType}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">決済区分</p>
                                <p className="text-slate-900">{event.paymentDivision}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">決済日</p>
                                <p className="text-slate-900">{event.paymentDate}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">決済方法</p>
                                <p className="text-slate-900">{event.paymentMethod}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">金額</p>
                                <p className="font-bold text-slate-900 text-base">¥{event.amount.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 mb-0.5">ステータス</p>
                                {getStatusPill(event.status)}
                            </div>
                            {event.status === 'キャンセル済み' && (
                                <>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-0.5">キャンセル実施日</p>
                                        <p className="text-slate-900">{event.cancelledDate || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-0.5">キャンセル料金</p>
                                        <p className="font-bold text-slate-900">¥{event.cancellationFee?.toLocaleString() || '0'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-0.5">返金ステータス</p>
                                        <span className={cn(
                                            "inline-block px-2 py-0.5 rounded-full text-xs border",
                                            getRefundStatusColor(event.refundStatus)
                                        )}>
                                            {event.refundStatus || '-'}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:w-48 flex-shrink-0">
                        {isUnpaid ? (
                            <>
                                {isExpired ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <Button
                                            disabled
                                            className="h-11 rounded-xl font-medium order-first bg-slate-100 text-slate-500 shadow-sm border-0 opacity-100 cursor-not-allowed"
                                        >
                                            期限切れ
                                        </Button>
                                        <Button
                                            onClick={handleRegenerate}
                                            disabled={isRegenerating}
                                            variant="outline"
                                            className="h-11 rounded-xl font-medium border-slate-300 text-slate-700 hover:bg-slate-50"
                                        >
                                            <RefreshCw className={cn("h-4 w-4 mr-2", isRegenerating && "animate-spin")} />
                                            再発行
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        className="h-11 rounded-xl font-medium order-first bg-amber-500 hover:bg-amber-600 text-white shadow-sm border-0"
                                        onClick={onPayment}
                                    >
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        決済
                                    </Button>
                                )}
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-11 rounded-xl font-medium border-slate-300 text-slate-700 hover:bg-slate-50"
                                >
                                    <Link href={`/mypage/events/registered/${event.id}`}>
                                        予約詳細
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <Button
                                asChild
                                className="h-11 rounded-xl font-medium order-first bg-slate-900 hover:bg-slate-800 text-white"
                            >
                                <Link href={`/mypage/events/registered/${event.id}`}>
                                    予約詳細
                                </Link>
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            className="h-11 rounded-xl font-medium border-slate-300 text-slate-700 hover:bg-slate-50"
                            onClick={onShowQr}
                        >
                            <QrCode className="h-4 w-4 mr-2" />
                            QRコード
                        </Button>

                        {event.status === '支払済み' && (
                            <Button
                                className="h-11 rounded-xl font-medium bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm border-0"
                                onClick={onAddToWallet}
                            >
                                <Wallet className="h-4 w-4 mr-2" />
                                ウォレットに追加
                            </Button>
                        )}

                        {event.hasReceipt && (
                            <Button
                                variant="ghost"
                                className="h-11 rounded-xl font-medium text-slate-700 hover:bg-slate-100"
                            >
                                領収書発行
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function DetailDrawer({
    event,
    open,
    onOpenChange,
}: {
    event: RegisteredEvent | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    if (!event) return null
    const isOnline = event.location?.includes('オンライン')

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col overflow-y-auto">
                <SheetHeader className="border-b pb-4">
                    <SheetTitle className="text-lg">申込詳細</SheetTitle>
                </SheetHeader>
                <div className="py-6 space-y-6">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                        <div className="flex items-center justify-center h-24 rounded-lg bg-gradient-to-br from-blue-100 to-slate-100 mb-3">
                            {isOnline ? <Monitor className="h-10 w-10 text-blue-600" /> : <MapPin className="h-10 w-10 text-slate-600" />}
                        </div>
                        <h3 className="font-bold text-slate-900">{event.eventName}</h3>
                        <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {event.eventDate} {event.eventEndDate !== event.eventDate && `〜 ${event.eventEndDate}`}
                        </p>
                        <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {event.location}
                        </p>
                    </div>

                    <div className="space-y-3">
                        <h4 className="font-semibold text-slate-900">利用者情報</h4>
                        <p className="text-sm text-slate-700">{event.userName}</p>
                        <p className="text-xs text-slate-500">{event.userEmail}</p>
                        <span className={cn(
                            "inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium",
                            event.userType === '主登録' ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"
                        )}>
                            {event.userType}
                        </span>
                    </div>

                    <div className="space-y-3">
                        <h4 className="font-semibold text-slate-900">決済情報</h4>
                        <p className="text-sm text-slate-700">決済日: {event.paymentDate}</p>
                        <p className="text-sm text-slate-700">{event.paymentDivision} ・ {event.paymentMethod}</p>
                        <p className="text-sm font-bold text-slate-900">¥{event.amount.toLocaleString()}</p>
                    </div>

                    <div>
                        <h4 className="font-semibold text-slate-900 mb-2">ステータス</h4>
                        {getStatusPill(event.status)}
                    </div>

                    {event.status === 'キャンセル済み' && (
                        <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                            <h4 className="font-semibold text-slate-900">キャンセル情報</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-slate-500">キャンセル実施日</p>
                                    <p className="text-sm text-slate-900">{event.cancelledDate || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">キャンセル料金</p>
                                    <p className="text-sm font-bold text-slate-900">¥{event.cancellationFee?.toLocaleString() || '0'}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">返金ステータス</p>
                                    <span className={cn(
                                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
                                        getRefundStatusColor(event.refundStatus)
                                    )}>
                                        {event.refundStatus || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {event.userType === '主登録' && (
                        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
                            <h4 className="font-semibold text-slate-900 mb-3">参加QRコード</h4>
                            <div className="w-40 h-40 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                                <QrCode className="h-20 w-20 text-slate-400" />
                            </div>
                            <p className="text-xs text-slate-500 mt-3">受付時にご提示ください</p>
                        </div>
                    )}

                    {event.isGroupRegistration && event.groupMembers && event.groupMembers.length > 1 && (
                        <div className="space-y-3">
                            <h4 className="font-semibold text-slate-900">参加者一覧</h4>
                            <ul className="space-y-2">
                                {event.groupMembers.map((m, i) => (
                                    <li key={i} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">{m.name}</p>
                                            <p className="text-xs text-slate-500">{m.email}</p>
                                        </div>
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-xs font-medium",
                                            m.registrationType === '主登録' ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"
                                        )}>
                                            {m.registrationType}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-xs text-slate-500">QRコードは主登録者のみ表示可能です</p>
                        </div>
                    )}
                </div>
                <div className="mt-auto pt-4 border-t">
                    <Button asChild className="w-full rounded-xl" variant="outline">
                        <Link href={`/mypage/events/registered/${event.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            詳細ページへ
                        </Link>
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    )
}

function QrCodeDialog({
    event,
    open,
    onOpenChange,
}: {
    event: RegisteredEvent | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    if (!event) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md text-center p-6">
                <DialogHeader className="mb-2">
                    <DialogTitle className="text-center text-xl">参加QRコード</DialogTitle>
                </DialogHeader>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 flex flex-col items-center justify-center my-4">
                    <div className="w-48 h-48 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center mb-4">
                        <QrCode className="h-28 w-28 text-slate-800" />
                    </div>
                    <p className="font-bold text-slate-900">{event.eventName}</p>
                    <p className="text-sm text-slate-500 mt-2">受付時にこのQRコードをご提示ください</p>
                </div>
                <Button onClick={() => onOpenChange(false)} className="w-full rounded-xl" variant="outline">
                    閉じる
                </Button>
            </DialogContent>
        </Dialog>
    )
}

function WalletSimulationDialog({
    event,
    open,
    onOpenChange,
}: {
    event: RegisteredEvent | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [isLoading, setIsLoading] = React.useState(true)

    // Simulate loading a real Apple Wallet pass
    React.useEffect(() => {
        if (open) {
            setIsLoading(true)
            const timer = setTimeout(() => {
                setIsLoading(false)
            }, 1200) // 1.2s loading simulation
            return () => clearTimeout(timer)
        }
    }, [open])

    if (!event) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-sm p-0 overflow-hidden bg-slate-900 border-slate-800 text-white h-[90vh] max-h-[750px] flex flex-col justify-between rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl">
                <DialogTitle className="sr-only">ウォレットに追加</DialogTitle>

                {/* Header Actions */}
                <div className="flex justify-between items-center p-4 z-10 shrink-0">
                    <DialogClose asChild>
                        <button className="text-white hover:text-slate-300 transition px-2 py-1 text-sm font-medium">キャンセル</button>
                    </DialogClose>
                    <button
                        className={cn("text-blue-500 font-semibold px-2 py-1 text-sm hover:text-blue-400 transition", isLoading && "opacity-50 cursor-not-allowed")}
                        disabled={isLoading}
                        onClick={() => {
                            toast.success('Apple Wallet に追加されました')
                            onOpenChange(false)
                        }}
                    >
                        追加
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                        <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin" />
                        <p className="text-slate-400 font-medium animate-pulse">パスを生成中...</p>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col items-center custom-scrollbar animate-in slide-in-from-bottom-8 fade-in duration-500">
                        {/* Apple Wallet Style Ticket */}
                        <div className="w-full max-w-[320px] bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl shadow-xl overflow-hidden relative">
                            {/* Pass Header */}
                            <div className="p-4 flex justify-between items-start">
                                <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                                    <MapPin className="text-white h-5 w-5" />
                                </div>
                                <div className="text-right">
                                    <p className="text-indigo-100 text-[10px] uppercase font-bold tracking-wider">EVENT TICKET</p>
                                </div>
                            </div>

                            {/* Event Title */}
                            <div className="px-5 pb-3">
                                <h2 className="text-white font-bold text-xl leading-tight line-clamp-2">{event.eventName}</h2>
                                <p className="text-blue-200 text-xs mt-1">{event.userType} - {event.userName}</p>
                            </div>

                            {/* Details Strip */}
                            <div className="px-5 py-4 bg-white/10 backdrop-blur-md border-y border-white/5 flex justify-between">
                                <div>
                                    <p className="text-indigo-200 text-[10px] uppercase font-semibold">DATE & TIME</p>
                                    <p className="text-white font-medium text-sm mt-0.5">{event.eventDate}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-indigo-200 text-[10px] uppercase font-semibold">ADMIT</p>
                                    <p className="text-white font-medium text-sm mt-0.5">1</p>
                                </div>
                            </div>

                            <div className="px-5 py-4 bg-black/20 text-center">
                                <p className="text-slate-300 text-[10px] mb-2 uppercase font-semibold">LOCATION</p>
                                <p className="text-white text-sm font-medium leading-relaxed">{event.location}</p>
                            </div>

                            {/* Separator with cutout */}
                            <div className="relative h-6 bg-white flex items-center">
                                <div className="absolute -left-3 w-6 h-6 rounded-full bg-slate-900 border-r border-slate-800" />
                                <div className="w-full border-t-2 border-dashed border-slate-200 mx-5" />
                                <div className="absolute -right-3 w-6 h-6 rounded-full bg-slate-900 border-l border-slate-800" />
                            </div>

                            {/* QR Section */}
                            <div className="bg-white px-5 py-6 flex flex-col items-center text-center">
                                <div className="bg-white p-3 border border-slate-100 rounded-xl shadow-sm inline-block mb-3">
                                    <QrCode className="w-40 h-40 text-slate-900" />
                                </div>
                                <p className="text-slate-400 text-xs mt-1">ゲートでスキャンしてください</p>
                            </div>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

function PaymentDialog({
    event,
    open,
    onOpenChange,
}: {
    event: RegisteredEvent | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const [isRegenerating, setIsRegenerating] = React.useState(false)
    const [localEvent, setLocalEvent] = React.useState<RegisteredEvent | null>(null)

    React.useEffect(() => {
        if (open && event) {
            setLocalEvent(event)
        }
    }, [open, event])

    if (!localEvent) return null

    const handleRegenerate = async () => {
        setIsRegenerating(true)
        try {
            const res = await fetch('/api/events/payment-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ eventId: localEvent.eventId })
            })
            const data = await res.json()
            if (data.success) {
                setLocalEvent(prev => prev ? { ...prev, paymentUrl: data.data.paymentUrl, paymentExpired: data.data.paymentExpired, paymentDeadline: data.data.paymentDeadline } : null)
                toast.success('決済リンクを再発行しました')
            } else {
                toast.error('再発行に失敗しました')
            }
        } catch (error) {
            toast.error('通信エラーが発生しました')
        } finally {
            setIsRegenerating(false)
        }
    }

    const handleProceed = () => {
        if (localEvent.paymentUrl) {
            window.location.href = localEvent.paymentUrl
        }
    }

    const isExpired = localEvent.paymentExpired

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-6">
                <DialogHeader className="mb-2">
                    <DialogTitle className="text-xl inline-flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-amber-500" />
                        決済
                    </DialogTitle>
                </DialogHeader>

                <div className="bg-slate-50 p-4 justify-between rounded-xl border border-slate-200 mt-2 space-y-3">
                    <div>
                        <p className="text-xs text-slate-500 mb-0.5">イベント名</p>
                        <p className="font-semibold text-slate-900">{localEvent.eventName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-slate-500 mb-0.5">開催日</p>
                            <p className="text-sm text-slate-900">{localEvent.eventDate}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-0.5">利用者</p>
                            <p className="text-sm text-slate-900">{localEvent.userName}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-0.5">決済方法</p>
                            <p className="text-sm text-slate-900">{localEvent.paymentMethod}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-0.5">金額</p>
                            <p className="text-base font-bold text-slate-900">¥{localEvent.amount.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                    {isExpired ? (
                        <div className="space-y-4">
                            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2">
                                <span className="text-red-600 bg-red-100 rounded px-1.5 py-0.5 text-xs font-bold shrink-0 mt-0.5">期限切れ</span>
                                <p className="text-sm text-red-800">
                                    決済リンクの有効期限が切れています。お手数ですが、再度リンクを発行してください。
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleRegenerate}
                                    disabled={isRegenerating}
                                    className="w-full h-11 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium"
                                >
                                    <RefreshCw className={cn("w-4 h-4 mr-2", isRegenerating && "animate-spin")} />
                                    再発行
                                </Button>
                                <Button
                                    disabled
                                    className="w-full h-11 bg-amber-500 text-white font-medium opacity-50 cursor-not-allowed"
                                >
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    決済へ進む
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {localEvent.paymentDeadline && (
                                <p className="text-sm text-slate-600 text-center">
                                    決済期限: <span className="font-semibold">{localEvent.paymentDeadline}</span>
                                </p>
                            )}
                            <Button
                                onClick={handleProceed}
                                className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-white font-bold text-base shadow-sm"
                            >
                                <ExternalLink className="w-5 h-5 mr-2" />
                                決済へ進む
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

