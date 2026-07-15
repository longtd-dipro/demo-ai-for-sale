'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ChevronLeft, ChevronRight, Check, Calendar as CalendarIcon, Phone, Video, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

function CalendarSelectionContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const category = searchParams.get('category')
    const advisor = searchParams.get('advisor')
    const sessionPlanParam = searchParams.get('sessionPlan')
    const bookingDataParam = searchParams.get('bookingData')

    let sessionPlan: any = null
    let initialSchedules: Array<{ date: string | null; time: string | null; method: string }> = []
    if (bookingDataParam) {
        try {
            const b = JSON.parse(bookingDataParam)
            sessionPlan = b
            initialSchedules = (b.sessions || []).map((s: any) => ({
                date: s.scheduledDate || null,
                time: s.scheduledTime || null,
                method: s.method || 'zoom',
            }))
        } catch {
            sessionPlan = null
            initialSchedules = []
        }
    } else if (sessionPlanParam) {
        try {
            sessionPlan = JSON.parse(sessionPlanParam)
            initialSchedules = sessionPlan?.sessions?.map(() => ({ date: null, time: null, method: 'zoom' })) || []
        } catch {
            sessionPlan = null
            initialSchedules = []
        }
    }

    const [currentMonth, setCurrentMonth] = useState(new Date(2026, 1, 1)) // February 2026
    const [currentSessionIndex, setCurrentSessionIndex] = useState(0)
    const [sessionSchedules, setSessionSchedules] = useState<Array<{ date: string | null; time: string | null; method: string }>>(initialSchedules)

    // Mock available dates
    const availableDates = [10, 12, 13, 15, 17, 18, 20, 22, 24, 25, 27]

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear()
        const month = date.getMonth()
        const firstDay = new Date(year, month, 1).getDay()
        const daysInMonth = new Date(year, month + 1, 0).getDate()
        return { firstDay, daysInMonth }
    }

    const { firstDay, daysInMonth } = getDaysInMonth(currentMonth)

    const handlePrevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
    }

    const handleNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
    }

    const handleDateClick = (day: number) => {
        if (availableDates.includes(day)) {
            const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const newSchedules = [...sessionSchedules]
            newSchedules[currentSessionIndex] = {
                ...newSchedules[currentSessionIndex],
                date: dateStr,
                time: null // Reset time when date changes
            }
            setSessionSchedules(newSchedules)
        }
    }

    const handleTimeSelect = (time: string) => {
        const newSchedules = [...sessionSchedules]
        newSchedules[currentSessionIndex] = {
            ...newSchedules[currentSessionIndex],
            time
        }
        setSessionSchedules(newSchedules)
    }

    const handleMethodChange = (method: string) => {
        const newSchedules = [...sessionSchedules]
        newSchedules[currentSessionIndex] = {
            ...newSchedules[currentSessionIndex],
            method
        }
        setSessionSchedules(newSchedules)
    }

    const handleNext = () => {
        // Spec v3: 第1回のみ日時・方法必須。第2回以降は null で登録（日程未確定）
        const firstScheduled = sessionSchedules[0]?.date && sessionSchedules[0]?.time && sessionSchedules[0]?.method
        if (!firstScheduled) return

        const bookingData = {
            ...sessionPlan,
            sessions: sessionPlan.sessions.map((session: any, idx: number) => ({
                ...session,
                scheduledDate: sessionSchedules[idx]?.date ?? null,
                scheduledTime: sessionSchedules[idx]?.time ?? null,
                method: sessionSchedules[idx]?.method ?? null
            }))
        }

        const params = new URLSearchParams({
            category: category || '',
            advisor: advisor || '',
            bookingData: JSON.stringify(bookingData)
        })

        router.push(`/mypage/consultation/coaching/survey-submit?${params.toString()}`)
    }

    const currentSchedule = sessionSchedules[currentSessionIndex]
    const allScheduled = Boolean(sessionSchedules[0]?.date && sessionSchedules[0]?.time && sessionSchedules[0]?.method)

    const weekDays = ['月', '火', '水', '木', '金', '土', '日']
    const days = Array.from({ length: 42 }, (_, i) => {
        const day = i - firstDay + 1
        return day > 0 && day <= daysInMonth ? day : null
    })

    // Time slots based on duration
    const timeSlots = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href={`/mypage/consultation/coaching/session-plan?category=${category}&advisor=${advisor}`} className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">コーチング予約</h1>
                    <p className="text-sm text-slate-600 mt-1">Step 4: 日時・方法を選択</p>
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
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm">
                                <Check className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-600 hidden sm:inline">回数・時間</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 flex-shrink-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold">4</div>
                            <span className="text-sm font-bold text-emerald-600">日時</span>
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
                {/* Session Selector */}
                {sessionPlan && sessionPlan.sessionCount > 1 && (
                    <Card className="border-slate-200 shadow-md mb-6">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-bold text-slate-900">予約するセッション</h3>
                                <Badge className="bg-emerald-600">
                                    {sessionSchedules.filter(s => s.date && s.time).length} / {sessionPlan.sessionCount} 完了
                                </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {sessionPlan.sessions.map((session: any, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setCurrentSessionIndex(idx)}
                                        className={cn(
                                            "p-3 rounded-lg border-2 transition-all text-left",
                                            currentSessionIndex === idx
                                                ? "border-emerald-500 bg-emerald-50"
                                                : sessionSchedules[idx].date && sessionSchedules[idx].time
                                                    ? "border-emerald-200 bg-emerald-50/50"
                                                    : "border-slate-200 hover:border-slate-300"
                                        )}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-bold text-sm">第{session.sessionNumber}回</span>
                                            {sessionSchedules[idx].date && sessionSchedules[idx].time && (
                                                <Check className="h-4 w-4 text-emerald-600" />
                                            )}
                                        </div>
                                        <div className="text-xs text-slate-600">{session.duration != null ? `${session.duration}分` : '未設定'}</div>
                                        <div className="mt-1">
                                            <Badge variant="outline" className={cn(
                                                "text-[10px] px-1.5 py-0",
                                                idx === 0
                                                    ? "border-red-300 text-red-600 bg-red-50"
                                                    : "border-slate-300 text-slate-500"
                                            )}>
                                                {idx === 0 ? '必須' : '任意'}
                                            </Badge>
                                        </div>
                                        {sessionSchedules[idx].date && (
                                            <div className="text-xs text-emerald-600 mt-1 font-medium">
                                                {sessionSchedules[idx].date}
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Current Session Info */}
                {sessionPlan && (
                    <Card className="border-emerald-200 bg-emerald-50 mb-6">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-slate-900">
                                            第{sessionPlan.sessions[currentSessionIndex].sessionNumber}回目のセッション
                                        </h3>
                                        <Badge variant="outline" className={cn(
                                            "text-xs",
                                            currentSessionIndex === 0
                                                ? "border-red-300 text-red-600 bg-red-50"
                                                : "border-slate-300 text-slate-500"
                                        )}>
                                            {currentSessionIndex === 0 ? '必須' : '任意'}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-slate-600">
                                        {sessionPlan.sessions[currentSessionIndex].duration != null
                                            ? `${sessionPlan.sessions[currentSessionIndex].duration}分 - ¥${sessionPlan.sessions[currentSessionIndex].price.toLocaleString()}`
                                            : '時間未設定'}
                                    </p>
                                    {currentSessionIndex > 0 && (
                                        <p className="text-xs text-slate-400 mt-1">未選択の場合は後から設定できます</p>
                                    )}
                                </div>
                                {currentSchedule.date && currentSchedule.time && (
                                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Method & Calendar */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Method Selection */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <Label className="text-base font-bold text-slate-900 mb-4 block">
                                    相談方法を選択
                                </Label>
                                <RadioGroup value={currentSchedule.method} onValueChange={handleMethodChange} className="grid grid-cols-2 gap-3">
                                    <div>
                                        <RadioGroupItem value="zoom" id="zoom" className="peer sr-only" />
                                        <Label
                                            htmlFor="zoom"
                                            className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 cursor-pointer transition-all peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50 hover:border-emerald-300"
                                        >
                                            <Video className={cn("h-8 w-8", currentSchedule.method === 'zoom' ? "text-emerald-600" : "text-slate-400")} />
                                            <span className={cn("font-bold text-lg", currentSchedule.method === 'zoom' ? "text-emerald-600" : "text-slate-600")}>
                                                Zoom
                                            </span>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="phone" id="phone" className="peer sr-only" />
                                        <Label
                                            htmlFor="phone"
                                            className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 cursor-pointer transition-all peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50 hover:border-emerald-300"
                                        >
                                            <Phone className={cn("h-8 w-8", currentSchedule.method === 'phone' ? "text-emerald-600" : "text-slate-400")} />
                                            <span className={cn("font-bold text-lg", currentSchedule.method === 'phone' ? "text-emerald-600" : "text-slate-600")}>
                                                電話
                                            </span>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </CardContent>
                        </Card>

                        {/* Calendar */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <Label className="text-base font-bold text-slate-900 mb-4 block">
                                    面談日を選択
                                </Label>

                                {/* Calendar Header */}
                                <div className="flex items-center justify-between mb-6 bg-slate-50 rounded-lg p-3">
                                    <Button variant="ghost" size="sm" onClick={handlePrevMonth} className="gap-1 hover:bg-white">
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <span className="text-xl font-bold text-slate-900">
                                        {currentMonth.getFullYear()}年{String(currentMonth.getMonth() + 1).padStart(2, '0')}月
                                    </span>
                                    <Button variant="ghost" size="sm" onClick={handleNextMonth} className="gap-1 hover:bg-white">
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>

                                {/* Calendar Grid */}
                                <div className="grid grid-cols-7 gap-1">
                                    {weekDays.map((day, idx) => (
                                        <div key={day} className={cn(
                                            "text-center text-sm font-bold py-3",
                                            idx === 5 ? "text-blue-600" : idx === 6 ? "text-red-500" : "text-slate-700"
                                        )}>
                                            {day}
                                        </div>
                                    ))}

                                    {days.map((day, idx) => {
                                        const isAvailable = day && availableDates.includes(day)
                                        const dayOfWeek = idx % 7
                                        const isSaturday = dayOfWeek === 5
                                        const isSunday = dayOfWeek === 6
                                        const dateStr = day ? `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null
                                        const isSelected = dateStr === currentSchedule.date

                                        return (
                                            <div key={idx} className="aspect-square flex items-center justify-center p-1">
                                                {day ? (
                                                    <button
                                                        onClick={() => handleDateClick(day)}
                                                        disabled={!isAvailable}
                                                        className={cn(
                                                            "w-full h-full flex items-center justify-center rounded-lg text-base font-semibold transition-all duration-200",
                                                            isAvailable && "cursor-pointer hover:bg-emerald-50 hover:scale-105",
                                                            !isAvailable && "cursor-not-allowed text-slate-300",
                                                            isSaturday && !isSelected && isAvailable && "text-blue-600",
                                                            isSunday && !isSelected && isAvailable && "text-red-500",
                                                            isSelected && "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-bold shadow-lg shadow-emerald-200 scale-105",
                                                            isAvailable && !isSelected && "border-2 border-slate-300"
                                                        )}
                                                    >
                                                        {day}
                                                    </button>
                                                ) : (
                                                    <div />
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>

                                <div className="mt-4 text-center text-xs text-slate-500 bg-slate-50 rounded-lg p-3">
                                    予約可能な日付を選択してください
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Time Selection & Summary */}
                    <div className="space-y-6">
                        {/* Time Selection */}
                        {currentSchedule.date ? (
                            <Card className="border-slate-200 shadow-md animate-in fade-in slide-in-from-right-4 duration-300">
                                <CardContent className="p-6">
                                    <Label className="text-base font-bold text-slate-900 mb-4 block">
                                        時間を選択
                                    </Label>
                                    <div className="space-y-2">
                                        {timeSlots.map((time) => (
                                            <button
                                                key={time}
                                                onClick={() => handleTimeSelect(time)}
                                                className={cn(
                                                    "w-full py-3 px-4 rounded-lg font-bold transition-all duration-200",
                                                    currentSchedule.time === time
                                                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-200"
                                                        : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300"
                                                )}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="border-slate-200 shadow-md">
                                <CardContent className="p-6 text-center">
                                    <CalendarIcon className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm text-slate-500">
                                        まず面談日を選択してください
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Summary */}
                        {(currentSchedule.date || currentSchedule.time) && (
                            <Card className="border-emerald-200 bg-emerald-50/50 shadow-md">
                                <CardContent className="p-6">
                                    <Label className="text-sm font-bold text-slate-900 mb-4 block">選択内容</Label>
                                    <div className="space-y-3 text-sm">
                                        {sessionPlan && (
                                            <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                                                <span className="text-slate-600">相談時間</span>
                                                <span className="font-bold text-slate-900">
                                                    {sessionPlan.sessions[currentSessionIndex].duration != null
                                                        ? `${sessionPlan.sessions[currentSessionIndex].duration}分`
                                                        : '—'}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                                            <span className="text-slate-600">相談方法</span>
                                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                                {currentSchedule.method === 'zoom' ? (
                                                    <>
                                                        <Video className="h-4 w-4 text-blue-600" />
                                                        Zoom
                                                    </>
                                                ) : (
                                                    <>
                                                        <Phone className="h-4 w-4 text-green-600" />
                                                        電話
                                                    </>
                                                )}
                                            </span>
                                        </div>
                                        {currentSchedule.date && (
                                            <div className="flex justify-between items-center py-2 border-b border-emerald-100">
                                                <span className="text-slate-600">面談日</span>
                                                <span className="font-bold text-slate-900">{currentSchedule.date}</span>
                                            </div>
                                        )}
                                        {currentSchedule.time && (
                                            <div className="flex justify-between items-center py-2">
                                                <span className="text-slate-600">時間</span>
                                                <span className="font-bold text-slate-900">{currentSchedule.time}</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Action Button */}
                <div className="mt-8 flex justify-center">
                    <Button
                        onClick={handleNext}
                        disabled={!allScheduled}
                        className={cn(
                            "h-14 px-16 font-bold text-base rounded-xl transition-all duration-300",
                            allScheduled
                                ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg shadow-emerald-200"
                                : "bg-slate-200 text-slate-400 cursor-not-allowed"
                        )}
                    >
                        {allScheduled ? '次へ進む' : '第1回目の日時を選択してください'}
                    </Button>
                </div>
            </div>
        </div>
    )
}

import { Suspense } from 'react'

export default function CalendarSelectionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 pb-24"></div>}>
            <CalendarSelectionContent />
        </Suspense>
    )
}
