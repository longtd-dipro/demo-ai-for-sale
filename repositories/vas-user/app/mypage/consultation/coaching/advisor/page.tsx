'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Star, Award, CheckCircle2, Check, ChevronRight, Briefcase, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

type Advisor = {
    id: string
    name: string
    avatar: string
    title: string
    experience: string
    specialization: string[]
    rating: number
    reviews: number
    achievements: string[]
    description: string
    availability: string
    priceMultiplier: number
    portfolioMessage?: string
    careerHighlights?: string[]
}

const advisors: Advisor[] = [
    {
        id: 'tanaka',
        name: '田中 一郎',
        avatar: '👨‍💼',
        title: 'シニアアドバイザー',
        experience: '20年以上',
        specialization: ['資産形成', '不動産投資', 'ポートフォリオ設計'],
        rating: 4.9,
        reviews: 234,
        achievements: ['CFP認定', '宅建士', '不動産鑑定士'],
        description: '大手金融機関で20年以上の経験。資産形成から不動産投資まで幅広くサポートします。',
        availability: 'high',
        priceMultiplier: 1.0,
        portfolioMessage: 'お客様一人ひとりのライフステージに合わせた資産形成プランをご提案します。長年の経験で培った知見を、わかりやすくお伝えすることを心がけています。',
        careerHighlights: ['大手信託銀行にて資産運用部門 15年', '独立後ファイナンシャルアドバイザー 5年', '累計相談件数 2,000件超'],
    },
    {
        id: 'sato',
        name: '佐藤 美咲',
        avatar: '👩‍💼',
        title: 'エキスパートアドバイザー',
        experience: '15年',
        specialization: ['不動産投資', 'CF最適化', 'リスク管理'],
        rating: 4.8,
        reviews: 189,
        achievements: ['FP1級', '宅建士', 'MBA'],
        description: '不動産投資のスペシャリスト。収益物件の見極めに定評があります。',
        availability: 'medium',
        priceMultiplier: 1.0,
        portfolioMessage: '不動産投資は「見極め」がすべて。数多くの物件分析から得たノウハウで、リスクを抑えながら収益性の高い選択をお手伝いします。',
        careerHighlights: ['不動産デベロッパー 企画・開発 8年', '不動産投資アドバイザー 7年', 'セミナー登壇 年50回以上'],
    },
    {
        id: 'suzuki',
        name: '鈴木 健太',
        avatar: '👨‍💼',
        title: 'アドバイザー',
        experience: '10年',
        specialization: ['キャッシュフロー', '税務対策', '資金計画'],
        rating: 4.7,
        reviews: 156,
        achievements: ['税理士', 'FP2級'],
        description: 'キャッシュフロー改善と税務対策のエキスパート。実践的なアドバイスを提供します。',
        availability: 'high',
        priceMultiplier: 1.0,
        portfolioMessage: 'キャッシュフローと税務は表裏一体。事業・家計の両面から「今できる最善」をご提案します。',
        careerHighlights: ['税理士法人 法人担当 6年', '独立 個人・法人コンサル 4年', 'メディア執筆・監修 多数'],
    },
    {
        id: 'yamamoto',
        name: '山本 花子',
        avatar: '👩‍💼',
        title: 'トップアドバイザー',
        experience: '25年以上',
        specialization: ['ライフプラン', '相続対策', '資産承継'],
        rating: 5.0,
        reviews: 312,
        achievements: ['CFP認定', '相続診断士', '税理士'],
        description: 'ライフプラン設計の第一人者。長期的な視点でのアドバイスに定評があります。',
        availability: 'low',
        priceMultiplier: 1.2,
        portfolioMessage: '人生100年時代、資産形成と承継はセットで考える時代です。ご家族の未来を一緒に設計していきましょう。',
        careerHighlights: ['銀行 資産相談 12年', '独立FP・相続専門 13年', '著書・テレビ出演 多数'],
    },
]

function AdvisorSelectionContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [selectedAdvisor, setSelectedAdvisor] = useState<string | null>(null)
    const [detailAdvisor, setDetailAdvisor] = useState<Advisor | null>(null)

    const handleNext = () => {
        if (selectedAdvisor) {
            router.push(`/mypage/consultation/coaching/new?advisor=${selectedAdvisor}`)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/coaching" className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">コーチング予約</h1>
                    <p className="text-sm text-slate-600 mt-1">Step 1: アドバイザーを選択</p>
                </div>
            </div>

            {/* Progress Indicator */}
            <div className="bg-white border-b border-slate-200 px-4 py-3">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-2 overflow-x-auto">
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">
                                1
                            </div>
                            <span className="text-sm font-bold text-emerald-600">アドバイザー</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">2</div>
                            <span className="text-sm text-slate-400 hidden sm:inline">相談テーマ</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">3</div>
                            <span className="text-sm text-slate-400 hidden sm:inline">回数・時間</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">4</div>
                            <span className="text-sm text-slate-400 hidden sm:inline">日時</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center text-sm font-bold">5</div>
                            <span className="text-sm text-slate-400 hidden sm:inline">アンケート</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-4xl mx-auto">
                <div className="mb-6 text-center">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">
                        担当アドバイザーをお選びください
                    </h2>
                    <p className="text-sm text-slate-600">
                        専門性と経験から最適なアドバイザーを選択してください
                    </p>
                </div>

                <div className="space-y-4 mb-8">
                    {advisors.map((advisor) => {
                        const isSelected = selectedAdvisor === advisor.id

                        return (
                            <div
                                key={advisor.id}
                                className={cn(
                                    "w-full text-left transition-all duration-300",
                                    isSelected && "scale-[1.01]"
                                )}
                            >
                                <Card
                                    onClick={() => setSelectedAdvisor(advisor.id)}
                                    className={cn(
                                        "border-2 hover:shadow-lg transition-all duration-300 cursor-pointer",
                                        isSelected 
                                            ? "border-emerald-500 shadow-md" 
                                            : "border-slate-200 hover:border-emerald-200"
                                    )}
                                >
                                    <CardContent className="p-6">
                                        <div className="flex gap-4">
                                            {/* Avatar */}
                                            <div className="relative flex-shrink-0">
                                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-4xl">
                                                    {advisor.avatar}
                                                </div>
                                                {advisor.availability === 'high' && (
                                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                                                        <div className="w-2 h-2 bg-white rounded-full" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Details */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <h3 className="text-lg font-bold text-slate-900 mb-1">
                                                            {advisor.name}
                                                        </h3>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <Badge variant="outline" className="text-xs font-bold border-emerald-200 text-emerald-700 bg-emerald-50">
                                                                {advisor.title}
                                                            </Badge>
                                                            <span className="text-xs text-slate-500">
                                                                経験 {advisor.experience}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-shrink-0">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 px-3 text-xs font-bold border-slate-300 hover:bg-emerald-50 hover:border-emerald-300"
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                setDetailAdvisor(advisor)
                                                            }}
                                                        >
                                                            詳細
                                                        </Button>
                                                        <div className="flex items-center gap-1">
                                                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                                            <span className="font-bold text-slate-900">{advisor.rating}</span>
                                                            <span className="text-xs text-slate-500">({advisor.reviews})</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <p className="text-sm text-slate-600 mb-3 leading-relaxed">
                                                    {advisor.description}
                                                </p>

                                                {/* Specialization */}
                                                <div className="mb-3">
                                                    <p className="text-xs font-bold text-slate-700 mb-2">専門分野</p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {advisor.specialization.map((spec, idx) => (
                                                            <Badge key={idx} variant="secondary" className="text-xs">
                                                                {spec}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Achievements */}
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {advisor.achievements.map((achievement, idx) => (
                                                        <div key={idx} className="flex items-center gap-1 text-xs text-slate-600">
                                                            <Award className="h-3 w-3 text-amber-500" />
                                                            {achievement}
                                                        </div>
                                                    ))}
                                                </div>

                                                {isSelected && (
                                                    <div className="mt-4 pt-4 border-t border-emerald-100">
                                                        <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                                                            <CheckCircle2 className="h-5 w-5" />
                                                            選択中
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )
                    })}
                </div>

                {/* Advisor Detail Portfolio Popup */}
                <Dialog open={!!detailAdvisor} onOpenChange={(open) => !open && setDetailAdvisor(null)}>
                    <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto p-0 gap-0">
                        {detailAdvisor && (
                            <>
                                <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 px-6 pt-6 pb-8 rounded-t-lg">
                                    <DialogHeader className="space-y-4 text-white border-0 pb-0">
                                        <div className="flex items-start gap-4">
                                            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl flex-shrink-0">
                                                {detailAdvisor.avatar}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <DialogTitle className="text-xl font-bold text-white">
                                                    {detailAdvisor.name}
                                                </DialogTitle>
                                                <p className="text-emerald-100 text-sm mt-1">{detailAdvisor.title}</p>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                                                    <span className="font-bold text-white">{detailAdvisor.rating}</span>
                                                    <span className="text-emerald-100 text-sm">({detailAdvisor.reviews}件の評価)</span>
                                                    <span className="text-emerald-200 text-sm">・ 経験 {detailAdvisor.experience}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </DialogHeader>
                                </div>
                                <div className="px-6 py-5 space-y-5">
                                    {detailAdvisor.portfolioMessage && (
                                        <div className="flex gap-3">
                                            <MessageSquare className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">アドバイザーからのメッセージ</p>
                                                <p className="text-sm text-slate-700 leading-relaxed">{detailAdvisor.portfolioMessage}</p>
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Briefcase className="h-4 w-4 text-emerald-600" />
                                            経歴・実績
                                        </p>
                                        <ul className="space-y-2">
                                            {(detailAdvisor.careerHighlights || []).map((item, idx) => (
                                                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">専門分野</p>
                                        <div className="flex flex-wrap gap-2">
                                            {detailAdvisor.specialization.map((spec, idx) => (
                                                <Badge key={idx} variant="secondary" className="text-xs">
                                                    {spec}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">資格・認定</p>
                                        <div className="flex flex-wrap gap-2">
                                            {detailAdvisor.achievements.map((achievement, idx) => (
                                                <div key={idx} className="flex items-center gap-1.5 text-sm text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg">
                                                    <Award className="h-4 w-4 text-amber-500" />
                                                    {achievement}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <Button
                                            className="w-full bg-emerald-600 hover:bg-emerald-700"
                                            onClick={() => {
                                                setSelectedAdvisor(detailAdvisor.id)
                                                setDetailAdvisor(null)
                                            }}
                                        >
                                            このアドバイザーを選択する
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Info Box */}
                <Card className="border-blue-200 bg-blue-50 mb-6">
                    <CardContent className="p-4">
                        <p className="text-sm text-blue-900 leading-relaxed">
                            💡 <span className="font-bold">ポイント：</span> アドバイザーはご相談内容に応じて最適な方を自動的にマッチングすることも可能です。
                        </p>
                    </CardContent>
                </Card>

                {/* Action Button */}
                <div className="flex justify-center">
                    <Button 
                        onClick={handleNext}
                        disabled={!selectedAdvisor}
                        className={cn(
                            "h-14 px-16 font-bold text-base rounded-xl transition-all duration-300",
                            selectedAdvisor 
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

export default function AdvisorSelectionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 pb-24"></div>}>
            <AdvisorSelectionContent />
        </Suspense>
    )
}
