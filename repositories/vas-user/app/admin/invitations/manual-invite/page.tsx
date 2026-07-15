'use client'
export const dynamic = 'force-dynamic'

import React, { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    ChevronLeft,
    Mail,
    UserPlus,
    Send,
    AlertTriangle,
    CheckCircle,
    Loader2,
    Calendar,
    MessageCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

function ManualInvitePageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    
    const invitationId = searchParams.get('id')
    const senderName = searchParams.get('sender') || '主登録ユーザー (テスト)'
    const initialReceiverName = searchParams.get('receiverName') || ''
    const initialReceiverEmail = searchParams.get('receiverEmail') || ''

    const [receiverName, setReceiverName] = useState(initialReceiverName)
    const [receiverEmail, setReceiverEmail] = useState(initialReceiverEmail)
    const [selectedEvent, setSelectedEvent] = useState('')
    const [inviteUrl, setInviteUrl] = useState('')
    const [validityPeriod, setValidityPeriod] = useState('14')
    const [isSending, setIsSending] = useState(false)

    // Mock event list
    const eventList = [
        { id: 'event-001', name: '2024年度 IVP春季セミナー', url: 'https://example.com/ivp-entry/spring2024' },
        { id: 'event-002', name: 'IVP夏期集中プログラム', url: 'https://example.com/ivp-entry/summer2024' },
        { id: 'event-003', name: 'IVP秋季ワークショップ', url: 'https://example.com/ivp-entry/autumn2024' },
        { id: 'event-004', name: 'IVP年末特別講座', url: 'https://example.com/ivp-entry/yearend2024' },
    ]

    // Auto-generate URL based on selected event
    useEffect(() => {
        if (selectedEvent) {
            const event = eventList.find(e => e.id === selectedEvent)
            if (event) {
                setInviteUrl(event.url)
            }
        } else {
            setInviteUrl('')
        }
    }, [selectedEvent])

    // Calculate end date based on validity period
    const getEndDate = () => {
        const d = new Date()
        d.setDate(d.getDate() + parseInt(validityPeriod))
        return d.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/')
    }

    const startDate = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '/')
    const endDate = getEndDate()

    const handleSend = async () => {
        setIsSending(true)
        await new Promise(resolve => setTimeout(resolve, 1500))

        setIsSending(false)
        toast.success('招待メールを送信しました', {
            description: `${receiverName || '副登録ユーザー'}様へIVPエントリー申込リンクを送信しました。`,
            icon: <CheckCircle className="h-5 w-5 text-emerald-500" />
        })
        
        // Redirect back to invitations list
        setTimeout(() => {
            router.push('/admin/invitations')
        }, 1000)
    }

    const isFormValid = receiverEmail && selectedEvent && inviteUrl

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-jakarta">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/admin/invitations" className="inline-flex items-center text-sm text-slate-500 hover:text-[#1A4B8E] transition-colors font-medium">
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    招待管理に戻る
                </Link>
            </div>

            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-[#1A4B8E] rounded-xl text-white">
                        <UserPlus className="h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[#0F1A2B]">IVPエントリー申込 招待リンク発行</h1>
                        <p className="text-sm text-slate-500 mt-0.5">副登録ユーザー向けに、管理者がIVPエントリー申込リンクを設定し、招待メールを送信します。</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl">
                {/* Form Section */}
                <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-6 space-y-6">
                        {/* Section 1: Sender Info */}
                        <div className="space-y-4">
                            <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider">① 基本情報（招待元）</Label>
                            <div className="grid gap-3 p-3.5 rounded-xl bg-slate-50/50 border border-slate-100">
                                <div className="space-y-1">
                                    <span className="text-[10px] text-slate-400">主登録ユーザー名</span>
                                    <Input value={senderName} disabled className="h-9 bg-white border-slate-200 text-slate-500 text-sm" />
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] text-slate-400">招待元メールアドレス</span>
                                    <Input value="sender@example.com" disabled className="h-9 bg-white border-slate-200 text-slate-500 text-sm font-mono" />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Receiver Info */}
                        <div className="space-y-4 pt-2">
                            <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider">② 招待先ユーザー情報</Label>
                            <div className="space-y-3.5">
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] text-slate-500">招待されるユーザー名</Label>
                                    <Input
                                        value={receiverName}
                                        onChange={(e) => setReceiverName(e.target.value)}
                                        placeholder="例）佐藤 花子"
                                        className="h-10 border-slate-200 focus-visible:ring-blue-400"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] text-slate-500">招待先メールアドレス <span className="text-red-500">*</span></Label>
                                    <Input
                                        value={receiverEmail}
                                        onChange={(e) => setReceiverEmail(e.target.value)}
                                        placeholder="user@example.com"
                                        className="h-10 border-slate-200 focus-visible:ring-blue-400 font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Entry Link Settings */}
                        <div className="space-y-4 pt-2">
                            <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider">③ IVPエントリー申込リンク設定</Label>
                            <div className="space-y-3.5">
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] text-slate-500">イベント名 <span className="text-red-500">*</span></Label>
                                    <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                                        <SelectTrigger className="h-10 border-slate-200 focus-visible:ring-blue-400">
                                            <SelectValue placeholder="イベントを選択してください" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {eventList.map(event => (
                                                <SelectItem key={event.id} value={event.id}>
                                                    {event.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-[9px] text-slate-400 italic">※ イベントを選択すると、対応する申込リンクが自動設定されます</p>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] text-slate-500">エントリー申込リンク</Label>
                                    <Input
                                        value={inviteUrl}
                                        disabled
                                        placeholder="イベントを選択してください"
                                        className="h-10 border-slate-200 bg-slate-50 text-slate-500 font-mono text-xs cursor-not-allowed"
                                    />
                                    <p className="text-[9px] text-slate-400 italic">※ このリンクは選択したイベントに基づき自動生成されます（編集不可）</p>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-[11px] text-slate-500">申込URLの有効期限</Label>
                                    <Select value={validityPeriod} onValueChange={setValidityPeriod}>
                                        <SelectTrigger className="h-10 border-slate-200 focus-visible:ring-blue-400">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="7">7日間</SelectItem>
                                            <SelectItem value="14">14日間</SelectItem>
                                            <SelectItem value="21">21日間</SelectItem>
                                            <SelectItem value="30">30日間</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                                        <span>開始: {startDate}</span>
                                        <span>終了: {endDate}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 pt-1 text-[#EF4444]">
                                        <AlertTriangle className="h-3 w-3" />
                                        <p className="text-[10px] font-bold">有効期限を過ぎると、エントリー申込はできません</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Preview Section */}
                <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-6">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Mail className="h-3 w-3" />
                            招待メールプレビュー
                        </Label>

                        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/30">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400 w-12">件名:</span>
                                    <span className="text-[11px] font-bold text-slate-900 truncate">【IVP】エントリー申込のご案内</span>
                                </div>
                            </div>
                            <div className="p-5 text-[11px] leading-relaxed text-slate-600 font-medium space-y-4 min-h-[400px]">
                                <p>{receiverName || '〇〇〇〇'} 様</p>

                                <p>{senderName} 様より、IVPプログラムへのご招待が届いています。</p>

                                <p className="text-slate-500">下記リンクより、IVPエントリー申込を行ってください。</p>

                                <div className="space-y-1">
                                    <p className="text-[10px] text-slate-400">▼ IVPエントリー申込リンク</p>
                                    <p className="text-blue-600 break-all underline underline-offset-4 decoration-blue-200 font-mono text-[10px]">
                                        {inviteUrl || 'https://example.com/ivp-entry/xxxxx'}
                                    </p>
                                </div>

                                <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-100">
                                    ※ 本リンクの有効期限は {endDate || 'YYYY/MM/DD'} までとなります。
                                </p>

                                <p className="text-slate-400 pt-2">
                                    ご不明点がございましたら、運営事務局までお問い合わせください。
                                </p>

                                <div className="pt-4 text-[10px] italic text-slate-300">
                                    <p>IVP 事務局</p>
                                    <p>https://ivp-program.example.com</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-4 mt-8 max-w-7xl">
                <Button
                    variant="ghost"
                    asChild
                    disabled={isSending}
                    className="h-12 px-8 font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                    <Link href="/admin/invitations">キャンセル</Link>
                </Button>
                <Button
                    onClick={handleSend}
                    disabled={isSending || !isFormValid}
                    className={cn(
                        "h-12 px-12 font-bold rounded-xl transition-all duration-300 min-w-[180px]",
                        isFormValid && !isSending
                            ? "bg-[#1A4B8E] hover:bg-[#153a6e] text-white shadow-lg shadow-blue-200"
                            : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    )}
                >
                    {isSending ? (
                        <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                    ) : (
                        <div className="flex items-center gap-2">
                            <Send className="h-4 w-4" />
                            <span>送信する</span>
                        </div>
                    )}
                </Button>
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
                
                .font-jakarta {
                    font-family: 'Plus Jakarta Sans', sans-serif;
                }
            `}</style>
        </div>
    )
}

export default function ManualInvitePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
            <ManualInvitePageContent />
        </Suspense>
    )
}
