'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Play, Download, Calendar, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const purchases = [
    {
        id: 1,
        orderId: 'ORD-20260209-0001',
        title: '不動産投資の基礎完全マスター',
        instructor: '田中 一郎',
        price: 29800,
        purchaseDate: '2026-02-09',
        status: 'active',
        progress: 45,
        thumbnail: '/api/placeholder/200/120',
    },
    {
        id: 2,
        orderId: 'ORD-20260205-0032',
        title: '収益物件の見極め方実践編',
        instructor: '佐藤 美咲',
        price: 45000,
        purchaseDate: '2026-02-05',
        status: 'active',
        progress: 78,
        thumbnail: '/api/placeholder/200/120',
    },
    {
        id: 3,
        orderId: 'ORD-20260120-0015',
        title: 'キャッシュフロー最適化戦略',
        instructor: '鈴木 健太',
        price: 38000,
        purchaseDate: '2026-01-20',
        status: 'completed',
        progress: 100,
        thumbnail: '/api/placeholder/200/120',
    },
]

export default function PurchaseHistoryPage() {
    const [filter, setFilter] = useState('all')
    const [sortBy, setSortBy] = useState('newest')

    const filteredPurchases = purchases.filter(item => {
        if (filter === 'all') return true
        if (filter === 'active') return item.status === 'active'
        if (filter === 'completed') return item.status === 'completed'
        return true
    })

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/school" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        スクールに戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">購入履歴</h1>
                    <p className="text-sm text-slate-600 mt-1">購入したコースの一覧と学習進捗</p>
                </div>

                {/* Filters */}
                <div className="px-4 pb-4 flex gap-2">
                    <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger className="w-[140px] h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">すべて</SelectItem>
                            <SelectItem value="active">学習中</SelectItem>
                            <SelectItem value="completed">完了済み</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="flex-1 h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">購入日が新しい順</SelectItem>
                            <SelectItem value="oldest">購入日が古い順</SelectItem>
                            <SelectItem value="progress">進捗順</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Purchase List */}
            <div className="p-4 space-y-4 max-w-4xl mx-auto">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-slate-900">{purchases.length}</p>
                            <p className="text-xs text-slate-600 mt-1">購入コース</p>
                        </CardContent>
                    </Card>
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-blue-600">
                                {purchases.filter(p => p.status === 'active').length}
                            </p>
                            <p className="text-xs text-slate-600 mt-1">学習中</p>
                        </CardContent>
                    </Card>
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-emerald-600">
                                {purchases.filter(p => p.status === 'completed').length}
                            </p>
                            <p className="text-xs text-slate-600 mt-1">完了</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Purchase Cards */}
                {filteredPurchases.map((purchase) => (
                    <Card key={purchase.id} className="border-slate-200 shadow-md hover:shadow-lg transition-all duration-300">
                        <CardContent className="p-5">
                            <div className="flex gap-4">
                                {/* Thumbnail */}
                                <div className="w-32 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-3xl">
                                    📚
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1 min-w-0 pr-2">
                                            <Badge 
                                                variant="outline" 
                                                className={cn(
                                                    "mb-2 text-xs font-bold",
                                                    purchase.status === 'active' 
                                                        ? "bg-blue-50 text-blue-600 border-blue-200"
                                                        : "bg-emerald-50 text-emerald-600 border-emerald-200"
                                                )}
                                            >
                                                {purchase.status === 'active' ? '学習中' : '完了'}
                                            </Badge>
                                            <h3 className="font-bold text-slate-900 mb-1 leading-tight">
                                                {purchase.title}
                                            </h3>
                                            <p className="text-sm text-slate-600 mb-2">
                                                講師: {purchase.instructor}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-slate-400 hover:text-slate-600"
                                        >
                                            <Download className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mb-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-slate-600">学習進捗</span>
                                            <span className="text-xs font-bold text-slate-900">{purchase.progress}%</span>
                                        </div>
                                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div 
                                                className={cn(
                                                    "h-full rounded-full transition-all duration-300",
                                                    purchase.progress === 100 
                                                        ? "bg-emerald-500"
                                                        : "bg-blue-500"
                                                )}
                                                style={{ width: `${purchase.progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Footer */}
                                    <div className="flex items-center justify-between">
                                        <div className="text-xs text-slate-500 flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            購入日: {purchase.purchaseDate}
                                        </div>
                                        <Button 
                                            size="sm"
                                            className="h-8 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold gap-1"
                                        >
                                            <Play className="h-3 w-3" />
                                            {purchase.status === 'completed' ? '再視聴' : '続きから'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
