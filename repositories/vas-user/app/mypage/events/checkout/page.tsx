'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, Calendar, MapPin, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { EventPricingEngine } from '@/lib/event-pricing-engine'

type CartItem = {
    eventId: string
    registrationType: 'solo' | 'sub' | 'group'
    quantity: number
    selectedSeats?: string[]
}

export default function EventCheckoutPage() {
    const router = useRouter()
    const [currentUser] = useState(mockUsers[0])
    const [paymentMethod, setPaymentMethod] = useState('credit')
    const [couponCode, setCouponCode] = useState('')
    const [appliedCoupon, setAppliedCoupon] = useState<{code: string, discount: number} | null>(null)

    // Mock cart items
    const [cartItems] = useState<CartItem[]>([
        {
            eventId: 'event-001',
            registrationType: 'solo',
            quantity: 1,
            selectedSeats: ['A5'],
        },
        {
            eventId: 'event-002',
            registrationType: 'sub',
            quantity: 2,
        },
    ])

    const handleApplyCoupon = () => {
        if (couponCode === 'EVENT2026') {
            setAppliedCoupon({ code: couponCode, discount: 10000 })
        }
    }

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null)
        setCouponCode('')
    }

    const handleConfirmOrder = () => {
        router.push('/mypage/events/complete')
    }

    // Calculate totals
    const cartWithDetails = cartItems.map(item => {
        const event = mockEvents.find(e => e.id === item.eventId)!
        const priceInfo = EventPricingEngine.calculatePrice(currentUser, event)
        const subtotal = priceInfo.price * item.quantity
        
        return {
            ...item,
            event,
            priceInfo,
            subtotal,
        }
    })

    const subtotal = cartWithDetails.reduce((sum, item) => sum + item.subtotal, 0)
    const tax = Math.floor(subtotal * 0.1)
    const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0
    const total = subtotal + tax - couponDiscount

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/events/cart" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        カートに戻る
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900">注文の確認</h1>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Details (明細) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Items */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
                                    申込内容
                                </h2>
                                
                                <div className="space-y-4">
                                    {cartWithDetails.map((item, idx) => (
                                        <div key={item.eventId} className={cn(
                                            "pb-4",
                                            idx < cartWithDetails.length - 1 && "border-b border-slate-100"
                                        )}>
                                            <div className="flex gap-4">
                                                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-2xl">
                                                    🎯
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <Badge 
                                                        variant="outline" 
                                                        className={cn(
                                                            "mb-1 text-xs font-bold",
                                                            item.event.type === 'オンライン'
                                                                ? "border-green-200 text-green-700 bg-green-50"
                                                                : "border-purple-200 text-purple-700 bg-purple-50"
                                                        )}
                                                    >
                                                        {item.event.type}
                                                    </Badge>
                                                    <h3 className="font-bold text-slate-900 mb-1 text-sm leading-tight">
                                                        {item.event.title}
                                                    </h3>
                                                    <div className="flex items-center gap-2 text-xs text-slate-600 mb-2">
                                                        <Calendar className="h-3 w-3" />
                                                        {item.event.startDate}
                                                    </div>
                                                    
                                                    {/* Seat Information - Enhanced */}
                                                    {item.selectedSeats && item.selectedSeats.length > 0 && (
                                                        <div className="mt-2 mb-3">
                                                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                                                <div className="flex items-start gap-2">
                                                                    <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                                                    <div className="flex-1">
                                                                        <p className="text-xs font-semibold text-blue-900 mb-1">
                                                                            選択座席
                                                                        </p>
                                                                        <div className="flex flex-wrap gap-1.5">
                                                                            {item.selectedSeats.map((seat) => (
                                                                                <span 
                                                                                    key={seat}
                                                                                    className="inline-flex items-center px-2 py-1 bg-white border border-blue-300 rounded text-xs font-bold text-blue-700"
                                                                                >
                                                                                    {seat}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                    
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-xs text-slate-500">
                                                                {item.priceInfo.ruleName}
                                                            </p>
                                                            <p className="text-sm">
                                                                ¥{item.priceInfo.price.toLocaleString()} × {item.quantity}名
                                                            </p>
                                                        </div>
                                                        <span className="text-base font-bold text-slate-900">
                                                            ¥{item.subtotal.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Applicant Info */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
                                    申込者情報
                                </h2>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between py-2 border-b border-slate-100">
                                        <span className="text-slate-600">氏名</span>
                                        <span className="font-bold text-slate-900">{currentUser.name}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-slate-100">
                                        <span className="text-slate-600">会員区分</span>
                                        <span className="font-bold text-slate-900">{currentUser.memberStatus}</span>
                                    </div>
                                    {currentUser.businessCategory && (
                                        <div className="flex justify-between py-2">
                                            <span className="text-slate-600">業務分類</span>
                                            <span className="font-bold text-slate-900">{currentUser.businessCategory}</span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Coupon */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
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
                                        <div className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer">
                                            <RadioGroupItem value="credit" id="credit" />
                                            <Label htmlFor="credit" className="flex-1 cursor-pointer font-medium">
                                                クレジットカード
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer">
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
                                            <span className="text-slate-600">商品小計</span>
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
                                        onClick={handleConfirmOrder}
                                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-base mb-4"
                                    >
                                        注文を確定する
                                    </Button>

                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                        <p className="text-xs text-amber-900 leading-relaxed">
                                            ⚠️ 注文確定後、登録メールアドレスに確認メールをお送りします。
                                        </p>
                                    </div>

                                    <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            ✓ 開催3日前までキャンセル無料<br />
                                            ✓ オンラインはZoom URL送付<br />
                                            ✓ 領収書ダウンロード可能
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
