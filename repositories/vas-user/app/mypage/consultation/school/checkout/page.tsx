'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, Trash2, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

export default function CheckoutPage() {
    const router = useRouter()
    const [paymentMethod, setPaymentMethod] = useState('credit')
    const [couponCode, setCouponCode] = useState('')
    const [appliedCoupon, setAppliedCoupon] = useState<{code: string, discount: number} | null>(null)

    const cartItems = [
        {
            id: 1,
            title: '不動産投資の基礎完全マスター',
            instructor: '田中 一郎',
            price: 29800,
        },
        {
            id: 2,
            title: '収益物件の見極め方実践編',
            instructor: '佐藤 美咲',
            price: 45000,
        },
    ]

    const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0)
    const tax = Math.floor(subtotal * 0.1)
    const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0
    const total = subtotal + tax - couponDiscount

    const handleApplyCoupon = () => {
        if (couponCode === 'WELCOME10') {
            setAppliedCoupon({ code: couponCode, discount: 5000 })
        }
    }

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null)
        setCouponCode('')
    }

    const handleConfirmOrder = () => {
        // Simulate payment processing
        router.push('/mypage/consultation/school/complete')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/school/cart" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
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
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4">
                                    注文内容
                                </h2>
                                
                                <div className="space-y-4">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="flex gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                            <div className="w-20 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-xl">
                                                📚
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-slate-900 mb-1 leading-tight text-sm">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-slate-600 mb-2">
                                                    講師: {item.instructor}
                                                </p>
                                                <span className="text-base font-bold text-slate-900">
                                                    ¥{item.price.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Coupon */}
                        <Card className="border-slate-200 shadow-sm">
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
                        <Card className="border-slate-200 shadow-sm">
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
                                        {total >= 50000 && (
                                            <div className="flex items-center space-x-3 p-4 border-2 border-slate-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer">
                                                <RadioGroupItem value="installment" id="installment" />
                                                <Label htmlFor="installment" className="flex-1 cursor-pointer font-medium">
                                                    分割払い（3回）
                                                </Label>
                                            </div>
                                        )}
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
                                            ⚠️ 注文確定後、登録メールアドレスに購入確認メールをお送りします。
                                        </p>
                                    </div>

                                    <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            ✓ 購入後すぐに視聴可能<br />
                                            ✓ 無制限アクセス<br />
                                            ✓ 30日間返金保証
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
