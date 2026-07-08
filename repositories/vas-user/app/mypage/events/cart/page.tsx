'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, ShoppingCart, Calendar, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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

export default function EventCartPage() {
    const router = useRouter()
    const [currentUser] = useState(mockUsers[0])
    
    // Mock cart items
    const [cartItems, setCartItems] = useState<CartItem[]>([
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

    const handleRemove = (eventId: string) => {
        setCartItems(prev => prev.filter(item => item.eventId !== eventId))
    }

    const handleCheckout = () => {
        router.push('/mypage/events/checkout')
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

    const totalAmount = cartWithDetails.reduce((sum, item) => sum + item.subtotal, 0)
    const tax = Math.floor(totalAmount * 0.1)
    const grandTotal = totalAmount + tax

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
                <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                    <div className="px-4 py-4">
                        <Link href="/mypage/events" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            イベント一覧に戻る
                        </Link>
                        <h1 className="text-2xl font-bold text-slate-900">カート</h1>
                    </div>
                </div>
                <div className="p-4 max-w-4xl mx-auto">
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-12 text-center">
                            <ShoppingCart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                            <h2 className="text-xl font-bold text-slate-900 mb-2">カートは空です</h2>
                            <p className="text-sm text-slate-600 mb-6">参加したいイベントを追加してください</p>
                            <Button asChild className="bg-blue-600 hover:bg-blue-700">
                                <Link href="/mypage/events">
                                    イベントを探す
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/events" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        買い物を続ける
                    </Link>
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="h-6 w-6 text-slate-900" />
                        <h1 className="text-2xl font-bold text-slate-900">カート</h1>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
                                    カート内のイベント ({cartItems.length}件)
                                </h2>
                                
                                <div className="space-y-4">
                                    {cartWithDetails.map((item) => (
                                        <div key={item.eventId} className="flex gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                            {/* Icon */}
                                            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-3xl">
                                                🎯
                                            </div>

                                            {/* Details */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex-1 min-w-0 pr-2">
                                                        <Badge 
                                                            variant="outline" 
                                                            className={cn(
                                                                "mb-2 text-xs font-bold",
                                                                item.event.type === 'オンライン'
                                                                    ? "border-green-200 text-green-700 bg-green-50"
                                                                    : "border-purple-200 text-purple-700 bg-purple-50"
                                                            )}
                                                        >
                                                            {item.event.type}
                                                        </Badge>
                                                        <h3 className="font-bold text-slate-900 mb-1 leading-tight">
                                                            {item.event.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 text-xs text-slate-600 mb-2">
                                                            <Calendar className="h-3 w-3" />
                                                            {item.event.startDate}
                                                        </div>
                                                        
                                                        {/* Enhanced Seat Display */}
                                                        {item.selectedSeats && item.selectedSeats.length > 0 && (
                                                            <div className="mt-2">
                                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                                                                    <div className="flex items-start gap-2">
                                                                        <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                                                                        <div className="flex-1">
                                                                            <p className="text-xs font-semibold text-blue-900 mb-1.5">
                                                                                選択座席
                                                                            </p>
                                                                            <div className="flex flex-wrap gap-1.5">
                                                                                {item.selectedSeats.map((seat) => (
                                                                                    <span 
                                                                                        key={seat}
                                                                                        className="inline-flex items-center px-2 py-0.5 bg-white border border-blue-300 rounded text-xs font-bold text-blue-700"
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
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemove(item.eventId)}
                                                        className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                </div>

                                                {/* Price & Quantity */}
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs text-slate-500 mb-1">
                                                            {item.priceInfo.ruleName} × {item.quantity}名
                                                        </p>
                                                        <p className="text-lg font-bold text-slate-900">
                                                            ¥{item.subtotal.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Summary */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <Card className="border-slate-200 shadow-md">
                                <CardContent className="p-6">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4">
                                        注文内容
                                    </h2>

                                    <div className="space-y-3 mb-4 pb-4 border-b border-slate-100">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">商品小計</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{totalAmount.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">消費税（10%）</span>
                                            <span className="font-medium text-slate-900">
                                                ¥{tax.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-baseline mb-6">
                                        <span className="text-base font-bold text-slate-900">
                                            合計
                                        </span>
                                        <span className="text-2xl font-bold text-slate-900">
                                            ¥{grandTotal.toLocaleString()}
                                        </span>
                                    </div>

                                    <Button 
                                        onClick={handleCheckout}
                                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-base"
                                    >
                                        レジに進む
                                    </Button>

                                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                        <p className="text-xs text-blue-900 leading-relaxed">
                                            ✓ 申込後すぐに確認メールをお送りします<br />
                                            ✓ キャンセルは開催3日前まで無料<br />
                                            ✓ オンラインの場合はZoom URLを送付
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
