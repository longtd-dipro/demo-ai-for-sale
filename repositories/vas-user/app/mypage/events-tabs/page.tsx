'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ShoppingCart, Filter, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import RegisteredEventsTab from '@/components/events/registered-events-tab'
import { useEventCart } from '@/contexts/event-cart-context'
import { CartDrawer } from '@/components/events/cart-drawer'
import { cn } from '@/lib/utils'

export default function EventsPageWithTabs() {
    const [cartOpen, setCartOpen] = useState(false)
    const { count } = useEventCart()

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4 max-w-7xl mx-auto flex items-start justify-between gap-4">
                    <div>
                        <Link href="/mypage/ivp" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3">
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            マイページに戻る
                        </Link>
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            <span className="text-2xl">📄</span>
                            申込み済イベント
                        </h1>
                        <p className="text-sm text-slate-600 mt-1">参加予定および過去の申込履歴を確認できます。</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="gap-2 border-slate-200">
                            <Filter className="h-4 w-4" />
                            フィルター
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2 border-slate-200">
                            <Download className="h-4 w-4" />
                            エクスポート
                        </Button>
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
                </div>
                <div className="h-px bg-slate-200 max-w-7xl mx-auto" />
                <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
            </div>

            <div className="p-4 md:p-6 max-w-7xl mx-auto">
                <Tabs defaultValue="current" className="w-full">
                    <TabsList className="inline-flex h-11 w-full max-w-2xl rounded-xl bg-slate-100 p-1 transition-all">
                        <TabsTrigger
                            value="current"
                            className={cn(
                                "flex-1 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm data-[state=inactive]:text-slate-600"
                            )}
                        >
                            現在の申込
                        </TabsTrigger>
                        <TabsTrigger
                            value="past"
                            className={cn(
                                "flex-1 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm data-[state=inactive]:text-slate-600"
                            )}
                        >
                            過去の申込
                        </TabsTrigger>
                        <TabsTrigger
                            value="cancelled"
                            className={cn(
                                "flex-1 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm data-[state=inactive]:text-slate-600"
                            )}
                        >
                            キャンセル済
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="current" className="mt-6 data-[state=active]:animate-in data-[state=active]:fade-in-0 duration-200">
                        <RegisteredEventsTab showOnly="current" />
                    </TabsContent>
                    <TabsContent value="past" className="mt-6 data-[state=active]:animate-in data-[state=active]:fade-in-0 duration-200">
                        <RegisteredEventsTab showOnly="past" />
                    </TabsContent>
                    <TabsContent value="cancelled" className="mt-6 data-[state=active]:animate-in data-[state=active]:fade-in-0 duration-200">
                        <RegisteredEventsTab showOnly="cancelled" />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
