'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronLeft, ChevronRight, Phone, Video, Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function ConsultationCalendarPage() {
    const router = useRouter()
    const [method, setMethod] = useState('phone')
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [selectedTime, setSelectedTime] = useState<string | null>(null)
    const [currentMonth, setCurrentMonth] = useState(new Date(2026, 0, 1)) // January 2026

    // Available dates with circles (mock data)
    const availableDates = [5, 6, 8, 9, 12, 13, 30]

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
            setSelectedDate(`${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
        }
    }

    const handleSubmit = () => {
        if (selectedDate && selectedTime) {
            router.push(`/mypage/consultations/survey?date=${selectedDate}&time=${selectedTime}&method=${method}`)
        }
    }

    const weekDays = ['月', '火', '水', '木', '金', '土', '日']
    const days = Array.from({ length: 42 }, (_, i) => {
        const day = i - firstDay + 1
        return day > 0 && day <= daysInMonth ? day : null
    })

    const isFormValid = selectedDate && selectedTime

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
            {/* Back Navigation */}
            <div className="max-w-5xl mx-auto mb-6">
                <Link href="/mypage/consultations" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    コンサル面談一覧に戻る
                </Link>
            </div>

            {/* Main Content */}
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center justify-center gap-2 mb-3">
                        <CalendarIcon className="h-8 w-8 text-blue-600" />
                        <h1 className="text-4xl font-bold tracking-tight text-slate-900">コンサル面談予約</h1>
                    </div>
                    <p className="text-slate-600 text-base">
                        ご希望の日時と相談方法を選択してください
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Side - Method & Calendar */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Method Selection Card */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <Label className="text-base font-bold text-slate-900 mb-4 block flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">1</div>
                                    相談方法を選択
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setMethod('phone')}
                                        className={cn(
                                            "flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 transition-all duration-200",
                                            method === 'phone'
                                                ? "border-blue-500 bg-blue-50 shadow-md"
                                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                        )}
                                    >
                                        <Phone className={cn(
                                            "h-8 w-8",
                                            method === 'phone' ? "text-blue-600" : "text-slate-400"
                                        )} />
                                        <span className={cn(
                                            "font-bold text-lg",
                                            method === 'phone' ? "text-blue-600" : "text-slate-600"
                                        )}>
                                            電話
                                        </span>
                                    </button>
                                    <button
                                        onClick={() => setMethod('zoom')}
                                        className={cn(
                                            "flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 transition-all duration-200",
                                            method === 'zoom'
                                                ? "border-blue-500 bg-blue-50 shadow-md"
                                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                        )}
                                    >
                                        <Video className={cn(
                                            "h-8 w-8",
                                            method === 'zoom' ? "text-blue-600" : "text-slate-400"
                                        )} />
                                        <span className={cn(
                                            "font-bold text-lg",
                                            method === 'zoom' ? "text-blue-600" : "text-slate-600"
                                        )}>
                                            Zoom
                                        </span>
                                    </button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Calendar Card */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <Label className="text-base font-bold text-slate-900 mb-4 block flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">2</div>
                                    面談日を選択
                                </Label>

                                {/* Calendar Header */}
                                <div className="flex items-center justify-between mb-6 bg-slate-50 rounded-lg p-3">
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={handlePrevMonth} 
                                        className="gap-1 hover:bg-white"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <span className="text-xl font-bold text-slate-900">
                                        {currentMonth.getFullYear()}年{String(currentMonth.getMonth() + 1).padStart(2, '0')}月
                                    </span>
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={handleNextMonth} 
                                        className="gap-1 hover:bg-white"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>

                                {/* Calendar Grid */}
                                <div className="grid grid-cols-7 gap-1">
                                    {/* Week Day Headers */}
                                    {weekDays.map((day, idx) => (
                                        <div key={day} className={cn(
                                            "text-center text-sm font-bold py-3",
                                            idx === 5 ? "text-blue-600" : idx === 6 ? "text-red-500" : "text-slate-700"
                                        )}>
                                            {day}
                                        </div>
                                    ))}

                                    {/* Calendar Days */}
                                    {days.map((day, idx) => {
                                        const isAvailable = day && availableDates.includes(day)
                                        const dayOfWeek = idx % 7
                                        const isSaturday = dayOfWeek === 5
                                        const isSunday = dayOfWeek === 6
                                        const dateStr = day ? `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null
                                        const isSelected = dateStr === selectedDate

                                        return (
                                            <div key={idx} className="aspect-square flex items-center justify-center p-1">
                                                {day ? (
                                                    <button
                                                        onClick={() => handleDateClick(day)}
                                                        disabled={!isAvailable}
                                                        className={cn(
                                                            "w-full h-full flex items-center justify-center rounded-lg text-base font-semibold transition-all duration-200 relative",
                                                            isAvailable && "cursor-pointer hover:bg-blue-50 hover:scale-105",
                                                            !isAvailable && "cursor-not-allowed text-slate-300",
                                                            isSaturday && !isSelected && isAvailable && "text-blue-600",
                                                            isSunday && !isSelected && isAvailable && "text-red-500",
                                                            isSelected && "bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold shadow-lg shadow-blue-200 scale-105",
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

                    {/* Right Side - Time Selection & Summary */}
                    <div className="space-y-6">
                        {/* Time Selection Card */}
                        {selectedDate ? (
                            <Card className="border-slate-200 shadow-md animate-in fade-in slide-in-from-right-4 duration-300">
                                <CardContent className="p-6">
                                    <Label className="text-base font-bold text-slate-900 mb-4 block flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">3</div>
                                        時間を選択
                                    </Label>
                                    <div className="space-y-2">
                                        {['14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map((time) => (
                                            <button
                                                key={time}
                                                onClick={() => setSelectedTime(time)}
                                                className={cn(
                                                    "w-full py-3 px-4 rounded-lg font-bold transition-all duration-200",
                                                    selectedTime === time
                                                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-200"
                                                        : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-300"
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
                                    <div className="text-slate-400 mb-2">
                                        <CalendarIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                    </div>
                                    <p className="text-sm text-slate-500">
                                        まず面談日を選択してください
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Summary Card */}
                        {(selectedDate || selectedTime || method) && (
                            <Card className="border-blue-200 bg-blue-50/50 shadow-md">
                                <CardContent className="p-6">
                                    <Label className="text-sm font-bold text-slate-900 mb-4 block">選択内容</Label>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between items-center py-2 border-b border-blue-100">
                                            <span className="text-slate-600">相談方法</span>
                                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                                {method === 'zoom' ? (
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
                                        {selectedDate && (
                                            <div className="flex justify-between items-center py-2 border-b border-blue-100">
                                                <span className="text-slate-600">面談日</span>
                                                <span className="font-bold text-slate-900">{selectedDate}</span>
                                            </div>
                                        )}
                                        {selectedTime && (
                                            <div className="flex justify-between items-center py-2">
                                                <span className="text-slate-600">時間</span>
                                                <span className="font-bold text-slate-900">{selectedTime}</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex justify-center gap-4">
                    <Button 
                        variant="outline" 
                        asChild
                        className="h-14 px-10 font-bold text-base rounded-xl border-slate-300"
                    >
                        <Link href="/mypage/consultations">
                            戻る
                        </Link>
                    </Button>
                    <Button 
                        onClick={handleSubmit}
                        disabled={!isFormValid}
                        className={cn(
                            "h-14 px-16 font-bold text-base rounded-xl transition-all duration-300",
                            isFormValid 
                                ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg shadow-blue-200"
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
