'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    ArrowLeft,
    Calendar,
    Phone,
    Video,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

// Mock Data
const currentConsultations = [
    {
        id: 1,
        no: 1,
        name: '山田 太郎',
        registrationType: '主登録',
        method: 'Zoom',
        dateTime: '2026-01-30 17:00',
        status: '登録済',
    },
]

const pastConsultations = [
    {
        id: 11,
        no: 1,
        name: '佐藤 花子',
        registrationType: '副登録',
        method: '電話',
        dateTime: '2026-01-15 14:00',
        status: '受付済',
    },
    {
        id: 12,
        no: 2,
        name: '鈴木 一郎',
        registrationType: '主登録',
        method: 'Zoom',
        dateTime: '2026-01-12 16:00',
        status: '受付済',
    },
    {
        id: 13,
        no: 3,
        name: '田中 美咲',
        registrationType: '主登録',
        method: 'Zoom',
        dateTime: '2026-01-10 15:00',
        status: 'キャンセル済',
    },
    {
        id: 14,
        no: 4,
        name: '伊藤 英明',
        registrationType: '副登録',
        method: '電話',
        dateTime: '2025-12-28 10:00',
        status: '受付済',
    },
    {
        id: 15,
        no: 5,
        name: '渡辺 健',
        registrationType: '主登録',
        method: 'Zoom',
        dateTime: '2025-12-20 14:00',
        status: '受付済',
    },
    {
        id: 16,
        no: 6,
        name: '中村 優子',
        registrationType: '主登録',
        method: '電話',
        dateTime: '2025-12-15 11:00',
        status: '受付済',
    },
    {
        id: 17,
        no: 7,
        name: '小林 誠',
        registrationType: '副登録',
        method: 'Zoom',
        dateTime: '2025-12-10 16:00',
        status: 'キャンセル済',
    },
    {
        id: 18,
        no: 8,
        name: '加藤 恵',
        registrationType: '主登録',
        method: 'Zoom',
        dateTime: '2025-12-05 13:00',
        status: '受付済',
    },
    {
        id: 19,
        no: 9,
        name: '木村 拓也',
        registrationType: '主登録',
        method: '電話',
        dateTime: '2025-11-28 15:00',
        status: '受付済',
    },
    {
        id: 20,
        no: 10,
        name: '山本 さくら',
        registrationType: '副登録',
        method: 'Zoom',
        dateTime: '2025-11-20 10:00',
        status: 'キャンセル済',
    },
]

export default function ConsultationsListPage() {
    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            {/* Back Navigation */}
            <div className="mb-6">
                <Link href="/mypage/ivp" className="inline-flex items-center text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    マイページに戻る
                </Link>
            </div>

            <div className="space-y-8">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">コンサル面談</h1>
                        <p className="text-sm text-slate-600">
                            無料コンサル面談の予約状況を確認できます。現在の予約と過去の面談履歴を一覧で表示しています。
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button asChild className="h-11 gap-2 bg-blue-600 text-white hover:bg-blue-700 shadow-md rounded-xl px-6 font-bold">
                            <Link href="/mypage/consultations/new">
                                <Calendar className="h-4 w-4" /> 新規コンサル面談登録
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Current Consultations */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-500" />
                        現在のコンサル面談一覧
                    </h2>
                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/50">
                                    <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">No</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">氏名</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">登録関係</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">相談方法</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">面談日時</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                    <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentConsultations.map((consultation) => (
                                    <TableRow key={consultation.id} className="hover:bg-slate-50/30">
                                        <TableCell className="font-mono text-xs text-slate-600">{consultation.no}</TableCell>
                                        <TableCell className="text-sm font-bold text-slate-900">{consultation.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn(
                                                "text-[10px] font-bold",
                                                consultation.registrationType === '主登録' 
                                                    ? "bg-blue-50 text-blue-600 border-blue-200"
                                                    : "bg-slate-100 text-slate-600 border-slate-200"
                                            )}>
                                                {consultation.registrationType}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                {consultation.method === 'Zoom' ? (
                                                    <Video className="h-3.5 w-3.5 text-blue-500" />
                                                ) : (
                                                    <Phone className="h-3.5 w-3.5 text-green-500" />
                                                )}
                                                <span className="text-sm text-slate-700">{consultation.method}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-600">{consultation.dateTime}</TableCell>
                                        <TableCell>
                                            <Badge className={cn(
                                                "font-bold text-[10px]",
                                                consultation.status === '登録済' && "bg-blue-100 text-blue-700 hover:bg-blue-100",
                                                consultation.status === '受付済' && "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
                                                consultation.status === 'キャンセル済' && "bg-red-100 text-red-700 hover:bg-red-100"
                                            )}>
                                                {consultation.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300">
                                                    詳細
                                                </Button>
                                                {consultation.status === '登録済' && (
                                                    <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300">
                                                        キャンセル
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* Past Consultations */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-slate-400" />
                        過去のコンサル面談一覧
                    </h2>
                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/50">
                                    <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">No</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">氏名</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">登録関係</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">相談方法</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">面談日時</TableHead>
                                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                    <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pastConsultations.map((consultation) => (
                                    <TableRow key={consultation.id} className="hover:bg-slate-50/30">
                                        <TableCell className="font-mono text-xs text-slate-600">{consultation.no}</TableCell>
                                        <TableCell className="text-sm font-bold text-slate-900">{consultation.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn(
                                                "text-[10px] font-bold",
                                                consultation.registrationType === '主登録' 
                                                    ? "bg-blue-50 text-blue-600 border-blue-200"
                                                    : "bg-slate-100 text-slate-600 border-slate-200"
                                            )}>
                                                {consultation.registrationType}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                {consultation.method === 'Zoom' ? (
                                                    <Video className="h-3.5 w-3.5 text-blue-500" />
                                                ) : (
                                                    <Phone className="h-3.5 w-3.5 text-green-500" />
                                                )}
                                                <span className="text-sm text-slate-700">{consultation.method}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-600">{consultation.dateTime}</TableCell>
                                        <TableCell>
                                            <Badge className={cn(
                                                "font-bold text-[10px]",
                                                consultation.status === '受付済' && "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
                                                consultation.status === 'キャンセル済' && "bg-red-100 text-red-700 hover:bg-red-100"
                                            )}>
                                                {consultation.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" className="h-8 px-3 text-[11px] font-bold border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300">
                                                    詳細
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    )
}
