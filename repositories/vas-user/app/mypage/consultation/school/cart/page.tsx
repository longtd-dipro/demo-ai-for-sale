'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'

export default function CartPage() {
    const router = useRouter()
    const [cartItems, setCartItems] = useState([
        {
            id: 1,
            title: '不動産投資の基礎完全マスター',
            instructor: '田中 一郎',
            price: 29800,
            originalPrice: 39800,
            selected: true,
            type: 'course',
        },
        {
            id: 2,
            title: '収益物件の見極め方実践編',
            instructor: '佐藤 美咲',
            price: 45000,
            originalPrice: null,
            selected: true,
            type: 'course',
        },
    ])

    const selectedItems = cartItems.filter(item => item.selected)
    const subtotal = selectedItems.reduce((sum, item) => sum + item.price, 0)
    const discount = selectedItems.reduce((sum, item) => {
        if (item.originalPrice) {
            return sum + (item.originalPrice - item.price)
        }
        return sum
    }, 0)

    const handleToggleItem = (id: number) => {
        setCartItems(prev => prev.map(item => 
            item.id === id ? { ...item, selected: !item.selected } : item
        ))
    }

    const handleRemoveItem = (id: number) => {
        setCartItems(prev => prev.filter(item => item.id !== id))
    }

    const handleCheckout = () => {
        router.push('/mypage/consultation/school/checkout')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link href="/mypage/consultation/school" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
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
                {cartItems.length === 0 ? (
                    // Empty State
                    <Card className="border-slate-200 shadow-sm">
                        <CardContent className="p-12 text-center">
                            <ShoppingCart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                            <h2 className="text-xl font-bold text-slate-900 mb-2">カートは空です</h2>
                            <p className="text-sm text-slate-600 mb-6">お気に入りのコースを追加してください</p>
                            <Button asChild className="bg-blue-600 hover:bg-blue-700">
                                <Link href="/mypage/consultation/school">
                                    コースを探す
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left: Cart Items (明細) */}
                        <div className="lg:col-span-2 space-y-4">
                            <Card className="border-slate-200 shadow-sm">
                                <CardContent className="p-6">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4">
                                        カート内の商品 ({cartItems.length}件)
                                    </h2>
                                    
                                    <div className="space-y-4">
                                        {cartItems.map((item) => (
                                            <div key={item.id} className="flex gap-4 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                                                {/* Checkbox */}
                                                <div className="pt-1">
                                                    <Checkbox 
                                                        checked={item.selected}
                                                        onCheckedChange={() => handleToggleItem(item.id)}
                                                    />
                                                </div>

                                                {/* Thumbnail */}
                                                <div className="w-24 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-2xl">
                                                    📚
                                                </div>

                                                {/* Details */}
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-bold text-slate-900 mb-1 leading-tight">
                                                        {item.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 mb-2">
                                                        講師: {item.instructor}
                                                    </p>
                                                    <div className="flex items-baseline gap-2">
                                                        <span className="text-xl font-bold text-slate-900">
                                                            ¥{item.price.toLocaleString()}
                                                        </span>
                                                        {item.originalPrice && (
                                                            <span className="text-sm text-slate-400 line-through">
                                                                ¥{item.originalPrice.toLocaleString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Remove Button */}
                                                <button
                                                    onClick={() => handleRemoveItem(item.id)}
                                                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right: Summary (ヘッダー) */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-24">
                                <Card className="border-slate-200 shadow-md">
                                    <CardContent className="p-6">
                                        <h2 className="text-lg font-bold text-slate-900 mb-4">
                                            注文内容
                                        </h2>

                                        <div className="space-y-3 mb-4 pb-4 border-b border-slate-100">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-600">商品小計 ({selectedItems.length}点)</span>
                                                <span className="font-medium text-slate-900">
                                                    ¥{subtotal.toLocaleString()}
                                                </span>
                                            </div>
                                            {discount > 0 && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-600">割引</span>
                                                    <span className="font-medium text-emerald-600">
                                                        -¥{discount.toLocaleString()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex justify-between items-baseline mb-6">
                                            <span className="text-base font-bold text-slate-900">
                                                合計
                                            </span>
                                            <span className="text-2xl font-bold text-slate-900">
                                                ¥{subtotal.toLocaleString()}
                                            </span>
                                        </div>

                                        <Button 
                                            onClick={handleCheckout}
                                            disabled={selectedItems.length === 0}
                                            className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            レジに進む
                                        </Button>

                                        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                            <p className="text-xs text-blue-900 leading-relaxed">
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
                )}
            </div>
        </div>
    )
}
