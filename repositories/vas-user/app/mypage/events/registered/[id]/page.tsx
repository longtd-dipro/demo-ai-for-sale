'use client'

import React, { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Calendar, MapPin, CreditCard, Building2, QrCode,
    Download, Users, Mail, X, Wallet, Send, RotateCcw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogClose,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from 'sonner'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import {
    currentRegistrations,
    pastRegistrations,
    getStatusColor,
    getUserTypeColor,
    getRefundStatusColor,
    type RegisteredEvent,
} from '@/lib/registered-events-data'

// ─── Ticket status badge ─────────────────────────────────────────────────────

type TicketStatus = '発行済み' | '未発行' | '受取済み' | '取消済み'

function TicketStatusBadge({ status }: { status: TicketStatus }) {
    const cfg: Record<TicketStatus, string> = {
        '受取済み': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        '発行済み': 'bg-blue-50 text-blue-700 border border-blue-200',
        '未発行': 'bg-slate-100 text-slate-500 border border-slate-200',
        '取消済み': 'bg-red-50 text-red-600 border border-red-200',
    }
    return (
        <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', cfg[status])}>
            {status}
        </span>
    )
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function RegisteredEventDetailPage() {
    const params = useParams()
    const router = useRouter()
    const eventId = params.id as string

    const [showQRDialog, setShowQRDialog] = useState(false)
    const [selectedQRMember, setSelectedQRMember] = useState<{ ticketId: string; name: string } | null>(null)
    const [walletOpen, setWalletOpen] = useState(false)
    const [walletLoading, setWalletLoading] = useState(true)

    // Invite dialog state
    const [showInviteDialog, setShowInviteDialog] = useState(false)
    const [inviteEmail, setInviteEmail] = useState('')
    const [inviteName, setInviteName] = useState('')
    const [invitePaymentType, setInvitePaymentType] = useState('一緒に支払う')
    const [invitingRow, setInvitingRow] = useState<number | null>(null)

    // Handle Wallet Loading
    React.useEffect(() => {
        if (walletOpen) {
            setWalletLoading(true)
            const timer = setTimeout(() => { setWalletLoading(false) }, 1200)
            return () => clearTimeout(timer)
        }
    }, [walletOpen])

    const event = [...currentRegistrations, ...pastRegistrations].find(e => e.id === eventId)

    if (!event) {
        return <div>Event not found</div>
    }

    const showQRCode = event.status !== '未払い' && event.status !== 'キャンセル待ち'

    const handleShowQR = (ticketId: string, name: string) => {
        setSelectedQRMember({ ticketId, name })
        setShowQRDialog(true)
    }

    const openInviteDialog = (rowIndex: number) => {
        setInvitingRow(rowIndex)
        setInviteEmail('')
        setInviteName('')
        setInvitePaymentType('一緒に支払う')
        setShowInviteDialog(true)
    }

    const handleSendInvite = () => {
        if (!inviteEmail) {
            toast.error('メールアドレスを入力してください')
            return
        }
        if (!inviteName) {
            toast.error('氏名を入力してください')
            return
        }
        toast.success(`${inviteName} (${inviteEmail}) に招待メールを送信しました。決済区分: ${invitePaymentType}`)
        setShowInviteDialog(false)
    }

    const handleResend = (name: string) => {
        toast.success(`${name} に招待メールを再送信しました`)
    }

    // Show 参加者情報 section only for group / sub-account registrations
    const showParticipantTable = !!(event.isGroupRegistration || event.groupMembers?.length)

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4 max-w-5xl mx-auto">
                    <Link href="/mypage/events-tabs" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        イベント一覧に戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">申込み詳細</h1>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
                {/* Event Basic Info */}
                <Card className="border-slate-200 shadow-lg">
                    <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-blue-100">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <CardTitle className="text-xl md:text-2xl mb-2 break-words leading-tight">{event.eventName}</CardTitle>
                                <div className="flex flex-wrap gap-2">
                                    <Badge className={cn('border', getStatusColor(event.status))}>{event.status}</Badge>
                                    <Badge className={getUserTypeColor(event.userType)}>{event.userType}</Badge>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-row flex-wrap sm:flex-nowrap gap-3 shrink-0">
                                {showQRCode && (
                                    <Button
                                        variant="outline"
                                        onClick={() => handleShowQR(event.ticketId, event.userName)}
                                        className="gap-2 border-slate-300 text-slate-700 hover:bg-slate-50"
                                    >
                                        <QrCode className="h-4 w-4" />
                                        QRコード
                                    </Button>
                                )}
                                {event.status === '支払済み' && (
                                    <Button
                                        onClick={() => setWalletOpen(true)}
                                        className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm border-0"
                                    >
                                        <Wallet className="h-4 w-4" />
                                        ウォレットに追加
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-blue-600" />
                                <div>
                                    <p className="text-xs text-slate-500">開催日</p>
                                    <p className="font-medium text-slate-900">{event.eventDate}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <MapPin className="h-5 w-5 text-emerald-600" />
                                <div>
                                    <p className="text-xs text-slate-500">会場</p>
                                    <p className="font-medium text-slate-900">{event.location}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Registration Information */}
                <Card className="border-slate-200 shadow-lg">
                    <CardHeader className="border-b bg-slate-50">
                        <CardTitle className="text-lg">申込み情報</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-slate-600 mb-1">申込番号</p>
                                <p className="font-mono font-bold text-slate-900">{event.registrationId}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">決済日</p>
                                <p className="font-medium text-slate-900">{event.paymentDate}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">決済区分</p>
                                <p className="font-medium text-slate-900">{event.paymentDivision}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 mb-1">決済方法</p>
                                <div className="flex items-center gap-2">
                                    {event.paymentMethod === 'クレジットカード'
                                        ? <CreditCard className="h-4 w-4 text-blue-600" />
                                        : <Building2 className="h-4 w-4 text-slate-600" />
                                    }
                                    <span className="font-medium text-slate-900">{event.paymentMethod}</span>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <p className="text-sm text-slate-600 mb-1">金額</p>
                                <p className="text-3xl font-bold text-blue-900">¥{event.amount.toLocaleString()}</p>
                            </div>
                        </div>

                        <Separator className="my-6" />

                        {event.status === 'キャンセル済み' && (
                            <div className="mb-6 p-5 bg-slate-50 rounded-xl border border-slate-200">
                                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                    <X className="h-5 w-5 text-slate-500" />
                                    キャンセル情報
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">キャンセル実施日</p>
                                        <p className="font-medium text-slate-900">{event.cancelledDate || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">キャンセル料金</p>
                                        <p className="font-bold text-slate-900 text-lg">¥{event.cancellationFee?.toLocaleString() || '0'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">返金ステータス</p>
                                        <span className={cn('inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium border shadow-sm', getRefundStatusColor(event.refundStatus))}>
                                            {event.refundStatus || '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3">
                            {event.canCancel && (
                                <Button variant="outline" className="text-red-600 hover:bg-red-50 border-red-300">
                                    <X className="h-4 w-4 mr-2" />
                                    申込みをキャンセル
                                </Button>
                            )}
                            {event.hasReceipt && (
                                <Button variant="outline">
                                    <Download className="h-4 w-4 mr-2" />
                                    領収書をダウンロード
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* ── 参加者情報 + Ticket Management ─────────────────────────────── */}
                {showParticipantTable && event.groupMembers && (
                    <Card className="border-slate-200 shadow-lg">
                        <CardHeader className="border-b bg-slate-50">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Users className="h-5 w-5 text-blue-600" />
                                    参加者情報
                                </CardTitle>
                                <span className="text-sm text-slate-500 font-normal">
                                    {event.groupMembers.length}枚購入
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50 hover:bg-slate-50">
                                            <TableHead className="font-semibold text-slate-600 pl-6">参加者名</TableHead>
                                            <TableHead className="font-semibold text-slate-600">メール</TableHead>
                                            <TableHead className="font-semibold text-slate-600">登録区分</TableHead>
                                            <TableHead className="font-semibold text-slate-600">チケット状態</TableHead>
                                            <TableHead className="font-semibold text-slate-600 pr-6 text-right">操作</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {event.groupMembers.map((member, idx) => {
                                            const ticketStatus = member.ticketStatus as TicketStatus
                                            const isMainUser = member.registrationType === '主登録'
                                            const isUnassigned = ticketStatus === '未発行'

                                            return (
                                                <TableRow
                                                    key={idx}
                                                    className={cn(
                                                        'transition-colors',
                                                        isUnassigned && 'bg-slate-50/60',
                                                    )}
                                                >
                                                    {/* 参加者名 */}
                                                    <TableCell className="pl-6 py-4">
                                                        {isUnassigned ? (
                                                            <span className="text-slate-400 italic text-sm">未発行</span>
                                                        ) : (
                                                            <span className="font-medium text-slate-900">{member.name}</span>
                                                        )}
                                                    </TableCell>

                                                    {/* メール */}
                                                    <TableCell className="py-4">
                                                        {isUnassigned ? (
                                                            <span className="text-slate-300">—</span>
                                                        ) : (
                                                            <span className="text-slate-500 text-sm">{member.email}</span>
                                                        )}
                                                    </TableCell>

                                                    {/* 登録区分 */}
                                                    <TableCell className="py-4">
                                                        {isUnassigned ? (
                                                            <span className="text-slate-300">—</span>
                                                        ) : (
                                                            <Badge className={getUserTypeColor(member.registrationType)}>
                                                                {member.registrationType}
                                                            </Badge>
                                                        )}
                                                    </TableCell>

                                                    {/* チケット状態 */}
                                                    <TableCell className="py-4">
                                                        <TicketStatusBadge status={ticketStatus} />
                                                    </TableCell>

                                                    {/* 操作 */}
                                                    <TableCell className="py-4 pr-6 text-right">
                                                        {ticketStatus === '未発行' ? (
                                                            <Button
                                                                size="sm"
                                                                className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                                                                onClick={() => openInviteDialog(idx)}
                                                            >
                                                                <Send className="h-3.5 w-3.5" />
                                                                招待を送る
                                                            </Button>
                                                        ) : ticketStatus === '取消済み' ? (
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="gap-1.5 border-slate-200 text-slate-600 hover:bg-slate-50"
                                                                onClick={() => handleResend(member.name)}
                                                            >
                                                                <RotateCcw className="h-3.5 w-3.5" />
                                                                再送信
                                                            </Button>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">—</span>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* ── QR Code Dialog ──────────────────────────────────────────────── */}
            <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <QrCode className="h-5 w-5 text-emerald-600" />
                            入場用QRコード
                        </DialogTitle>
                        <DialogDescription>
                            イベント当日、このQRコードをスタッフに提示してください
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center py-6">
                        <div className="w-64 h-64 bg-white border-4 border-slate-200 rounded-xl flex items-center justify-center mb-4">
                            <div className="text-center">
                                <QrCode className="h-32 w-32 text-slate-300 mx-auto mb-2" />
                                <p className="text-sm text-slate-500 font-mono">{selectedQRMember?.ticketId ?? event.ticketId}</p>
                            </div>
                        </div>
                        <div className="text-center space-y-1">
                            <p className="font-bold text-slate-900">{event.eventName}</p>
                            <p className="text-sm text-slate-600">{event.eventDate}</p>
                            {selectedQRMember?.name && (
                                <p className="text-sm font-medium text-slate-700">{selectedQRMember.name}</p>
                            )}
                            <p className="text-xs text-slate-500 mt-2">チケットID: {event.ticketId}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" className="flex-1">
                            <Download className="h-4 w-4 mr-2" />
                            ダウンロード
                        </Button>
                        <Button onClick={() => setShowQRDialog(false)} className="flex-1">閉じる</Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Invite Dialog ───────────────────────────────────────────────── */}
            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Send className="h-4 w-4 text-indigo-600" />
                            招待を送る
                        </DialogTitle>
                        <DialogDescription>
                            参加者の情報を入力してください。招待メールが送信されます。
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="invite-email" className="text-sm font-medium text-slate-700">メールアドレス</Label>
                                <Input
                                    id="invite-email"
                                    type="email"
                                    placeholder="example@email.com"
                                    value={inviteEmail}
                                    onChange={e => setInviteEmail(e.target.value)}
                                    className="mt-1.5"
                                />
                            </div>
                            <div>
                                <Label htmlFor="invite-name" className="text-sm font-medium text-slate-700">氏名</Label>
                                <Input
                                    id="invite-name"
                                    placeholder="山田 太郎"
                                    value={inviteName}
                                    onChange={e => setInviteName(e.target.value)}
                                    className="mt-1.5"
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-sm font-medium text-slate-700">決済区分</Label>
                                <RadioGroup
                                    value={invitePaymentType}
                                    onValueChange={setInvitePaymentType}
                                    className="flex flex-col gap-2"
                                >
                                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-slate-50 transition-colors">
                                        <RadioGroupItem value="一緒に支払う" id="pay-together" />
                                        <Label htmlFor="pay-together" className="flex-1 cursor-pointer">一緒に支払う</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-slate-50 transition-colors">
                                        <RadioGroupItem value="別々に支払う" id="pay-separately" />
                                        <Label htmlFor="pay-separately" className="flex-1 cursor-pointer">別々に支払う</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-slate-50 transition-colors">
                                        <RadioGroupItem value="後で支払う" id="pay-later" />
                                        <Label htmlFor="pay-later" className="flex-1 cursor-pointer">後で支払う</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500">
                            ※ 招待メールを受け取った方は7日以内にチケットを受け取る必要があります。
                        </p>
                        <Button onClick={handleSendInvite} className="w-full bg-indigo-600 hover:bg-indigo-700 h-11 text-base font-semibold">
                            <Send className="h-4 w-4 mr-2" />
                            招待メールを送信
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Wallet Dialog ───────────────────────────────────────────────── */}
            <Dialog open={walletOpen} onOpenChange={setWalletOpen}>
                <DialogContent className="max-w-sm p-0 overflow-hidden bg-slate-900 border-slate-800 text-white h-[90vh] max-h-[750px] flex flex-col justify-between rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl">
                    <DialogTitle className="sr-only">ウォレットに追加</DialogTitle>

                    <div className="flex justify-between items-center p-4 z-10 shrink-0">
                        <DialogClose asChild>
                            <button className="text-white hover:text-slate-300 transition px-2 py-1 text-sm font-medium">キャンセル</button>
                        </DialogClose>
                        <button
                            className={cn('text-blue-500 font-semibold px-2 py-1 text-sm hover:text-blue-400 transition', walletLoading && 'opacity-50 cursor-not-allowed')}
                            disabled={walletLoading}
                            onClick={() => { toast.success('Apple Wallet に追加されました'); setWalletOpen(false) }}
                        >
                            追加
                        </button>
                    </div>

                    {walletLoading ? (
                        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                            <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin" />
                            <p className="text-slate-400 font-medium animate-pulse">パスを生成中...</p>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto px-4 pb-8 flex flex-col items-center animate-in slide-in-from-bottom-8 fade-in duration-500">
                            <div className="w-full max-w-[320px] bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl shadow-xl overflow-hidden">
                                <div className="p-4 flex justify-between items-start">
                                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                                        <MapPin className="text-white h-5 w-5" />
                                    </div>
                                    <p className="text-indigo-100 text-[10px] uppercase font-bold tracking-wider">EVENT TICKET</p>
                                </div>
                                <div className="px-5 pb-3">
                                    <h2 className="text-white font-bold text-xl leading-tight line-clamp-2">{event.eventName}</h2>
                                    <p className="text-blue-200 text-xs mt-1">{event.userType} - {event.userName}</p>
                                </div>
                                <div className="px-5 py-4 bg-white/10 backdrop-blur-md border-y border-white/5 flex justify-between">
                                    <div>
                                        <p className="text-indigo-200 text-[10px] uppercase font-semibold">DATE &amp; TIME</p>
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
                                <div className="relative h-6 bg-white flex items-center">
                                    <div className="absolute -left-3 w-6 h-6 rounded-full bg-slate-900 border-r border-slate-800" />
                                    <div className="w-full border-t-2 border-dashed border-slate-200 mx-5" />
                                    <div className="absolute -right-3 w-6 h-6 rounded-full bg-slate-900 border-l border-slate-800" />
                                </div>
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
        </div>
    )
}
