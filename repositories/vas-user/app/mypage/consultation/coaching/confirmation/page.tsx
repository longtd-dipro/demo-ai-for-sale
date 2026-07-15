'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Calendar, Clock, Phone, Video, User, Tag, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'
import { createBookingGroup, CURRENT_USER, MOCK_ADVISORS } from '@/lib/coaching-booking-data'

function CoachingConfirmationContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const category = searchParams.get('category')
    const advisorId = searchParams.get('advisor')
    const bookingDataParam = searchParams.get('bookingData')

    let duration = searchParams.get('duration')
    let date = searchParams.get('date')
    let time = searchParams.get('time')
    let method = searchParams.get('method')
    let bookingData: any = null
    if (bookingDataParam) {
        try {
            bookingData = JSON.parse(bookingDataParam)
            const firstSession = bookingData?.sessions?.[0]
            if (firstSession) {
                duration = duration || String(firstSession.duration)
                date = date || firstSession.scheduledDate || null
                time = time || firstSession.scheduledTime || null
                method = method || firstSession.method || 'zoom'
            }
        } catch {
            // keep existing from searchParams
        }
    }
    
    const [paymentMethod, setPaymentMethod] = useState('credit')
    const [couponCode, setCouponCode] = useState('')
    const [appliedCoupon, setAppliedCoupon] = useState<{code: string, discount: number} | null>(null)

    // Price calculation
    const durationPrices: { [key: string]: number } = {
        '30': 10000,
        '60': 18000,
        '90': 25000,
        '120': 32000,
    }
    
    const basePrice = durationPrices[duration || '60']
    const tax = Math.floor(basePrice * 0.1)
    const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0
    const total = basePrice + tax - couponDiscount

    const handleApplyCoupon = () => {
        if (couponCode === 'COACHING10') {
            setAppliedCoupon({ code: couponCode, discount: 2000 })
        }
    }

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null)
        setCouponCode('')
    }

    const handleConfirmPayment = () => {
        if (bookingData && advisorId && category) {
            const advisorInfo = MOCK_ADVISORS[advisorId] || { name: advisorId, avatar: '👤' }
            const firstSession = bookingData.sessions?.[0]
            const scheduledAt = firstSession?.scheduledDate && firstSession?.scheduledTime
                ? `${firstSession.scheduledDate}T${firstSession.scheduledTime}:00+09:00`
                : null
            const firstMethod = firstSession?.method || 'Zoom'
            createBookingGroup({
                advisor_user_id: advisorId,
                advisor_name: advisorInfo.name,
                advisor_avatar: advisorInfo.avatar,
                client_user_id: CURRENT_USER.id,
                client_name: CURRENT_USER.name,
                category,
                sessions: bookingData.sessions.map((s: any) => ({
                    sessionNumber: s.sessionNumber,
                    duration: s.duration ?? null,
                    price: s.price ?? 0,
                })),
                firstSessionScheduledAt: scheduledAt,
                firstSessionMethod: firstMethod,
            })
        }
        router.push('/mypage/consultation/coaching/complete')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="#" onClick={(e) => { e.preventDefault(); router.back(); }} className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">予約内容の確認</h1>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Details (明細) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Booking Details */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
                                    予約内容
                                </h2>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between py-3 border-b border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                                <Calendar className="h-5 w-5 text-emerald-600" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 font-medium">日時</p>
                                                <p className="text-sm font-bold text-slate-900">{date} {time}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between py-3 border-b border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                                <Clock className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 font-medium">相談時間</p>
                                                <p className="text-sm font-bold text-slate-900">{duration}分</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between py-3 border-b border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                                                {method === 'zoom' ? (
                                                    <Video className="h-5 w-5 text-violet-600" />
                                                ) : (
                                                    <Phone className="h-5 w-5 text-violet-600" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 font-medium">相談方法</p>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {method === 'zoom' ? 'Zoom' : '電話'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                                <User className="h-5 w-5 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 font-medium">担当アドバイザー</p>
                                                <p className="text-sm font-bold text-slate-900">田中 一郎</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Coupon */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <Tag className="h-5 w-5 text-slate-600" />
                                    クーポンコード
                                </h2>
                                
                                {appliedCoupon ? (
                                    <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                                        <div>
                                            <p className="font-bold text-emerald-900">{appliedCoupon.code}</p>
                                            <p className="text-sm text-emerald-700">-¥{appliedCoupon.discount.toLocaleString()} 割引適用中</p>
                                        </div>
                                        <button
                                            onClick={handleRemoveCoupon}
                                            className="text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                                        >
                                            削除
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <Input
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value)}
                                            placeholder="クーポンコードを入力"
                                            className="flex-1"
                                        />
                                        <Button
                                            onClick={handleApplyCoupon}
                                            variant="outline"
                                            className="font-bold"
                                        >
                                            適用
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Payment Method */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-slate-600" />
                                    支払い方法
                                </h2>
                                
                                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-emerald-300 transition-colors cursor-pointer">
                                            <RadioGroupItem value="credit" id="credit" />
                                            <Label htmlFor="credit" className="flex-1 cursor-pointer font-medium">
                                                クレジットカード
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-emerald-300 transition-colors cursor-pointer">
                                            <RadioGroupItem value="bank" id="bank" />
                                            <Label htmlFor="bank" className="flex-1 cursor-pointer font-medium">
                                                銀行振込
                                            </Label>
                                        </div>
                                    </div>
                                </RadioGroup>

                                {paymentMethod === 'credit' && (
                                    <div className="mt-6 space-y-4">
                                        <div>
                                            <Label className="text-sm font-bold mb-2 block">カード番号</Label>
                                            <Input placeholder="1234 5678 9012 3456" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label className="text-sm font-bold mb-2 block">有効期限</Label>
                                                <Input placeholder="MM/YY" />
                                            </div>
                                            <div>
                                                <Label className="text-sm font-bold mb-2 block">CVV</Label>
                                                <Input placeholder="123" type="password" />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-bold mb-2 block">カード名義</Label>
                                            <Input placeholder="TARO YAMADA" />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Summary (ヘッダー) */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <Card className="border-slate-200 shadow-md">
                                <CardContent className="p-6">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4">
                                        ご請求額
                                    </h2>

                                    <div className="space-y-3 mb-4 pb-4 border-b border-slate-100">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">コーチング料金</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{basePrice.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">消費税（10%）</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{tax.toLocaleString()}
                                            </span>
                                        </div>
                                        {couponDiscount > 0 && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-600">クーポン割引</span>
                                                <span className="font-medium text-emerald-600">
                                                    -¥{couponDiscount.toLocaleString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-baseline mb-6 pb-4 border-b border-slate-200">
                                        <span className="text-base font-bold text-slate-900">
                                            合計
                                        </span>
                                        <span className="text-3xl font-bold text-slate-900">
                                            ¥{total.toLocaleString()}
                                        </span>
                                    </div>

                                    <Button 
                                        onClick={handleConfirmPayment}
                                        className="w-full h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold text-base mb-4"
                                    >
                                        支払いを確定する
                                    </Button>

                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                        <p className="text-xs text-amber-900 leading-relaxed">
                                            ⚠️ 予約確定後、登録メールアドレスに確認メールをお送りします。
                                        </p>
                                    </div>

                                    <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            ✓ キャンセルポリシー：<br />
                                            2日前まで無料キャンセル可能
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

import { Suspense } from 'react'

export default function CoachingConfirmationPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-50 pb-24"></div>}>
            <CoachingConfirmationContent />
        </Suspense>
    )
}
