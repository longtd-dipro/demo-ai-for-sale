'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, TrendingUp, Building2, DollarSign, LifeBuoy, ChevronRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const categories = [
    {
        id: 'asset-formation',
        title: '資産形成相談',
        description: '長期的な資産形成プランの策定と運用アドバイス',
        icon: TrendingUp,
        color: 'from-blue-500 to-blue-600',
        bgColor: 'bg-blue-50',
        iconColor: 'text-blue-600',
        features: ['ポートフォリオ設計', 'リスク分析', '目標設定サポート'],
    },
    {
        id: 'real-estate',
        title: '不動産投資相談',
        description: '物件選定から運用まで不動産投資のトータルサポート',
        icon: Building2,
        color: 'from-emerald-500 to-emerald-600',
        bgColor: 'bg-emerald-50',
        iconColor: 'text-emerald-600',
        features: ['物件評価', '融資戦略', '収益最適化'],
    },
    {
        id: 'cashflow',
        title: 'キャッシュフロー相談',
        description: '家計・事業のキャッシュフロー改善と最適化',
        icon: DollarSign,
        color: 'from-amber-500 to-amber-600',
        bgColor: 'bg-amber-50',
        iconColor: 'text-amber-600',
        features: ['CF分析', '節税対策', '資金繰り改善'],
    },
    {
        id: 'life-plan',
        title: 'ライフプラン相談',
        description: '人生設計に合わせた総合的なファイナンシャルプランニング',
        icon: LifeBuoy,
        color: 'from-violet-500 to-violet-600',
        bgColor: 'bg-violet-50',
        iconColor: 'text-violet-600',
        features: ['ライフイベント設計', '教育資金計画', '老後資金準備'],
    },
]

function CategorySelectionContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const advisor = searchParams.get('advisor')
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

    const handleNext = () => {
        if (selectedCategory) {
            const params = new URLSearchParams({ category: selectedCategory })
            if (advisor) params.set('advisor', advisor)
            router.push(`/mypage/consultation/coaching/session-plan?${params.toString()}`)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/coaching/advisor" className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">コーチング予約</h1>
                    <p className="text-sm text-slate-600 mt-1">Step 2: 相談テーマを選択</p>
                </div>
            </div>

            {/* Progress Indicator */}
            <div className="bg-white border-b border-slate-200 px-4 py-3">
                <div className="max-w-4xl mx-auto flex justify-center">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">
                                <Check className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-600">アドバイザー</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">2</div>
                            <span className="text-sm font-bold text-emerald-600">相談テーマ</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">3</div>
                            <span className="text-sm text-slate-400">回数・時間</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">4</div>
                            <span className="text-sm text-slate-400">日時</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">5</div>
                            <span className="text-sm text-slate-400">アンケート</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-4xl mx-auto">
                <div className="mb-6 text-center">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">
                        どのような相談をご希望ですか？
                    </h2>
                    <p className="text-sm text-slate-600">
                        最適なアドバイザーをマッチングするため、相談内容を選択してください
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {categories.map((category) => {
                        const Icon = category.icon
                        const isSelected = selectedCategory === category.id

                        return (
                            <button
                                key={category.id}
                                onClick={() => setSelectedCategory(category.id)}
                                className={cn(
                                    "text-left transition-all duration-300",
                                    isSelected && "scale-[1.02]"
                                )}
                            >
                                <Card className={cn(
                                    "border-2 hover:shadow-lg transition-all duration-300 h-full",
                                    isSelected 
                                        ? "border-emerald-500 shadow-md" 
                                        : "border-slate-200 hover:border-emerald-200"
                                )}>
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className={`w-14 h-14 rounded-xl ${category.bgColor} flex items-center justify-center flex-shrink-0`}>
                                                <Icon className={`h-7 w-7 ${category.iconColor}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-lg font-bold text-slate-900 mb-2">
                                                    {category.title}
                                                </h3>
                                                <p className="text-sm text-slate-600 leading-relaxed">
                                                    {category.description}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            {category.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-sm">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                    <span className="text-slate-700">{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {isSelected && (
                                            <div className="mt-4 pt-4 border-t border-emerald-100">
                                                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                                                    <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center">
                                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </div>
                                                    選択中
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </button>
                        )
                    })}
                </div>

                {/* Action Button */}
                <div className="flex justify-center">
                    <Button 
                        onClick={handleNext}
                        disabled={!selectedCategory}
                        className={cn(
                            "h-14 px-16 font-bold text-base rounded-xl transition-all duration-300",
                            selectedCategory 
                                ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg shadow-emerald-200"
                                : "bg-slate-200 text-slate-400 cursor-not-allowed"
                        )}
                    >
                        次へ進む
                    </Button>
                </div>
            </div>
        </div>
    )
}

import { Suspense } from 'react'

export default function CategorySelectionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 pb-24"></div>}>
            <CategorySelectionContent />
        </Suspense>
    )
}
