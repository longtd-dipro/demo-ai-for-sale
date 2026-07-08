'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import PublicEventsListTab from '@/components/events/public-events-tab'
import { useEventCart } from '@/contexts/event-cart-context'
import { CartDrawer } from '@/components/events/cart-drawer'

export default function EventsListPage() {
    const { count } = useEventCart()
    const [cartOpen, setCartOpen] = useState(false)

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4 max-w-7xl mx-auto flex items-start justify-between gap-4">
                    <div>
                        <Link href="/mypage/ivp" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            マイページに戻る
                        </Link>
                        <h1 className="text-2xl font-bold text-slate-900">開催中イベント一覧</h1>
                        <p className="text-sm text-slate-600 mt-1">参加したいイベントを選択してください</p>
                    </div>
                    <Button
                        variant="outline"
                        size="icon"
                        className="relative h-11 w-11 rounded-full border-slate-200 hover:bg-slate-50"
                        onClick={() => setCartOpen(true)}
                    >
                        <ShoppingCart className="h-5 w-5 text-slate-700" />
                        {count > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                                {count > 99 ? '99+' : count}
                            </span>
                        )}
                        <span className="sr-only">カートを開く</span>
                    </Button>
                </div>
                <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
            </div>
            <div className="p-4 md:p-6 max-w-7xl mx-auto">
                <PublicEventsListTab />
            </div>
        </div>
    )
}
