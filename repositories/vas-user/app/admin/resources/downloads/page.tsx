'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Plus,
    Edit,
    Trash2,
    RefreshCw,
    ArrowLeft,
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
const initialDownloads = [
    {
        id: 1,
        no: 1,
        title: '様式1：一般マン',
        description: '',
        createdDate: '2025-01-15',
        publishDate: '2025-01-15',
        status: '表示',
    },
    {
        id: 2,
        no: 2,
        title: '様式2：物件調査',
        description: '',
        createdDate: '2025-01-14',
        publishDate: '2025-01-14',
        status: '表示',
    },
    {
        id: 3,
        no: 3,
        title: '様式3：管理会社',
        description: '',
        createdDate: '2025-01-13',
        publishDate: '2025-01-13',
        status: '未表示',
    },
    {
        id: 4,
        no: 4,
        title: '様式4：VAS投資',
        description: 'VAS FLOWのデータ',
        createdDate: '2025-01-12',
        publishDate: '2025-01-12',
        status: '表示',
    },
    {
        id: 5,
        no: 5,
        title: '様式5：調査報告',
        description: '',
        createdDate: '2025-01-11',
        publishDate: '2025-01-11',
        status: '表示',
    },
    {
        id: 6,
        no: 6,
        title: '様式6：賃貸例介',
        description: '',
        createdDate: '2025-01-10',
        publishDate: '2025-01-10',
        status: '表示',
    },
    {
        id: 7,
        no: 7,
        title: '様式7：現地確認',
        description: '',
        createdDate: '2025-01-09',
        publishDate: '2025-01-09',
        status: '表示',
    },
    {
        id: 8,
        no: 8,
        title: '様式8：税密係構',
        description: '',
        createdDate: '2025-01-08',
        publishDate: '2025-01-08',
        status: '表示',
    },
    {
        id: 9,
        no: 9,
        title: '様式9：玉川式ン',
        description: '',
        createdDate: '2025-01-07',
        publishDate: '2025-01-07',
        status: '未表示',
    },
    {
        id: 10,
        no: 10,
        title: '様式1：不動産鑑',
        description: '資料閲示便用します',
        createdDate: '2025-01-06',
        publishDate: '2025-01-06',
        status: '表示',
    },
]

export default function DownloadsListPage() {
    const [downloads, setDownloads] = useState(initialDownloads)

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-8">
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-[#0F1A2B]">ダウンロード集</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button asChild className="h-11 gap-2 bg-[#1A4B8E] text-white hover:bg-[#153a6e] shadow-md rounded-xl px-6 font-bold">
                            <Link href="/admin/resources/downloads/new">
                                <Plus className="h-4 w-4" /> 新規登録
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">ID</TableHead>
                                <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">No</TableHead>
                                <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">タイトル</TableHead>
                                <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">概要</TableHead>
                                <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">作成日</TableHead>
                                <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">公開日</TableHead>
                                <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">アクション</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {downloads.map((download) => (
                                <TableRow key={download.id} className="hover:bg-slate-50/30">
                                    <TableCell className="font-mono text-xs text-slate-400">{download.id}</TableCell>
                                    <TableCell className="font-mono text-xs text-slate-600">{download.no}</TableCell>
                                    <TableCell className="text-sm font-medium text-slate-900">{download.title}</TableCell>
                                    <TableCell className="text-xs text-slate-500">{download.description || '-'}</TableCell>
                                    <TableCell className="text-xs text-slate-500">{download.createdDate}</TableCell>
                                    <TableCell className="text-xs text-slate-500">{download.publishDate}</TableCell>
                                    <TableCell>
                                        <Badge className={cn(
                                            "font-bold text-[10px]",
                                            download.status === '表示' 
                                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                                                : "bg-red-100 text-red-700 hover:bg-red-100"
                                        )}>
                                            {download.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-green-600 hover:bg-green-50">
                                                <RefreshCw className="h-4 w-4" />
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
    )
}
