'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, MapPin, Users, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { EventPricingEngine } from '@/lib/event-pricing-engine'

export default function EventConfirmPage() {
    const params = useParams()
    const router = useRouter()
    const eventId = params.id as string
    
    const [currentUser] = useState(mockUsers[0])
    const [isSubmitting, setIsSubmitting] = useState(false)
    
    const event = mockEvents.find(e => e.id === eventId)
    
    if (!event) {
        return <div>Event not found</div>
    }
    
    const priceInfo = EventPricingEngine.calculatePrice(currentUser, event)
    
    // Mock registration data (would come from previous step)
    const registrationData = {
        type: 'solo' as const,
        quantity: 1,
        selectedSeats: event.type === 'オフライン' ? ['A5'] : undefined,
    }
    
    const subtotal = priceInfo.price * registrationData.quantity
    const tax = Math.floor(subtotal * 0.1)
    const total = subtotal + tax

    const handleConfirm = async () => {
        setIsSubmitting(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        router.push('/mypage/events/complete')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href={`/mypage/events/${eventId}/register`} className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">申込内容の確認</h1>
                    <p className="text-sm text-slate-600 mt-1">内容をご確認の上、申し込みを確定してください</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Confirmation Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Event Info */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">イベント情報</h2>
                                
                                <div className="flex gap-4">
                                    <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex-shrink-0 flex items-center justify-center text-white text-3xl">
                                        🎯
                                    </div>
                                    <div className="flex-1">
                                        <Badge 
                                            variant="outline" 
                                            className={cn(
                                                "mb-2 text-xs font-bold",
                                                event.type === 'オンライン'
                                                    ? "border-green-200 text-green-700 bg-green-50"
                                                    : "border-purple-200 text-purple-700 bg-purple-50"
                                            )}
                                        >
                                            {event.type}
                                        </Badge>
                                        <h3 className="font-bold text-slate-900 mb-2 leading-tight">
                                            {event.title}
                                        </h3>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-2 text-slate-600">
                                                <Calendar className="h-4 w-4" />
                                                {event.startDate}
                                                {event.endDate !== event.startDate && ` 〜 ${event.endDate}`}
                                            </div>
                                            {event.venue && (
                                                <div className="flex items-center gap-2 text-slate-600">
                                                    <MapPin className="h-4 w-4" />
                                                    {event.venue.name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Registration Details */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">申込内容</h2>
                                
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                        <span className="text-sm text-slate-600">申込タイプ</span>
                                        <span className="font-bold text-slate-900">
                                            {registrationData.type === 'solo' ? '本人のみ' : 
                                             registrationData.type === 'sub' ? '本人＋副登録' : 
                                             'グループ申込'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                        <span className="text-sm text-slate-600">参加人数</span>
                                        <span className="font-bold text-slate-900">
                                            {registrationData.quantity}名
                                        </span>
                                    </div>
                                    
                                    {/* Enhanced Seat Display */}
                                    {registrationData.selectedSeats && registrationData.selectedSeats.length > 0 && (
                                        <div className="py-3">
                                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                <div className="flex items-start gap-3">
                                                    <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold text-blue-900 mb-2">
                                                            選択座席
                                                        </p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {registrationData.selectedSeats.map((seat) => (
                                                                <div 
                                                                    key={seat}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border-2 border-blue-400 rounded-lg shadow-sm"
                                                                >
                                                                    <Check className="w-4 h-4 text-blue-600" />
                                                                    <span className="text-base font-bold text-blue-700">
                                                                        {seat}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <p className="text-xs text-blue-700 mt-2">
                                                            {registrationData.selectedSeats.length}席選択済み
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Applicant Info */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">申込者情報</h2>
                                
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                        <span className="text-sm text-slate-600">氏名</span>
                                        <span className="font-bold text-slate-900">{currentUser.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                        <span className="text-sm text-slate-600">会員区分</span>
                                        <span className="font-bold text-slate-900">{currentUser.memberStatus}</span>
                                    </div>
                                    {currentUser.businessCategory && (
                                        <div className="flex justify-between items-center py-3 border-b border-slate-100">
                                            <span className="text-sm text-slate-600">業務分類</span>
                                            <span className="font-bold text-slate-900">{currentUser.businessCategory}</span>
                                        </div>
                                    )}
                                    {currentUser.attendanceHistory && (
                                        <div className="flex justify-between items-center py-3">
                                            <span className="text-sm text-slate-600">受講履歴</span>
                                            <span className="font-bold text-slate-900">{currentUser.attendanceHistory}</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Important Notice */}
                        <Card className="border-amber-200 bg-amber-50">
                            <CardContent className="p-4">
                                <p className="text-sm text-amber-900 leading-relaxed">
                                    <span className="font-bold">キャンセルポリシー</span><br />
                                    • 開催3日前まで：無料キャンセル<br />
                                    • 開催2日前〜当日：参加費の50%<br />
                                    • 無断キャンセル：参加費の100%
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Price Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <Card className="border-slate-200 shadow-md">
                                <CardContent className="p-6">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4">
                                        料金
                                    </h2>

                                    {/* Price Breakdown */}
                                    <div className="space-y-3 mb-4 pb-4 border-b border-slate-100">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">参加費</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{priceInfo.price.toLocaleString()}
                                            </span>
                                        </div>
                                        {registrationData.quantity > 1 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-600">人数</span>
                                                <span className="font-medium text-slate-900">
                                                    × {registrationData.quantity}名
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">小計</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{subtotal.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">消費税（10%）</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{tax.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Total */}
                                    <div className="flex justify-between items-baseline mb-6">
                                        <span className="text-base font-bold text-slate-900">
                                            合計
                                        </span>
                                        <span className="text-3xl font-bold text-blue-900">
                                            ¥{total.toLocaleString()}
                                        </span>
                                    </div>

                                    {/* Price Rule Info */}
                                    {priceInfo.ruleName && (
                                        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                                            <p className="text-xs text-blue-700 font-medium mb-1">
                                                適用価格
                                            </p>
                                            <p className="text-sm text-blue-900 font-bold">
                                                {priceInfo.ruleName}
                                            </p>
                                        </div>
                                    )}

                                    {/* Confirm Button */}
                                    <Button 
                                        onClick={handleConfirm}
                                        disabled={isSubmitting}
                                        className={cn(
                                            "w-full h-12 font-bold text-base mb-4",
                                            isSubmitting
                                                ? "bg-slate-400 cursor-not-allowed"
                                                : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                                        )}
                                    >
                                        {isSubmitting ? '処理中...' : '申し込みを確定する'}
                                    </Button>

                                    {/* Info */}
                                    <div className="p-3 bg-slate-50 rounded-lg">
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            ✓ 確認メールをお送りします<br />
                                            {event.type === 'オンライン' && (
                                                <>✓ Zoom URLを送付<br /></>
                                            )}
                                            ✓ マイイベントから確認可能
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
