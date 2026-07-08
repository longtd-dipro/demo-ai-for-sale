'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { CartItem } from '@/lib/event-cart-types'
import { CART_STORAGE_KEY } from '@/lib/event-cart-types'

const CART_PAYMENT_TYPE_KEY = 'mypage_cart_payment_type'

/** 連続申込フロー: 1件目で決めた申込方式を以降も固定する */
export type RegistrationFlowType = '個人申込' | 'グループ申込' | '副登録あり'

export type RegistrationFlow = {
  active: boolean
  registrationType: RegistrationFlowType
} | null

/** カート全体で共有する決済区分 */
export type CartPaymentType = 'now' | 'later'

function participationTypeToFlowType(participation_type: string): RegistrationFlowType {
  if (participation_type === 'グループ') return 'グループ申込'
  if (participation_type === '副登録') return '副登録あり'
  return '個人申込'
}

type EventCartContextValue = {
  items: CartItem[]
  count: number
  /** 連続申込フロー状態。カートに1件以上あるとき active=true、申込方式は1件目に合わせる。カート空でリセット */
  registrationFlow: RegistrationFlow
  /** カート全体で共有する決済区分。カート空でリセット */
  paymentType: CartPaymentType | null
  setPaymentType: (type: CartPaymentType) => void
  addItem: (item: Omit<CartItem, 'subtotal'> & { subtotal: number }) => void
  removeItem: (eventId: string) => void
  updateItem: (eventId: string, patch: Partial<CartItem>) => void
  isInCart: (eventId: string) => boolean
  clearCart: () => void
}

const EventCartContext = createContext<EventCartContextValue | null>(null)

function loadFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveToStorage(items: CartItem[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {}
}

function loadPaymentTypeFromStorage(): CartPaymentType | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(CART_PAYMENT_TYPE_KEY)
    if (raw === 'now' || raw === 'later') return raw
    return null
  } catch {
    return null
  }
}

function savePaymentTypeToStorage(type: CartPaymentType | null) {
  if (typeof window === 'undefined') return
  try {
    if (type == null) localStorage.removeItem(CART_PAYMENT_TYPE_KEY)
    else localStorage.setItem(CART_PAYMENT_TYPE_KEY, type)
  } catch {}
}

export function EventCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [paymentType, setPaymentTypeState] = useState<CartPaymentType | null>(null)

  useEffect(() => {
    setItems(loadFromStorage())
    setPaymentTypeState(loadPaymentTypeFromStorage())
  }, [])

  useEffect(() => {
    saveToStorage(items)
    // Auto-reset paymentType when cart is emptied
    if (items.length === 0) {
      setPaymentTypeState(null)
      savePaymentTypeToStorage(null)
    }
  }, [items])

  useEffect(() => {
    savePaymentTypeToStorage(paymentType)
  }, [paymentType])

  const addItem = useCallback((item: Omit<CartItem, 'subtotal'> & { subtotal: number }) => {
    const full = item as CartItem
    if (!full.participation_type || !full.payment_timing || !full.participants?.length) {
      if (typeof window !== 'undefined') console.warn('[EventCart] addItem rejected: registration must be fully configured (participation_type, payment_timing, participants).')
      return
    }
    setItems((prev) => {
      if (prev.some((i) => i.event_id === full.event_id)) return prev
      return [...prev, full]
    })
  }, [])

  const removeItem = useCallback((eventId: string) => {
    setItems((prev) => prev.filter((i) => i.event_id !== eventId))
  }, [])

  const updateItem = useCallback((eventId: string, patch: Partial<CartItem>) => {
    setItems((prev) =>
      prev.map((i) => (i.event_id === eventId ? { ...i, ...patch } : i))
    )
  }, [])

  const isInCart = useCallback(
    (eventId: string) => items.some((i) => i.event_id === eventId),
    [items]
  )

  const setPaymentType = useCallback((type: CartPaymentType) => {
    setPaymentTypeState(type)
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setPaymentTypeState(null)
    savePaymentTypeToStorage(null)
  }, [])

  const registrationFlow: RegistrationFlow = useMemo(() => {
    if (items.length === 0) return null
    const first = items[0]
    return {
      active: true,
      registrationType: participationTypeToFlowType(first.participation_type),
    }
  }, [items])

  const value: EventCartContextValue = {
    items,
    count: items.length,
    registrationFlow,
    paymentType,
    setPaymentType,
    addItem,
    removeItem,
    updateItem,
    isInCart,
    clearCart,
  }

  return (
    <EventCartContext.Provider value={value}>
      {children}
    </EventCartContext.Provider>
  )
}

export function useEventCart() {
  const ctx = useContext(EventCartContext)
  if (!ctx) throw new Error('useEventCart must be used within EventCartProvider')
  return ctx
}
