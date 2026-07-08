'use client'

import React from 'react'
import {
    Users,
    Bell,
    CreditCard,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    MoreVertical,
    Calendar
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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

const stats = [
    {
        title: '会員総数',
        value: '12,842',
        change: '+12%',
        trend: 'up',
        icon: Users,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
    },
    {
        title: '配信中のお知らせ',
        value: '24',
        change: '0%',
        trend: 'neutral',
        icon: Bell,
        color: 'text-orange-600',
        bg: 'bg-orange-50',
    },
    {
        title: '今月の売上',
        value: '¥4,280,000',
        change: '+8.4%',
        trend: 'up',
        icon: CreditCard,
        color: 'text-green-600',
        bg: 'bg-green-50',
    },
    {
        title: 'システム負荷',
        value: '18%',
        change: '-2%',
        trend: 'down',
        icon: TrendingUp,
        color: 'text-purple-600',
        bg: 'bg-purple-50',
    },
]

const recentNotices = [
    { id: 'NOT-001', title: 'システムメンテナンスのお知らせ', date: '2026-02-15', status: '公開中', label: 'メンテナンス' },
    { id: 'NOT-002', title: '新機能追加のご案内', date: '2026-02-10', status: '下書き', label: '新機能' },
    { id: 'NOT-003', title: 'プライバシーポリシー改定について', date: '2026-02-05', status: '公開中', label: '規約関連' },
    { id: 'NOT-004', title: '春の入会キャンペーン開始', date: '2026-03-01', status: '予約済み', label: 'キャンペーン' },
    { id: 'NOT-005', title: 'サーバー障害の復旧とお詫び', date: '2026-01-28', status: 'アーカイブ済み', label: '障害対応' },
]

export default function AdminDashboard() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">管理ダッシュボード</h1>
                    <p className="text-slate-500">プラットフォームの全体状況を把握します。</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                        <Calendar className="h-4 w-4" />
                        過去30日間
                    </Button>
                    <Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800">
                        レポートを出力
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="border-slate-200">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-500">{stat.title}</CardTitle>
                            <div className={cn('rounded-md p-2', stat.bg)}>
                                <stat.icon className={cn('h-4 w-4', stat.color)} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="flex items-center gap-1 text-xs">
                                {stat.trend === 'up' && <ArrowUpRight className="h-3 w-3 text-green-600" />}
                                {stat.trend === 'down' && <ArrowDownRight className="h-3 w-3 text-red-600" />}
                                <span className={cn(
                                    stat.trend === 'up' ? 'text-green-600' :
                                        stat.trend === 'down' ? 'text-red-600' : 'text-slate-500'
                                )}>
                                    {stat.change}
                                </span>
                                <span className="text-slate-400">前月比</span>
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-1 border-slate-200 lg:col-span-4">
                    <CardHeader>
                        <CardTitle>最近のお知らせ</CardTitle>
                        <CardDescription>最近作成・更新されたお知らせの状況です。</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/50">
                                    <TableHead className="w-[100px]">ID</TableHead>
                                    <TableHead>タイトル</TableHead>
                                    <TableHead>公開開始日</TableHead>
                                    <TableHead>ステータス</TableHead>
                                    <TableHead className="text-right">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentNotices.map((notice) => (
                                    <TableRow key={notice.id}>
                                        <TableCell className="font-mono text-xs font-medium">{notice.id}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{notice.title}</span>
                                                <span className="text-xs text-slate-400">{notice.label}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-500">{notice.date}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className={cn(
                                                    'font-normal',
                                                    notice.status === '公開中' && 'bg-green-100 text-green-700',
                                                    notice.status === '下書き' && 'bg-slate-100 text-slate-600',
                                                    notice.status === '予約済み' && 'bg-blue-100 text-blue-700',
                                                    notice.status === 'アーカイブ済み' && 'bg-red-100 text-red-700',
                                                )}
                                            >
                                                {notice.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4 text-center">
                            <Button variant="link" size="sm" className="text-slate-500">
                                すべてのお知らせを表示
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1 border-slate-200 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>クイックアクセス</CardTitle>
                        <CardDescription>頻繁に使用する管理タスクへのショートカットです。</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <Button variant="outline" className="justify-start gap-4">
                                <Users className="h-4 w-4 text-slate-400" />
                                入会承認待ちの確認
                                <Badge className="ml-auto bg-slate-900">5</Badge>
                            </Button>
                            <Button variant="outline" className="justify-start gap-4">
                                <CreditCard className="h-4 w-4 text-slate-400" />
                                未決済・エラーの解消
                            </Button>
                            <Button variant="outline" className="justify-start gap-4">
                                <ShieldCheck className="h-4 w-4 text-slate-400" />
                                権限管理設定の更新
                            </Button>
                        </div>

                        <div className="mt-6 rounded-lg bg-slate-900 p-6 text-white">
                            <h4 className="mb-2 font-semibold">オペレーターサポート</h4>
                            <p className="mb-4 text-sm text-slate-300">
                                プラットフォームの操作にお困りですか？内部マニュアルを参照するか、
                                システムサポートへお問い合わせください。
                            </p>
                            <Button size="sm" className="bg-white text-slate-900 hover:bg-slate-100 italic">
                                マニュアルを開く
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(' ')
}

import { ShieldCheck } from 'lucide-react'
