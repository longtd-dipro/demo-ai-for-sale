'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Clock, Check, ChevronRight, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

interface Session {
    sessionNumber: number
    duration: 30 | 60 | 90 | null
    price: number
}

interface DurationOption {
    minutes: 30 | 60 | 90
    price: number
    label: string
    description: string
    recommended?: boolean
}

const DURATION_OPTIONS: DurationOption[] = [
    {
        minutes: 30,
        price: 10000,
        label: '30分',
        description: 'クイック相談',
    },
    {
        minutes: 60,
        price: 18000,
        label: '60分',
        description: '標準相談',
        recommended: true,
    },
    {
        minutes: 90,
        price: 25000,
        label: '90分',
        description: 'じっくり相談',
    },
]

const calculateDiscount = (sessionCount: number, totalPrice: number) => {
    let rate = 0
    if (sessionCount === 2) rate = 0.05 // 5% off
    else if (sessionCount === 3) rate = 0.10 // 10% off
    else if (sessionCount === 4) rate = 0.15 // 15% off

    const amount = Math.floor(totalPrice * rate)
    return { rate, amount }
}

function SessionPlanContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const category = searchParams.get('category')
    const advisor = searchParams.get('advisor')

    const [sessionCount, setSessionCount] = useState<number>(1)
    const [sessions, setSessions] = useState<Session[]>([
        { sessionNumber: 1, duration: null, price: 0 }
    ])

    const handleSessionCountChange = (count: number) => {
        setSessionCount(count)
        const newSessions: Session[] = []
        for (let i = 0; i < count; i++) {
            newSessions.push({
                sessionNumber: i + 1,
                duration: sessions[i]?.duration || null,
                price: sessions[i]?.price || 0,
            })
        }
        setSessions(newSessions)
    }

    const handleDurationChange = (sessionIndex: number, duration: 30 | 60 | 90) => {
        const option = DURATION_OPTIONS.find(opt => opt.minutes === duration)
        if (!option) return

        const newSessions = [...sessions]
        newSessions[sessionIndex] = {
            ...newSessions[sessionIndex],
            duration,
            price: option.price,
        }
        setSessions(newSessions)
    }

    const subtotalPrice = sessions.reduce((sum, session) => sum + session.price, 0)
    const discount = calculateDiscount(sessionCount, subtotalPrice)
    const totalPrice = subtotalPrice - discount.amount

    // Spec v3: 第1回のみ duration 必須。第2回以降は optional。
    const isAllSessionsSelected = sessions[0]?.duration != null

    const handleNext = () => {
        if (!isAllSessionsSelected) return

        const sessionPlanData = {
            sessionCount,
            sessions: sessions.map(s => ({
                sessionNumber: s.sessionNumber,
                duration: s.duration,
                price: s.price,
            })),
            subtotalPrice,
            discount: discount.amount > 0 ? discount : undefined,
            totalPrice,
        }

        const params = new URLSearchParams({
            category: category || '',
            advisor: advisor || '',
            sessionPlan: JSON.stringify(sessionPlanData),
        })

        router.push(`/mypage/consultation/coaching/calendar?${params.toString()}`)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link 
                        href={`/mypage/consultation/coaching/new?${new URLSearchParams({ ...(category && { category }), ...(advisor && { advisor }) }).toString()}`}
                        className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">コーチング予約</h1>
                    <p className="text-sm text-slate-600 mt-1">Step 3: 回数・時間を選択</p>
                </div>
            </div>

            {/* Progress Indicator */}
            <div className="bg-white border-b border-slate-200 px-4 py-3">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center gap-2 overflow-x-auto">
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm">
                                <Check className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-600 hidden sm:inline">アドバイザー</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm">
                                <Check className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-600 hidden sm:inline">相談テーマ</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">3</div>
                            <span className="text-sm font-bold text-emerald-600">回数・時間</span>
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
            <div className="p-4 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Session Count & Duration Selection */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Session Count */}
                        <Card className="border-slate-200 shadow-md">
                            <CardHeader>
                                <CardTitle>何回のセッションをご希望ですか？</CardTitle>
                                <CardDescription>複数回予約で割引が適用されます</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup 
                                    value={sessionCount.toString()} 
                                    onValueChange={(value) => handleSessionCountChange(parseInt(value))}
                                    className="grid grid-cols-2 md:grid-cols-4 gap-3"
                                >
                                    {[1, 2, 3, 4].map((count) => (
                                        <div key={count}>
                                            <RadioGroupItem value={count.toString()} id={`count-${count}`} className="peer sr-only" />
                                            <Label
                                                htmlFor={`count-${count}`}
                                                className={cn(
                                                    "flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all",
                                                    "peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50",
                                                    "hover:border-emerald-300"
                                                )}
                                            >
                                                <span className="text-2xl font-bold text-slate-900">{count}回</span>
                                                {count >= 2 && (
                                                    <Badge className="bg-amber-500 text-white text-xs">
                                                        {count === 2 ? '5%' : count === 3 ? '10%' : '15%'} OFF
                                                    </Badge>
                                                )}
                                            </Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </CardContent>
                        </Card>

                        {/* Duration Selection for Each Session */}
                        <div className="space-y-4">
                            {sessions.map((session, index) => (
                                <Card key={session.sessionNumber} className="border-slate-200 shadow-md">
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="text-lg">第{session.sessionNumber}回目のセッション</CardTitle>
                                            {session.duration && (
                                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xs text-slate-500 mb-2">
                                            {index === 0 ? '必須' : '任意（未選択の場合は後から設定）'}
                                        </p>
                                        <RadioGroup 
                                            value={session.duration?.toString() || ''} 
                                            onValueChange={(value) => handleDurationChange(index, parseInt(value) as 30 | 60 | 90)}
                                            className="space-y-3"
                                        >
                                            {DURATION_OPTIONS.map((option) => (
                                                <div key={option.minutes} className="relative">
                                                    <RadioGroupItem 
                                                        value={option.minutes.toString()} 
                                                        id={`session-${index}-${option.minutes}`} 
                                                        className="peer sr-only" 
                                                    />
                                                    <Label
                                                        htmlFor={`session-${index}-${option.minutes}`}
                                                        className={cn(
                                                            "flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all",
                                                            "peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50",
                                                            "hover:border-emerald-300"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <Clock className="h-5 w-5 text-slate-400" />
                                                            <div>
                                                                <div className="font-bold text-slate-900">{option.label}</div>
                                                                <div className="text-sm text-slate-600">{option.description}</div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {option.recommended && (
                                                                <Badge className="bg-amber-500 text-white text-xs">おすすめ</Badge>
                                                            )}
                                                            <span className="font-bold text-emerald-600">
                                                                ¥{option.price.toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {/* Info Box */}
                        <Card className="border-blue-200 bg-blue-50">
                            <CardContent className="p-4">
                                <p className="text-sm text-blue-900 leading-relaxed">
                                    💡 <span className="font-bold">ポイント：</span> 初めての方は60分プランがおすすめです。複数回予約で割引が適用されます。
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Summary */}
                    <div className="space-y-6">
                        <Card className="border-emerald-200 bg-emerald-50/50 shadow-md sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-lg">選択内容</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                                    <span className="text-sm text-slate-600">セッション回数</span>
                                    <span className="font-bold text-slate-900">{sessionCount}回</span>
                                </div>

                                <div className="space-y-2">
                                    {sessions.map((session) => (
                                        <div key={session.sessionNumber} className="flex justify-between items-center text-sm">
                                            <span className="text-slate-600">第{session.sessionNumber}回</span>
                                            <span className={cn(
                                                "font-medium",
                                                session.duration ? "text-slate-900" : "text-slate-400"
                                            )}>
                                                {session.duration ? `${session.duration}分 - ¥${session.price.toLocaleString()}` : '未選択'}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <Separator className="bg-emerald-200" />

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-600">小計</span>
                                        <span className="font-medium text-slate-900">¥{subtotalPrice.toLocaleString()}</span>
                                    </div>

                                    {discount.amount > 0 && (
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-green-600">割引 ({Math.floor(discount.rate * 100)}% OFF)</span>
                                            <span className="font-bold text-green-600">-¥{discount.amount.toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>

                                <Separator className="bg-emerald-200" />

                                <div className="flex justify-between items-center py-2">
                                    <span className="font-bold text-slate-900">合計金額</span>
                                    <span className="text-2xl font-bold text-emerald-600">
                                        ¥{totalPrice.toLocaleString()}
                                    </span>
                                </div>

                                <p className="text-xs text-slate-500 text-center">税込価格</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Action Button */}
                <div className="mt-8 flex justify-center">
                    <Button 
                        onClick={handleNext}
                        disabled={!isAllSessionsSelected}
                        className={cn(
                            "h-14 px-16 font-bold text-base rounded-xl transition-all duration-300",
                            isAllSessionsSelected 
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

export default function SessionPlanPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24"></div>}>
            <SessionPlanContent />
        </Suspense>
    )
}
