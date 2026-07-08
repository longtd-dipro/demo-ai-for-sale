'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ArrowLeft, Download, Search, Filter, Calendar } from 'lucide-react'

// Mock Data
const paymentHistoryData = [
    {
        id: '1',
        event: 'VAS 高度な活用法 セミナー',
        user: '山田 太郎',
        relation: '主登録',
        date: '2024/02/15',
        method: 'クレジットカード',
        amount: '¥5,500',
        status: '支払済',
    },
    {
        id: '2',
        event: '個別相談 (60分)',
        user: '山田 太郎',
        relation: '主登録',
        date: '2024/02/10',
        method: 'クレジットカード',
        amount: '¥11,000',
        status: '支払済',
    },
    {
        id: '3',
        event: 'VAS FLOW ライセンス利用料 (2月分)',
        user: '鈴木 花子',
        relation: '副登録',
        date: '2024/02/01',
        method: '銀行振込',
        amount: '¥33,000',
        status: '未決済',
    },
    {
        id: '4',
        event: '新機能ウェビナー',
        user: '山田 太郎',
        relation: '主登録',
        date: '2024/01/20',
        method: 'クレジットカード',
        amount: '¥3,300',
        status: '支払済',
    },
    {
        id: '5',
        event: 'VAS FLOW ライセンス利用料 (1月分)',
        user: '鈴木 花子',
        relation: '副登録',
        date: '2024/01/01',
        method: '銀行振込',
        amount: '¥33,000',
        status: '失敗',
    },
]

export default function PaymentHistoryPage() {
    const [searchTerm, setSearchTerm] = useState('')

    // Helper for status badge styles
    const getStatusBadge = (status: string) => {
        switch (status) {
            case '支払済':
                return <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-0">支払済</Badge>
            case '未決済':
                return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-0">未決済</Badge>
            case '失敗':
                return <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-0">失敗</Badge>
            case '返金済':
                return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-200 border-0">返金済</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    // Helper for relation badge styles
    const getRelationBadge = (relation: string) => {
        if (relation === '主登録') {
            return (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                    主登録
                </span>
            )
        }
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                副登録
            </span>
        )
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/mypage" className="inline-flex items-center text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    マイページに戻る
                </Link>
            </div>

            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">決済履歴</h1>
                        <p className="text-muted-foreground">過去の決済履歴とステータスを確認できます</p>
                    </div>
                    <Button variant="outline" className="gap-2">
                        <Download className="w-4 h-4" />
                        CSVダウンロード
                    </Button>
                </div>

                {/* Filters */}
                <Card className="mb-8">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-1">
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="イベント名で検索..."
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <Select defaultValue="all">
                                    <SelectTrigger>
                                        <SelectValue placeholder="決済ステータス" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">すべてのステータス</SelectItem>
                                        <SelectItem value="paid">支払済</SelectItem>
                                        <SelectItem value="pending">未決済</SelectItem>
                                        <SelectItem value="failed">失敗</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Select defaultValue="all">
                                    <SelectTrigger>
                                        <SelectValue placeholder="対象関係" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">すべて</SelectItem>
                                        <SelectItem value="main">主登録のみ</SelectItem>
                                        <SelectItem value="sub">副登録のみ</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Select defaultValue="newest">
                                    <SelectTrigger>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-muted-foreground" />
                                            <SelectValue placeholder="並び替え" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest">新しい順</SelectItem>
                                        <SelectItem value="oldest">古い順</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Data Table */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow>
                                    <TableHead className="w-[300px]">イベント名</TableHead>
                                    <TableHead className="w-[180px]">利用者名 / 関係</TableHead>
                                    <TableHead className="w-[120px]">決済日</TableHead>
                                    <TableHead className="w-[150px]">決済方法</TableHead>
                                    <TableHead className="w-[100px] text-right">金額</TableHead>
                                    <TableHead className="w-[120px] text-center">ステータス</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paymentHistoryData.length > 0 ? (
                                    paymentHistoryData.map((item) => (
                                        <TableRow key={item.id} className="hover:bg-slate-50/50">
                                            <TableCell className="font-medium">
                                                {item.event}
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium">{item.user}</div>
                                                    {getRelationBadge(item.relation)}
                                                </div>
                                            </TableCell>
                                            <TableCell>{item.date}</TableCell>
                                            <TableCell className="text-muted-foreground text-sm">
                                                {item.method}
                                            </TableCell>
                                            <TableCell className="text-right font-medium">{item.amount}</TableCell>
                                            <TableCell className="text-center">
                                                {getStatusBadge(item.status)}
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="sm" className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                                    領収書
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            決済履歴はまだありません
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="p-4 border-t bg-slate-50/50 flex items-center justify-between text-sm text-muted-foreground">
                        <div>全 5 件中 1-5 件を表示</div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled>前へ</Button>
                            <Button variant="outline" size="sm" disabled>次へ</Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}
