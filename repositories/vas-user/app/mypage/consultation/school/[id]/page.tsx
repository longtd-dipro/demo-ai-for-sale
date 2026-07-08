'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, ShoppingCart, Star, Play, FileText, CheckCircle2, Users, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function CourseDetailPage() {
    const params = useParams()
    const [cartCount, setCartCount] = useState(2)

    // Mock data
    const course = {
        id: params.id,
        title: '不動産投資の基礎完全マスター',
        instructor: '田中 一郎',
        description: '初心者向けの不動産投資入門コース。物件選定から資金計画まで、実践的なノウハウを体系的に学べます。',
        fullDescription: `このコースでは、不動産投資の基礎から応用まで、実践的なスキルを身につけることができます。
        
不動産投資を始めたいけど何から手をつけていいかわからない方、すでに物件を持っているけど収益改善したい方、どちらにも最適な内容となっています。

講師の田中一郎は、20年以上の不動産投資経験を持ち、自身も50戸以上の物件を運用しています。`,
        price: 29800,
        originalPrice: 39800,
        rating: 4.8,
        reviewCount: 324,
        category: '基礎',
        duration: '8時間',
        students: 1250,
        lastUpdated: '2026年1月',
        curriculum: [
            {
                section: 'セクション1: 不動産投資の基本',
                lessons: [
                    { title: 'なぜ不動産投資なのか', duration: '15分', preview: true },
                    { title: '不動産投資の種類と特徴', duration: '22分', preview: false },
                    { title: 'リスクとリターンの考え方', duration: '18分', preview: false },
                ]
            },
            {
                section: 'セクション2: 物件選定の基準',
                lessons: [
                    { title: '立地の見極め方', duration: '25分', preview: false },
                    { title: '利回り計算の実践', duration: '30分', preview: true },
                    { title: '現地調査のポイント', duration: '28分', preview: false },
                ]
            },
            {
                section: 'セクション3: 資金計画と融資',
                lessons: [
                    { title: '自己資金の準備', duration: '20分', preview: false },
                    { title: '融資の基礎知識', duration: '35分', preview: false },
                    { title: '返済計画の立て方', duration: '25分', preview: false },
                ]
            },
        ],
        benefits: [
            '不動産投資の基礎知識を体系的に習得',
            '物件選定の具体的な基準を理解',
            '資金計画と融資の実践的なノウハウ',
            'リスク管理の考え方を習得',
            '実際の物件事例を用いた解説',
            '講師への質問が可能',
        ],
        reviews: [
            {
                name: '山田 太郎',
                rating: 5,
                date: '2026-01-15',
                comment: '非常にわかりやすく、実践的な内容でした。特に物件選定の基準が具体的で参考になりました。',
            },
            {
                name: '佐藤 花子',
                rating: 4,
                date: '2026-01-10',
                comment: '初心者にもわかりやすい内容です。もう少し応用編も欲しかったですが、基礎固めには最適です。',
            },
        ],
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-32">
            {/* Mobile Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4 flex items-center justify-between">
                    <Link href="/mypage/consultation/school" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium">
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

            {/* Course Header */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6">
                <Badge className="mb-3 bg-white text-blue-600 font-bold">
                    {course.category}
                </Badge>
                <h1 className="text-2xl font-bold mb-3 leading-tight">{course.title}</h1>
                <p className="text-blue-100 mb-4 leading-relaxed">{course.description}</p>
                
                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                        <span className="font-bold">{course.rating}</span>
                        <span className="text-blue-200">({course.reviewCount}件)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-100">
                        <Users className="h-4 w-4" />
                        {course.students.toLocaleString()}人受講中
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-100">
                        <Clock className="h-4 w-4" />
                        {course.duration}
                    </div>
                </div>

                {/* Instructor */}
                <div className="mt-4 pt-4 border-t border-blue-500">
                    <p className="text-sm text-blue-200">講師</p>
                    <p className="font-bold">{course.instructor}</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-4xl mx-auto">
                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="w-full grid grid-cols-3 mb-6">
                        <TabsTrigger value="overview">概要</TabsTrigger>
                        <TabsTrigger value="curriculum">カリキュラム</TabsTrigger>
                        <TabsTrigger value="reviews">レビュー</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-4">
                        {/* Description */}
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-3">コース概要</h3>
                                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                    {course.fullDescription}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Benefits */}
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h3 className="text-lg font-bold text-slate-900 mb-4">このコースで学べること</h3>
                                <div className="space-y-2">
                                    {course.benefits.map((benefit, idx) => (
                                        <div key={idx} className="flex gap-2 items-start">
                                            <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-slate-700">{benefit}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Curriculum Tab */}
                    <TabsContent value="curriculum" className="space-y-4">
                        {course.curriculum.map((section, idx) => (
                            <Card key={idx} className="border-slate-200 shadow-sm">
                                <CardContent className="p-6">
                                    <h3 className="text-base font-bold text-slate-900 mb-4">{section.section}</h3>
                                    <div className="space-y-2">
                                        {section.lessons.map((lesson, lessonIdx) => (
                                            <div key={lessonIdx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <Play className="h-4 w-4 text-slate-400" />
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-900">{lesson.title}</p>
                                                        {lesson.preview && (
                                                            <Badge variant="outline" className="text-xs mt-1 border-blue-200 text-blue-600">
                                                                プレビュー可
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="text-xs text-slate-500 font-medium">{lesson.duration}</span>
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
                                        <div className="text-4xl font-bold text-slate-900">{course.rating}</div>
                                        <div className="flex items-center justify-center gap-1 mt-2">
                                            {[1,2,3,4,5].map((star) => (
                                                <Star key={star} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                            ))}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">{course.reviewCount}件のレビュー</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {course.reviews.map((review, idx) => (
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
                                    ¥{course.price.toLocaleString()}
                                </span>
                                {course.originalPrice && (
                                    <span className="text-sm text-slate-400 line-through">
                                        ¥{course.originalPrice.toLocaleString()}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-emerald-600 font-medium">
                                {Math.round((1 - course.price / course.originalPrice) * 100)}% OFF
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Button 
                            variant="outline"
                            className="h-12 font-bold border-blue-600 text-blue-600 hover:bg-blue-50"
                            onClick={() => setCartCount(prev => prev + 1)}
                        >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            カートに追加
                        </Button>
                        <Button 
                            className="h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold"
                        >
                            今すぐ購入
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
