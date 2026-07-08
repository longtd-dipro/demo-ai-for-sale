'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download, Calendar, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const purchases = [
    {
        id: 1,
        orderId: 'PRD-20260209-0001',
        title: '不動産投資完全ガイドブック',
        category: '電子書籍',
        price: 4980,
        purchaseDate: '2026-02-09',
        format: 'PDF',
        downloadUrl: '#',
    },
    {
        id: 2,
        orderId: 'PRD-20260205-0032',
        title: 'CF分析エクセルツール',
        category: 'ツール',
        price: 8900,
        purchaseDate: '2026-02-05',
        format: 'Excel',
        downloadUrl: '#',
    },
    {
        id: 3,
        orderId: 'PRD-20260120-0015',
        title: '物件評価チェックリスト',
        category: 'テンプレート',
        price: 2980,
        purchaseDate: '2026-01-20',
        format: 'PDF',
        downloadUrl: '#',
    },
]

export default function ProductsPurchaseHistoryPage() {
    const [sortBy, setSortBy] = useState('newest')

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/products" className="inline-flex items-center text-sm text-slate-500 hover:text-amber-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        物販に戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">購入履歴</h1>
                    <p className="text-sm text-slate-600 mt-1">購入した商品の一覧とダウンロード</p>
                </div>

                {/* Filter */}
                <div className="px-4 pb-4">
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-full h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">購入日が新しい順</SelectItem>
                            <SelectItem value="oldest">購入日が古い順</SelectItem>
                            <SelectItem value="price-high">価格が高い順</SelectItem>
                            <SelectItem value="price-low">価格が安い順</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Purchase List */}
            <div className="p-4 space-y-4 max-w-4xl mx-auto">
                {/* Stats */}
                <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-slate-900">{purchases.length}</p>
                                <p className="text-xs text-slate-600 mt-1">購入商品</p>
                            </div>
                            <Package className="h-8 w-8 text-amber-500" />
                        </div>
                    </CardContent>
                </Card>

                {/* Purchase Cards */}
                {purchases.map((purchase) => (
                    <Card key={purchase.id} className="border-slate-200 shadow-md hover:shadow-lg transition-all duration-300">
                        <CardContent className="p-5">
                            <div className="flex gap-4">
                                {/* Icon */}
                                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-3xl">
                                    {purchase.format === 'PDF' ? '📄' : '📊'}
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1 min-w-0 pr-2">
                                            <Badge variant="outline" className="mb-2 text-xs font-bold border-amber-200 text-amber-700 bg-amber-50">
                                                {purchase.category}
                                            </Badge>
                                            <h3 className="font-bold text-slate-900 mb-1 leading-tight">
                                                {purchase.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 font-mono mb-2">
                                                注文番号: {purchase.orderId}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Footer */}
                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                        <div>
                                            <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                                                <Calendar className="h-3 w-3" />
                                                購入日: {purchase.purchaseDate}
                                            </div>
                                            <div className="text-base font-bold text-slate-900">
                                                ¥{purchase.price.toLocaleString()}
                                            </div>
                                        </div>
                                        <Button 
                                            size="sm"
                                            className="h-9 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold gap-1"
                                        >
                                            <Download className="h-3 w-3" />
                                            ダウンロード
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
