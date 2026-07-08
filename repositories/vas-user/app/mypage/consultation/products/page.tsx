'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShoppingCart, Star, Filter, Package, FileText, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

// Mock data
const products = [
    {
        id: 1,
        title: '不動産投資完全ガイドブック',
        description: '初心者からベテランまで必読の完全ガイド（PDF版）',
        price: 4980,
        originalPrice: 6980,
        rating: 4.7,
        reviews: 156,
        category: '電子書籍',
        type: 'digital',
        format: 'PDF',
        pages: 120,
        isNew: true,
    },
    {
        id: 2,
        title: 'CF分析エクセルツール',
        description: 'キャッシュフロー分析を自動化するエクセルテンプレート',
        price: 8900,
        originalPrice: null,
        rating: 4.9,
        reviews: 234,
        category: 'ツール',
        type: 'digital',
        format: 'Excel',
        isNew: false,
    },
    {
        id: 3,
        title: '物件評価チェックリスト',
        description: 'プロが使う物件評価シート（印刷可能PDF）',
        price: 2980,
        originalPrice: 3980,
        rating: 4.6,
        reviews: 89,
        category: 'テンプレート',
        type: 'digital',
        format: 'PDF',
        pages: 15,
        isNew: false,
    },
    {
        id: 4,
        title: '不動産投資成功事例集',
        description: '実際の成功事例50選を詳細解説',
        price: 5980,
        originalPrice: null,
        rating: 4.8,
        reviews: 178,
        category: '電子書籍',
        type: 'digital',
        format: 'PDF',
        pages: 200,
        isNew: true,
    },
]

export default function ProductsListPage() {
    const [cartCount, setCartCount] = useState(2)
    const [category, setCategory] = useState('all')
    const [sortBy, setSortBy] = useState('popular')
    const [activeTab, setActiveTab] = useState('all')

    const filteredProducts = products.filter(product => {
        if (activeTab === 'all') return true
        if (activeTab === 'ebook') return product.category === '電子書籍'
        if (activeTab === 'tool') return product.category === 'ツール'
        if (activeTab === 'template') return product.category === 'テンプレート'
        return true
    })

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 pb-24">
            {/* Mobile Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <div className="flex items-center justify-between mb-3">
                        <Link href="/mypage/consultation" className="inline-flex items-center text-sm text-slate-500 hover:text-amber-600 transition-colors font-medium">
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            戻る
                        </Link>
                        <Link href="/mypage/consultation/school/cart" className="relative">
                            <ShoppingCart className="h-6 w-6 text-slate-700" />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">物販</h1>
                    <p className="text-sm text-slate-600 mt-1">不動産投資に役立つ教材・ツール</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-4xl mx-auto">
                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                    <TabsList className="w-full grid grid-cols-4 mb-6">
                        <TabsTrigger value="all">すべて</TabsTrigger>
                        <TabsTrigger value="ebook">電子書籍</TabsTrigger>
                        <TabsTrigger value="tool">ツール</TabsTrigger>
                        <TabsTrigger value="template">テンプレート</TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* Sort */}
                <div className="mb-4">
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-full h-10 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="popular">人気順</SelectItem>
                            <SelectItem value="newest">新着順</SelectItem>
                            <SelectItem value="price-low">価格が安い順</SelectItem>
                            <SelectItem value="price-high">価格が高い順</SelectItem>
                            <SelectItem value="rating">評価が高い順</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Stats */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mb-4">
                    <p className="text-sm text-slate-600">
                        <span className="font-bold text-slate-900">{filteredProducts.length}</span> 件の商品が見つかりました
                    </p>
                </div>

                {/* Product Cards */}
                <div className="space-y-4">
                    {filteredProducts.map((product) => (
                        <Card key={product.id} className="border-slate-200 shadow-md hover:shadow-lg transition-all duration-300">
                            <CardContent className="p-5">
                                <div className="flex gap-4">
                                    {/* Icon */}
                                    <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-4xl">
                                        {product.type === 'digital' ? (
                                            product.format === 'PDF' ? '📄' : '📊'
                                        ) : '📦'}
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex-1 min-w-0 pr-2">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge variant="outline" className="text-xs font-bold border-amber-200 text-amber-700 bg-amber-50">
                                                        {product.category}
                                                    </Badge>
                                                    {product.isNew && (
                                                        <Badge className="text-xs font-bold bg-red-500 text-white">
                                                            NEW
                                                        </Badge>
                                                    )}
                                                </div>
                                                <h3 className="text-base font-bold text-slate-900 mb-1 leading-tight">
                                                    {product.title}
                                                </h3>
                                                <p className="text-sm text-slate-600 mb-2 leading-relaxed">
                                                    {product.description}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Meta Info */}
                                        <div className="flex items-center gap-4 mb-3 text-xs text-slate-500">
                                            <div className="flex items-center gap-1">
                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                <span className="font-bold text-slate-900">{product.rating}</span>
                                                <span>({product.reviews})</span>
                                            </div>
                                            {product.format && (
                                                <div className="flex items-center gap-1">
                                                    <FileText className="h-3 w-3" />
                                                    <span>{product.format}</span>
                                                </div>
                                            )}
                                            {product.pages && (
                                                <span>{product.pages}ページ</span>
                                            )}
                                        </div>

                                        {/* Price & Actions */}
                                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                            <div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-xl font-bold text-slate-900">
                                                        ¥{product.price.toLocaleString()}
                                                    </span>
                                                    {product.originalPrice && (
                                                        <span className="text-sm text-slate-400 line-through">
                                                            ¥{product.originalPrice.toLocaleString()}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button 
                                                    variant="outline" 
                                                    size="sm"
                                                    asChild
                                                    className="h-9 px-4 font-bold border-slate-300"
                                                >
                                                    <Link href={`/mypage/consultation/products/${product.id}`}>
                                                        詳細
                                                    </Link>
                                                </Button>
                                                <Button 
                                                    size="sm"
                                                    className="h-9 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold"
                                                    onClick={() => setCartCount(prev => prev + 1)}
                                                >
                                                    <ShoppingCart className="h-4 w-4 mr-1" />
                                                    追加
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    )
}
