'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Edit,
    Trash2,
    ExternalLink,
    ChevronLeft,
    ChevronRight,
    Download
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const notifications = [
    {
        id: 'NOT-001',
        title: 'システムメンテナンスのお知らせ（2026年3月）',
        releaseDate: '2026-03-15',
        label: 'メンテナンス',
        status: '公開中',
        publishedAt: '2026-03-01 10:00',
        priority: '高'
    },
    {
        id: 'NOT-002',
        title: '新機能「AIアシスタント」をリリースしました',
        releaseDate: '2026-02-10',
        label: '機能追加',
        status: '公開中',
        publishedAt: '2026-02-10 09:00',
        priority: '普通'
    },
    {
        id: 'NOT-003',
        title: '利用規約の一部改定に関する重要なお知らせ',
        releaseDate: '2026-02-05',
        label: '規約・重要',
        status: '公開中',
        publishedAt: '2026-01-20 15:00',
        priority: '高'
    },
    {
        id: 'NOT-004',
        title: '春の特別キャンペーン先行予約開始',
        releaseDate: '2026-03-01',
        label: 'キャンペーン',
        status: '予約済み',
        publishedAt: '-',
        priority: '普通'
    },
    {
        id: 'NOT-005',
        title: '【重要】パスワード有効期限の変更について',
        releaseDate: '2026-02-28',
        label: 'セキュリティ',
        status: '下書き',
        publishedAt: '-',
        priority: '緊急'
    },
    {
        id: 'NOT-006',
        title: 'サポートセンター年末年始の営業について',
        releaseDate: '2025-12-20',
        label: 'お知らせ',
        status: 'アーカイブ済み',
        publishedAt: '2025-12-01 10:00',
        priority: '普通'
    },
    {
        id: 'NOT-007',
        title: 'モバイルアプリ版の大幅アップデートのお知らせ',
        releaseDate: '2026-01-15',
        label: '機能追加',
        status: '公開中',
        publishedAt: '2026-01-10 12:00',
        priority: '普通'
    },
]

export default function NotificationsListPage() {
    const [searchTerm, setSearchTerm] = useState('')

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">お知らせ管理</h1>
                    <p className="text-slate-500">プラットフォームのすべてのお知らせを管理します。</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        CSVを出力
                    </Button>
                    <Button asChild className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                        <Link href="/admin/notifications/create">
                            <Plus className="h-4 w-4" />
                            お知らせ作成
                        </Link>
                    </Button>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4 lg:grid-cols-5">
                        <div className="space-y-1.5">
                            <Label htmlFor="search" className="text-xs font-semibold text-slate-500">キーワード検索</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="search"
                                    placeholder="タイトル、IDなど"
                                    className="pl-9 h-9 text-sm focus-visible:ring-slate-400"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="start-date" className="text-xs font-semibold text-slate-500">公開開始日</Label>
                            <Input
                                id="start-date"
                                type="date"
                                className="h-9 text-sm focus-visible:ring-slate-400"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="end-date" className="text-xs font-semibold text-slate-500">公開終了日</Label>
                            <Input
                                id="end-date"
                                type="date"
                                className="h-9 text-sm focus-visible:ring-slate-400"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="status" className="text-xs font-semibold text-slate-500">ステータス</Label>
                            <Select defaultValue="all">
                                <SelectTrigger id="status" className="h-9 text-sm">
                                    <SelectValue placeholder="選択してください" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">すべて</SelectItem>
                                    <SelectItem value="draft">下書き</SelectItem>
                                    <SelectItem value="published">公開中</SelectItem>
                                    <SelectItem value="ended">公開終了</SelectItem>
                                    <SelectItem value="private">非公開</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-end gap-2 lg:col-span-1">
                            <Button size="sm" className="h-9 flex-1 gap-2 bg-slate-900 text-white hover:bg-slate-800">
                                <Search className="h-3.5 w-3.5" />
                                検索
                            </Button>
                            <Button size="sm" variant="outline" className="h-9 flex-1 gap-2">
                                <Filter className="h-3.5 w-3.5 text-slate-400" />
                                リセット
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                            <TableHead className="w-[110px]">ID</TableHead>
                            <TableHead>お知らせタイトル</TableHead>
                            <TableHead>公開開始日</TableHead>
                            <TableHead>ラベル</TableHead>
                            <TableHead>ステータス</TableHead>
                            <TableHead>掲載開始日時</TableHead>
                            <TableHead className="text-right">操作</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {notifications.map((item) => (
                            <TableRow key={item.id} className="cursor-pointer hover:bg-slate-50/50">
                                <TableCell className="font-mono text-xs font-semibold text-slate-500">
                                    {item.id}
                                </TableCell>
                                <TableCell className="max-w-[300px]">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="truncate font-medium text-slate-900">{item.title}</span>
                                        <Badge variant="outline" className={cn(
                                            'w-fit text-[10px] px-1.5 py-0 h-4 border-none font-bold uppercase',
                                            item.priority === '緊急' ? 'bg-red-50 text-red-700' :
                                                item.priority === '高' ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-600'
                                        )}>
                                            {item.priority}
                                        </Badge>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-600 font-medium">{item.releaseDate}</TableCell>
                                <TableCell>
                                    <Badge variant="secondary" className="font-normal bg-slate-100 text-slate-700">
                                        {item.label}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className={cn(
                                            'h-2 w-2 rounded-full',
                                            item.status === '公開中' && 'bg-green-500',
                                            item.status === '下書き' && 'bg-slate-300',
                                            item.status === '予約済み' && 'bg-blue-500',
                                            item.status === 'アーカイブ済み' && 'bg-red-500',
                                        )} />
                                        <span className="text-sm">{item.status}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-400 text-xs">
                                    {item.publishedAt}
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-40">
                                            <DropdownMenuLabel>操作</DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                                <Link href={`/admin/notifications/edit/${item.id}`} className="flex items-center gap-2">
                                                    <Edit className="h-4 w-4" /> お知らせ編集
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="flex items-center gap-2">
                                                <ExternalLink className="h-4 w-4" /> プレビュー
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="flex items-center gap-2 text-red-600 focus:text-red-700">
                                                <Trash2 className="h-4 w-4" /> 削除
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                <div className="flex items-center justify-between border-t border-slate-100 p-4">
                    <p className="text-xs text-slate-500">
                        全 <span className="font-medium text-slate-900">24</span> 件中 <span className="font-medium text-slate-900">1</span> 〜 <span className="font-medium text-slate-900">7</span> 件を表示
                    </p>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" disabled className="h-8 w-8 p-0">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 min-w-8">1</Button>
                        <Button variant="ghost" size="sm" className="h-8 min-w-8">2</Button>
                        <Button variant="ghost" size="sm" className="h-8 min-w-8">3</Button>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
