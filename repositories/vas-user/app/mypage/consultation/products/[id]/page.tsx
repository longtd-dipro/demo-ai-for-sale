'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, ShoppingCart, Star, Download, FileText, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function ProductDetailPage() {
    const params = useParams()
    const [cartCount, setCartCount] = useState(2)

    // Mock data
    const product = {
        id: params.id,
        title: '不動産投資完全ガイドブック',
        description: '初心者からベテランまで必読の完全ガイド（PDF版）',
        fullDescription: `このガイドブックは、不動産投資の基礎から実践まで、網羅的に解説した決定版です。

実際の成功事例と失敗事例を交えながら、物件選定、資金計画、融資戦略、運用ノウハウまで、投資家が知っておくべき全てを詰め込みました。

著者は20年以上の不動産投資経験を持ち、自身も50戸以上の物件を運用する現役投資家です。`,
        price: 4980,
        originalPrice: 6980,
        rating: 4.7,
        reviewCount: 156,
        category: '電子書籍',
        format: 'PDF',
        pages: 120,
        fileSize: '15MB',
        lastUpdated: '2026年1月',
        contents: [
            {
                chapter: '第1章：不動産投資の基本',
                topics: ['不動産投資とは', '投資のメリット・デメリット', 'リスク管理の基本'],
            },
            {
                chapter: '第2章：物件選定の実践',
                topics: ['立地の見極め方', '利回り計算', '現地調査のポイント'],
            },
            {
                chapter: '第3章：資金計画と融資',
                topics: ['自己資金の準備', '融資の基礎知識', '返済計画'],
            },
            {
                chapter: '第4章：運用ノウハウ',
                topics: ['入居者募集', '管理会社の選び方', '収支管理'],
            },
        ],
        features: [
            '実践的な物件選定ノウハウ',
            '50の成功・失敗事例',
            '使えるチェックリスト付き',
            '最新の税制対応',
            '永久アップデート保証',
        ],
        reviews: [
            {
                name: '山田 太郎',
                rating: 5,
                date: '2026-01-20',
                comment: '初心者にもわかりやすく、実践的な内容でした。このガイドのおかげで初めての物件購入ができました。',
            },
            {
                name: '佐藤 花子',
                rating: 4,
                date: '2026-01-15',
                comment: '基礎から応用まで網羅的。特にチェックリストが役立ちました。',
            },
        ],
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50 pb-32">
            {/* Mobile Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4 flex items-center justify-between">
                    <Link href="/mypage/consultation/products" className="inline-flex items-center text-sm text-slate-500 hover:text-amber-600 transition-colors font-medium">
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
            </div>

            {/* Product Header */}
            <div className="bg-gradient-to-br from-amber-600 to-amber-700 text-white p-6">
                <Badge className="mb-3 bg-white text-amber-600 font-bold">
                    {product.category}
                </Badge>
                <h1 className="text-2xl font-bold mb-3 leading-tight">{product.title}</h1>
                <p className="text-amber-100 mb-4 leading-relaxed">{product.description}</p>
                
                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                        <span className="font-bold">{product.rating}</span>
                        <span className="text-amber-200">({product.reviewCount}件)</span>
                    </div>
                    <div className="text-amber-100">
                        <FileText className="h-4 w-4 inline mr-1" />
                        {product.format} • {product.pages}ページ
                    </div>
                    <div className="text-amber-100">
                        <Download className="h-4 w-4 inline mr-1" />
                        {product.fileSize}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-4xl mx-auto">
                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="w-full grid grid-cols-3 mb-6">
                        <TabsTrigger value="overview">概要</TabsTrigger>
                        <TabsTrigger value="contents">目次</TabsTrigger>
                        <TabsTrigger value="reviews">レビュー</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-4">
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-3">商品概要</h3>
                                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                    {product.fullDescription}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-4">この商品の特徴</h3>
                                <div className="space-y-2">
                                    {product.features.map((feature, idx) => (
                                        <div key={idx} className="flex gap-2 items-start">
                                            <Check className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-slate-700">{feature}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Contents Tab */}
                    <TabsContent value="contents" className="space-y-4">
                        {product.contents.map((section, idx) => (
                            <Card key={idx} className="border-slate-200 shadow-sm">
                                <CardContent className="p-6">
                                    <h3 className="text-base font-bold text-slate-900 mb-4">{section.chapter}</h3>
                                    <div className="space-y-2">
                                        {section.topics.map((topic, topicIdx) => (
                                            <div key={topicIdx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                                <FileText className="h-4 w-4 text-slate-400" />
                                                <p className="text-sm text-slate-700">{topic}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>

                    {/* Reviews Tab */}
                    <TabsContent value="reviews" className="space-y-4">
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <div className="flex items-center gap-6 mb-6 pb-6 border-b border-slate-100">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-slate-900">{product.rating}</div>
                                        <div className="flex items-center justify-center gap-1 mt-2">
                                            {[1,2,3,4,5].map((star) => (
                                                <Star key={star} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                            ))}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">{product.reviewCount}件のレビュー</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {product.reviews.map((review, idx) => (
                                        <div key={idx} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <p className="font-bold text-slate-900 text-sm">{review.name}</p>
                                                <p className="text-xs text-slate-500">{review.date}</p>
                                            </div>
                                            <div className="flex items-center gap-1 mb-2">
                                                {[1,2,3,4,5].map((star) => (
                                                    <Star 
                                                        key={star} 
                                                        className={`h-3 w-3 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} 
                                                    />
                                                ))}
                                            </div>
                                            <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Fixed Bottom Actions */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg p-4">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-bold text-slate-900">
                                    ¥{product.price.toLocaleString()}
                                </span>
                                {product.originalPrice && (
                                    <span className="text-sm text-slate-400 line-through">
                                        ¥{product.originalPrice.toLocaleString()}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-emerald-600 font-medium">
                                {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Button 
                            variant="outline"
                            className="h-12 font-bold border-amber-600 text-amber-600 hover:bg-amber-50"
                            onClick={() => setCartCount(prev => prev + 1)}
                        >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            カートに追加
                        </Button>
                        <Button 
                            className="h-12 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold"
                        >
                            今すぐ購入
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
