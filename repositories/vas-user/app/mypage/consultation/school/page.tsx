'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShoppingCart, Star, Filter, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

// Mock data
const courses = [
    {
        id: 1,
        title: '不動産投資の基礎完全マスター',
        instructor: '田中 一郎',
        description: '初心者向けの不動産投資入門コース。物件選定から資金計画まで',
        price: 29800,
        originalPrice: 39800,
        rating: 4.8,
        reviews: 324,
        category: '基礎',
        thumbnail: '/api/placeholder/400/250',
        duration: '8時間',
        students: 1250,
        isNew: true,
    },
    {
        id: 2,
        title: '収益物件の見極め方実践編',
        instructor: '佐藤 美咲',
        description: '実際の物件を例に、収益物件の見極め方を徹底解説',
        price: 45000,
        originalPrice: null,
        rating: 4.9,
        reviews: 189,
        category: '応用',
        thumbnail: '/api/placeholder/400/250',
        duration: '12時間',
        students: 856,
        isNew: false,
    },
    {
        id: 3,
        title: 'キャッシュフロー最適化戦略',
        instructor: '鈴木 健太',
        description: 'CF改善の具体的手法とリスクマネジメント',
        price: 38000,
        originalPrice: 48000,
        rating: 4.7,
        reviews: 412,
        category: '中級',
        thumbnail: '/api/placeholder/400/250',
        duration: '10時間',
        students: 932,
        isNew: false,
    },
    {
        id: 4,
        title: '税務対策と節税スキーム',
        instructor: '山本 花子',
        description: '不動産投資における税務の基本から応用まで',
        price: 52000,
        originalPrice: null,
        rating: 4.9,
        reviews: 278,
        category: '上級',
        thumbnail: '/api/placeholder/400/250',
        duration: '15時間',
        students: 645,
        isNew: true,
    },
]

export default function SchoolListPage() {
    const [cartCount, setCartCount] = useState(2)
    const [category, setCategory] = useState('all')
    const [sortBy, setSortBy] = useState('popular')

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Mobile Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <div className="flex items-center justify-between mb-3">
                        <Link href="/mypage/consultation" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium">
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
                    <h1 className="text-2xl font-bold text-slate-900">スクール</h1>
                    <p className="text-sm text-slate-600 mt-1">不動産投資を学べるオンライン講座</p>
                </div>

                {/* Filters */}
                <div className="px-4 pb-4 flex gap-2">
                    <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger className="w-[140px] h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">すべて</SelectItem>
                            <SelectItem value="基礎">基礎</SelectItem>
                            <SelectItem value="中級">中級</SelectItem>
                            <SelectItem value="応用">応用</SelectItem>
                            <SelectItem value="上級">上級</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="flex-1 h-9 text-sm">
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
            </div>

            {/* Course List */}
            <div className="p-4 space-y-4 max-w-4xl mx-auto">
                {/* Quick Stats */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <p className="text-sm text-slate-600">
                        <span className="font-bold text-slate-900">{courses.length}</span> 件のコースが見つかりました
                    </p>
                </div>

                {/* Course Cards */}
                {courses.map((course) => (
                    <Card key={course.id} className="border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <CardContent className="p-0">
                            {/* Thumbnail */}
                            <div className="relative">
                                <div className="aspect-video bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold mb-2">📚</div>
                                        <p className="text-sm opacity-90">{course.duration}</p>
                                    </div>
                                </div>
                                {course.isNew && (
                                    <Badge className="absolute top-3 right-3 bg-red-500 text-white font-bold">
                                        NEW
                                    </Badge>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                {/* Category */}
                                <Badge variant="outline" className="mb-2 text-xs font-bold border-blue-200 text-blue-600 bg-blue-50">
                                    {course.category}
                                </Badge>

                                {/* Title */}
                                <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight">
                                    {course.title}
                                </h3>

                                {/* Instructor */}
                                <p className="text-sm text-slate-600 mb-2">講師: {course.instructor}</p>

                                {/* Description */}
                                <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                                    {course.description}
                                </p>

                                {/* Rating & Students */}
                                <div className="flex items-center gap-4 mb-3 text-sm">
                                    <div className="flex items-center gap-1">
                                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                        <span className="font-bold text-slate-900">{course.rating}</span>
                                        <span className="text-slate-500">({course.reviews})</span>
                                    </div>
                                    <div className="text-slate-500">
                                        {course.students.toLocaleString()}人が受講中
                                    </div>
                                </div>

                                {/* Price & Actions */}
                                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                    <div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-2xl font-bold text-slate-900">
                                                ¥{course.price.toLocaleString()}
                                            </span>
                                            {course.originalPrice && (
                                                <span className="text-sm text-slate-400 line-through">
                                                    ¥{course.originalPrice.toLocaleString()}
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
                                            <Link href={`/mypage/consultation/school/${course.id}`}>
                                                詳細
                                            </Link>
                                        </Button>
                                        <Button 
                                            size="sm"
                                            className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                                            onClick={() => setCartCount(prev => prev + 1)}
                                        >
                                            <ShoppingCart className="h-4 w-4 mr-1" />
                                            追加
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Bottom Navigation Placeholder */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg">
                <div className="grid grid-cols-5 h-16">
                    {['ホーム', '個別相談', '新着', 'リスト', 'マイページ'].map((label, idx) => (
                        <button
                            key={idx}
                            className={cn(
                                "flex flex-col items-center justify-center text-xs",
                                idx === 1 ? "text-blue-600 font-bold" : "text-slate-400"
                            )}
                        >
                            <div className="w-6 h-6 mb-1" />
                            {label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
