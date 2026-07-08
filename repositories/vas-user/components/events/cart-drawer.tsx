'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Calendar, Trash2, ShoppingCart } from 'lucide-react'
import { useEventCart } from '@/contexts/event-cart-context'
import { getTypeBadgeLabel, type CartItem, type ParticipationMethod, type HybridParticipation } from '@/lib/event-cart-types'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { EventPricingEngine } from '@/lib/event-pricing-engine'
import { cn } from '@/lib/utils'

const typeIcons: Record<string, string> = {
  'オンライン': '🟢',
  'オフライン': '🟣',
  'オンライン・オフライン': '🟡',
}

export function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const { items, removeItem, registrationFlow, paymentType } = useEventCart()
  const [currentUser] = useState(mockUsers[0])

  const cartWithDetails = items.map((item) => {
    const event = mockEvents.find((e) => e.id === item.event_id)
    const priceInfo = event ? EventPricingEngine.calculatePrice(currentUser, event) : { price: 0 }
    const subtotal = item.subtotal ?? priceInfo.price * Math.max(1, item.participants?.length || 1)
    return { item, event, priceInfo, subtotal }
  })

  const totalAmount = cartWithDetails.reduce((sum, x) => sum + x.subtotal, 0)

  const handleCheckout = () => {
    onOpenChange(false)
    router.push('/mypage/cart/checkout')
  }

  if (items.length === 0) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-[440px] flex flex-col bg-white border-l-0">
          <SheetHeader className="p-8">
            <SheetTitle className="text-3xl font-black text-slate-900 tracking-tighter">CART</SheetTitle>
            <SheetDescription className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Your selection is empty</SheetDescription>
          </SheetHeader>
          <div className="flex-1 flex flex-col items-center justify-center py-12 px-8 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <ShoppingCart className="h-8 w-8 text-slate-200" />
            </div>
            <p className="text-slate-400 font-bold text-sm mb-8">カートにイベントが入っていません。</p>
            <Button variant="outline" className="rounded-full px-8 font-black border-slate-200" onClick={() => onOpenChange(false)}>
              セミナーを探す
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[440px] flex flex-col p-0 bg-white border-l-0 shadow-2xl">
        <SheetHeader className="p-8 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Cart</SheetTitle>
            <Badge className="bg-slate-900 text-white font-black rounded-full px-3">{items.length}</Badge>
          </div>
          <SheetDescription className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Review your selected seminars</SheetDescription>
          {(registrationFlow?.active || paymentType) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {registrationFlow?.active && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-black text-indigo-700 uppercase tracking-widest">
                  申込方式：{registrationFlow.registrationType}
                </span>
              )}
              {paymentType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-black text-emerald-700 uppercase tracking-widest">
                  決済：{paymentType === 'now' ? '今すぐ支払う' : '後で支払う'}
                </span>
              )}
            </div>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-4 space-y-6">
          {cartWithDetails.map(({ item, event, subtotal }) => {
            if (!event) return null
            return (
              <div
                key={item.event_id}
                className="group relative flex gap-4 animate-in fade-in slide-in-from-right-4 duration-300"
              >
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-50">
                  <img
                    src={event.thumbnail}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    alt=""
                  />
                </div>
                <div className="flex-1 min-w-0 pr-6">
                  <p className="font-black text-slate-900 text-sm leading-tight line-clamp-2 mb-1 group-hover:text-indigo-600 transition-colors">
                    {event.title}
                  </p>
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-bold text-slate-400">
                      {item.participation_type} / {item.participants?.length || 1}名
                    </p>
                  </div>
                  <p className="text-sm font-black text-slate-900 mt-2">
                    ¥{subtotal.toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => removeItem(item.event_id)}
                  className="absolute top-0 right-0 p-1 text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )
          })}
        </div>

        <div className="p-8 pt-6 border-t border-slate-50 bg-slate-50/30 space-y-6">
          <div className="space-y-1">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Amount</span>
              <span className="text-3xl font-black text-slate-900 tracking-tighter">¥{totalAmount.toLocaleString()}</span>
            </div>
            <p className="text-[10px] font-bold text-slate-400 text-right uppercase tracking-tighter opacity-60">Tax included where applicable</p>
          </div>
          <Button
            className="w-full h-16 rounded-full font-black text-base bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
            onClick={handleCheckout}
          >
            チェックアウトへ進む
          </Button>
          <p className="text-center text-[10px] font-bold text-slate-400 px-6 leading-relaxed uppercase tracking-widest opacity-60">
            Secure checkout powered by ZEUS
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
