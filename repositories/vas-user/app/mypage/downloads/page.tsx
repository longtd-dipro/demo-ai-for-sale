'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { FileText, Download } from 'lucide-react'

// Dummy Data
const DOWNLOAD_ITEMS = [
    {
        id: 1,
        title: '様式1-1：一棟マンションヒアリングシート',
        description: '物件検討時に必要な基本情報をまとめるシート',
        category: '物件調査',
        date: '2024年1月15日',
        categoryColor: 'bg-blue-100 text-blue-700',
    },
    {
        id: 2,
        title: '様式1-2：物件調査内容シート',
        description: '詳細な物件調査結果を記録するシート',
        category: '物件調査',
        date: '2024年1月10日',
        categoryColor: 'bg-blue-100 text-blue-700',
    },
    {
        id: 3,
        title: '様式1-4：VAS投資物件評価書',
        description: '投資対象物件の評価レポート',
        category: '物件調査',
        date: '2023年12月28日',
        categoryColor: 'bg-blue-100 text-blue-700',
    },
    {
        id: 4,
        title: '様式2-1：不動産購入申込書',
        description: '物件購入時に必要な申込書類',
        category: '契約関連',
        date: '2024年1月5日',
        categoryColor: 'bg-green-100 text-green-700',
    },
    {
        id: 5,
        title: '様式3-1：賃貸管理運用シート',
        description: '購入後の管理運用を記録するシート',
        category: '管理・運用',
        date: '2024年1月12日',
        categoryColor: 'bg-purple-100 text-purple-700',
    },
    {
        id: 6,
        title: '様式4-1：投資シミュレーション',
        description: '収益性シミュレーション用のテンプレート',
        category: 'シミュレーション',
        date: '2024年1月8日',
        categoryColor: 'bg-orange-100 text-orange-700',
    },
]

export default function DownloadsPage() {
    return (
        <div className="min-h-screen bg-background p-4 md:p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold mb-2">ダウンロード集</h1>
                <p className="text-muted-foreground">ダウンロード集を提供しています</p>
            </div>

            {/* Filter Section */}
            <Card className="bg-muted/30">
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
                        {/* Category */}
                        <div className="md:col-span-3 space-y-2">
                            <label className="text-sm font-medium">カテゴリー</label>
                            <Select defaultValue="all">
                                <SelectTrigger className="bg-background">
                                    <SelectValue placeholder="すべて" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">すべて</SelectItem>
                                    <SelectItem value="research">物件調査</SelectItem>
                                    <SelectItem value="contract">契約関連</SelectItem>
                                    <SelectItem value="management">管理・運用</SelectItem>
                                    <SelectItem value="simulation">シミュレーション</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Keyword Search */}
                        <div className="md:col-span-6 space-y-2">
                            <label className="text-sm font-medium">キーワード検索</label>
                            <Input placeholder="タイトルで検索..." className="bg-background" />
                        </div>

                        {/* Sort */}
                        <div className="md:col-span-3 space-y-2">
                            <label className="text-sm font-medium">並び替え</label>
                            <Select defaultValue="newest">
                                <SelectTrigger className="bg-background">
                                    <SelectValue placeholder="最新順" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">最新順</SelectItem>
                                    <SelectItem value="oldest">古い順</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Download List */}
            <div className="space-y-4">
                {DOWNLOAD_ITEMS.map((item) => (
                    <Card key={item.id}>
                        <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
                            {/* Icon */}
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 rounded text-green-500 border border-green-200 bg-green-50 flex items-center justify-center">
                                    <FileText className="w-5 h-5" />
                                </div>
                            </div>

                            {/* Text Content */}
                            <div className="flex-1 space-y-2">
                                <h3 className="font-bold text-lg">{item.title}</h3>
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                                <div className="flex items-center gap-3 text-sm">
                                    <Badge className={`font-normal hover:bg-opacity-80 px-2 py-0.5 ${item.categoryColor} border-0`}>
                                        {item.category}
                                    </Badge>
                                    <span className="text-muted-foreground">{item.date}</span>
                                </div>
                            </div>

                            {/* Action Button */}
                            <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0">
                                <Button className="w-full md:w-auto bg-gray-900 hover:bg-gray-800 text-white gap-2">
                                    <Download className="w-4 h-4" />
                                    ダウンロード
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
