'use client'

import React, { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
    CheckCircle2, Download, Calendar, User, Mail,
    Check, AlertCircle, QrCode, ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import type { MemberExistenceResult } from '@/lib/member-service'

interface RegistrationData {
    eventId: string
    registrationMode: 'solo' | 'group' | 'sub'
    participantsCount: number
    groupMembers: Array<{ email: string; name: string }>
    memberCheckResults: MemberExistenceResult[]
    selectedSubUser?: string
    total: number
}

interface TicketAssignment {
    participantNumber: number
    email: string
    name?: string
    status: 'ASSIGNED' | 'INVITED'
    memberId?: string
    memberName?: string
    qrCode?: string
}

function EventCompleteContent() {
    const searchParams = useSearchParams()
    const [registrationData, setRegistrationData] = useState<RegistrationData | null>(null)
    const [ticketAssignments, setTicketAssignments] = useState<TicketAssignment[]>([])
    const [registrationId] = useState(`REG-${Date.now()}`)

    useEffect(() => {
        const dataParam = searchParams.get('data')
        if (dataParam) {
            try {
                const data = JSON.parse(dataParam) as RegistrationData
                setRegistrationData(data)

                // Generate ticket assignments based on member check results
                const assignments: TicketAssignment[] = []

                if (data.registrationMode === 'group') {
                    // First ticket - purchaser (always ASSIGNED)
                    assignments.push({
                        participantNumber: 1,
                        email: 'yamada@example.com', // Current user
                        name: '山田 太郎',
                        status: 'ASSIGNED',
                        memberId: 'user-a',
                        memberName: '山田 太郎',
                        qrCode: `QR_TICKET_${registrationId}_001`
                    })

                    // Additional participants
                    data.groupMembers.forEach((member, index) => {
                        const checkResult = data.memberCheckResults.find(
                            r => r.email.toLowerCase() === member.email.toLowerCase()
                        )

                        if (checkResult?.exists) {
                            // Member exists - ASSIGNED immediately
                            assignments.push({
                                participantNumber: index + 2,
                                email: member.email,
                                name: member.name || checkResult.memberName,
                                status: 'ASSIGNED',
                                memberId: checkResult.memberId,
                                memberName: checkResult.memberName,
                                qrCode: `QR_TICKET_${registrationId}_${String(index + 2).padStart(3, '0')}`
                            })
                        } else {
                            // Member does not exist - INVITED
                            assignments.push({
                                participantNumber: index + 2,
                                email: member.email,
                                name: member.name,
                                status: 'INVITED'
                            })
                        }
                    })
                } else {
                    // Solo or sub mode - always ASSIGNED
                    assignments.push({
                        participantNumber: 1,
                        email: 'yamada@example.com',
                        name: '山田 太郎',
                        status: 'ASSIGNED',
                        memberId: 'user-a',
                        memberName: '山田 太郎',
                        qrCode: `QR_TICKET_${registrationId}_001`
                    })
                }

                setTicketAssignments(assignments)
            } catch (error) {
                console.error('Failed to parse registration data:', error)
            }
        }
    }, [searchParams, registrationId])

    const assignedCount = ticketAssignments.filter(t => t.status === 'ASSIGNED').length
    const invitedCount = ticketAssignments.filter(t => t.status === 'INVITED').length

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Success Header */}
                <Card className="border-slate-200 shadow-lg">
                    <CardContent className="p-8 md:p-12 text-center">
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                            </div>
                        </div>

                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                            イベント申込が完了しました
                        </h1>

                        <p className="text-base text-slate-600 mb-6 leading-relaxed">
                            ご参加ありがとうございます。<br />
                            登録メールアドレスに申込確認メールをお送りしました。
                        </p>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                            <p className="text-sm text-blue-900 font-medium mb-2">
                                申込番号: <span className="font-mono font-bold">#{registrationId}</span>
                            </p>
                            <p className="text-xs text-blue-800">
                                イベント詳細は「マイイベント」からいつでも確認できます。
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Ticket Assignment Status */}
                {registrationData && ticketAssignments.length > 0 && (
                    <Card className="border-slate-200 shadow-lg">
                        <CardHeader className="border-b bg-slate-50">
                            <CardTitle className="text-lg flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <QrCode className="h-5 w-5 text-blue-600" />
                                    チケット配布状況
                                </span>
                                <div className="flex gap-2">
                                    <Badge className="bg-emerald-600">{assignedCount}枚 配布済み</Badge>
                                    {invitedCount > 0 && (
                                        <Badge variant="outline" className="border-amber-500 text-amber-700">
                                            {invitedCount}枚 招待中
                                        </Badge>
                                    )}
                                </div>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {/* Assigned Tickets */}
                            {ticketAssignments.filter(t => t.status === 'ASSIGNED').length > 0 && (
                                <div>
                                    <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                        <Check className="h-4 w-4 text-emerald-600" />
                                        配布済みチケット（QRコード発行済み）
                                    </h3>
                                    <div className="space-y-2">
                                        {ticketAssignments
                                            .filter(t => t.status === 'ASSIGNED')
                                            .map((ticket) => (
                                                <div
                                                    key={ticket.participantNumber}
                                                    className="p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                                                                {ticket.participantNumber}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 flex items-center gap-2">
                                                                    {ticket.memberName || ticket.name}
                                                                    <Badge className="bg-emerald-600">ASSIGNED</Badge>
                                                                </p>
                                                                <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                                                                    <Mail className="h-3 w-3" />
                                                                    {ticket.email}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            className="bg-emerald-600 hover:bg-emerald-700 gap-2"
                                                        >
                                                            <QrCode className="h-4 w-4" />
                                                            QR表示
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* Invited Tickets */}
                            {invitedCount > 0 && (
                                <>
                                    <Separator />
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                            <Mail className="h-4 w-4 text-amber-600" />
                                            招待中のチケット（会員登録待ち）
                                        </h3>
                                        <div className="space-y-2">
                                            {ticketAssignments
                                                .filter(t => t.status === 'INVITED')
                                                .map((ticket) => (
                                                    <div
                                                        key={ticket.participantNumber}
                                                        className="p-4 bg-amber-50 rounded-lg border-2 border-amber-200"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-amber-500 text-white rounded-full flex items-center justify-center font-bold">
                                                                    {ticket.participantNumber}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-slate-900 flex items-center gap-2">
                                                                        {ticket.name || '未登録ユーザー'}
                                                                        <Badge variant="outline" className="border-amber-500 text-amber-700">
                                                                            INVITED
                                                                        </Badge>
                                                                    </p>
                                                                    <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                                                                        <Mail className="h-3 w-3" />
                                                                        {ticket.email}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-xs text-amber-700 font-medium">招待メール送信済み</p>
                                                                <p className="text-xs text-slate-500">会員登録後に配布</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>

                                        <Alert className="border-blue-200 bg-blue-50 mt-3">
                                            <AlertCircle className="h-4 w-4 text-blue-600" />
                                            <AlertDescription className="text-xs text-blue-800">
                                                <strong>招待中のチケットについて</strong>
                                                <ul className="mt-2 space-y-1">
                                                    <li>• 招待メールに記載されたリンクから会員登録を行えます</li>
                                                    <li>• 会員登録完了後、自動的にチケットが配布されます</li>
                                                    <li>• QRコードは配布後に利用可能になります</li>
                                                </ul>
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                <Card className="border-slate-200 shadow-lg">
                    <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row gap-3 mb-4">
                            <Button
                                asChild
                                className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                            >
                                <Link href="/mypage/events">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    イベント一覧に戻る
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1 h-12 font-bold border-slate-300"
                            >
                                <Link href="/mypage/events-tabs">
                                    <QrCode className="h-4 w-4 mr-2" />
                                    申込み一覧で管理
                                    <ChevronRight className="h-4 w-4 ml-2" />
                                </Link>
                            </Button>
                        </div>

                        <div className="flex justify-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-600 hover:text-slate-900 gap-2"
                            >
                                <Download className="h-4 w-4" />
                                領収書をダウンロード
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-600 hover:text-slate-900 gap-2"
                            >
                                <Calendar className="h-4 w-4" />
                                カレンダーに追加
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default function EventCompletePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600">読み込み中...</p>
                </div>
            </div>
        }>
            <EventCompleteContent />
        </Suspense>
    )
}
