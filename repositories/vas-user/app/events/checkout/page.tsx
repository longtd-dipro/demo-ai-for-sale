'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  CreditCard,
  Building2,
  Calendar,
  MapPin,
  Users,
  Info,
  X,
  User,
  Link2,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useEventCart, CartPaymentType } from '@/contexts/event-cart-context'
import { useRegistrationDraft } from '@/contexts/registration-draft-context'
import { getTypeBadgeLabel } from '@/lib/event-cart-types'
import { draftToCartItem, type RegistrationDraft } from '@/lib/registration-draft'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { EventPricingEngine, EventData } from '@/lib/event-pricing-engine'
import { cn } from '@/lib/utils'
import { ShoppingCart } from 'lucide-react'

import { useToast } from '@/hooks/use-toast'
import { CheckoutItemConfiguration } from '@/components/events/checkout-item-config'
import { checkMemberExistence, MemberExistenceResult } from '@/lib/member-service'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

const ZEUS_EXTERNAL_PAYMENT_URL = 'https://www.zeus.co.jp/'

const MOCK_SUB_USERS = [
  { id: 'sub-1', name: '山田花子', email: 'yamada@example.com' },
  { id: 'sub-2', name: '佐藤一郎', email: 'sato@example.com' },
]

// Extended Event type for UI
export interface UIEventData extends EventData {
  category?: string;
  speaker: string;
  speakerTitle?: string;
}

interface ValidationError {
  eventId: string
  field: string
  index?: number
  message: string
}

/** Normalize draft to CartItem for the registration form (same UI, binds to draft). */
function draftAsCartItem(
  draft: RegistrationDraft,
  applicant: { name: string; email: string },
  subtotal: number
): import('@/lib/event-cart-types').CartItem {
  const participation_type = (draft.participation_type ?? '個人') as '個人' | 'グループ' | '副登録'
  const participants =
    draft.participants.length > 0
      ? draft.participants.map((p) => ({
          name: p.name,
          email: p.email,
          message_mode: (p.message_mode ?? 'template') as 'template' | 'custom',
          template_id: p.template_id ?? null,
          message_content: p.message_content ?? '',
        }))
      : [{ name: applicant.name, email: applicant.email, message_mode: 'template' as const, template_id: null, message_content: '' }]
  const cartItem: import('@/lib/event-cart-types').CartItem = {
    event_id: draft.eventId,
    type: draft.type,
    participation_type,
    group_purchase_type: draft.group_purchase_type,
    participants,
    selected_sub_user_id: draft.selected_sub_user_id,
    seat_selection: draft.seat_selection.slice(),
    coupon_code: draft.coupon_code,
    payment_timing: draft.payment_timing ?? undefined,
    subtotal,
  }
  if (participation_type === 'グループ' && draft.ticket_quantity != null) {
    cartItem.ticket_quantity = draft.ticket_quantity
  }
  return cartItem
}

export default function CartCheckoutPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { items, removeItem, clearCart, updateItem, addItem, paymentType, setPaymentType } = useEventCart()
  const { draft, setDraft, clearDraft } = useRegistrationDraft()
  const [currentUser] = useState(mockUsers[0])
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'bank'>('credit')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCVV, setCardCVV] = useState('')
  const [cardName, setCardName] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)

  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([])
  const [isValidating, setIsValidating] = useState(false)
  const [showBankTransferModal, setShowBankTransferModal] = useState(false)
  const [showNonMemberDialog, setShowNonMemberDialog] = useState(false)
  const [nonMemberEmails, setNonMemberEmails] = useState<string[]>([])
  const [pendingNavigateToSeminarList, setPendingNavigateToSeminarList] = useState(false)
  const [pendingConfirmAfterAdd, setPendingConfirmAfterAdd] = useState(false)

  const getItemQty = (item: { participation_type?: string; ticket_quantity?: number; participants?: unknown[] }) => {
    if (item.participation_type === 'グループ' && item.ticket_quantity != null) return Math.max(1, item.ticket_quantity)
    return Math.max(1, item.participants?.length || 1)
  }

  const cartWithDetails = items.map((item) => {
    const eventRaw = mockEvents.find((e) => e.id === item.event_id)
    const event = eventRaw as (UIEventData | undefined)
    const priceInfo = eventRaw ? EventPricingEngine.calculatePrice(currentUser, eventRaw) : { price: 0 }
    const qty = getItemQty(item)
    const subtotal = priceInfo.price * qty
    return { item, event, priceInfo, subtotal }
  })

  const draftEvent = draft ? (mockEvents.find((e) => e.id === draft.eventId) as UIEventData | undefined) : undefined
  const draftPriceInfo = draftEvent ? EventPricingEngine.calculatePrice(currentUser, draftEvent) : { price: 0 }
  const draftQty = draft ? (draft.participation_type === 'グループ' && draft.ticket_quantity != null ? draft.ticket_quantity : Math.max(1, draft.participants?.length || 1)) : 0
  const draftSubtotal = draftPriceInfo.price * draftQty
  const draftItem = draft && draftEvent ? draftAsCartItem(draft, { name: currentUser.name, email: currentUser.email || '' }, draftSubtotal) : null

  const subtotalAll = cartWithDetails.reduce((sum, x) => sum + x.subtotal, 0) + (draftItem ? draftSubtotal : 0)
  const subtotal = cartWithDetails.reduce((sum, x) => sum + x.subtotal, 0)
  const tax = Math.floor(subtotalAll * 0.1)
  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0
  const total = subtotalAll + tax - couponDiscount

  // Cart-level payment type: 'now' = pay immediately, 'later' = pay after
  // Default to 'now' if not yet set
  const effectivePaymentType: CartPaymentType = paymentType ?? 'now'
  const requiresPayment = effectivePaymentType !== 'later'

  function validateRegistrationOnly(
    item: { event_id: string; participation_type?: string; ticket_quantity?: number; participants: { email?: string }[]; selected_sub_user_id?: string; seat_selection: string[] },
    event: UIEventData | undefined
  ): ValidationError[] {
    const errors: ValidationError[] = []
    if (!event) return errors
    const totalTickets = item.participation_type === 'グループ' && item.ticket_quantity != null ? item.ticket_quantity : item.participants?.length ?? 0
    const assignedCount = item.participants?.length ?? 0
    if (item.participation_type === 'グループ') {
      if (assignedCount > totalTickets) {
        errors.push({ eventId: item.event_id, field: 'participants', message: `登録参加者数（${assignedCount}名）が購入枚数（${totalTickets}枚）を超えています。購入枚数以上に登録できません。` })
      }
      (item.participants || []).slice(1).forEach((member, idx) => {
        if (!member.email?.trim()) {
          errors.push({ eventId: item.event_id, field: 'email', index: idx, message: `参加者${idx + 2}: メールアドレスは必須です` })
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email)) {
          errors.push({ eventId: item.event_id, field: 'email', index: idx, message: `参加者${idx + 2}: 有効なメールアドレスを入力してください` })
        } else if (member.email.toLowerCase() === currentUser.email?.toLowerCase()) {
          errors.push({ eventId: item.event_id, field: 'email', index: idx, message: `参加者${idx + 2}: 申込者と同じメールアドレスは使用できません` })
        }
      })
    }
    if (item.participation_type === '副登録' && !item.selected_sub_user_id) {
      errors.push({ eventId: item.event_id, field: 'subUser', message: '共同利用者を選択してください' })
    }
    const isOffline = event.type.includes('オフライン')
    const requiredSeats = item.participation_type === 'グループ' ? totalTickets : (item.participants?.length ?? 0)
    if (isOffline && (item.seat_selection?.length ?? 0) !== requiredSeats) {
      errors.push({ eventId: item.event_id, field: 'seats', message: `座席を${requiredSeats}席選択してください` })
    }
    return errors
  }

  const validateCheckout = (): ValidationError[] => {
    const errors: ValidationError[] = []
    if (draft && draftItem && draftEvent) {
      errors.push(...validateRegistrationOnly(draftItem, draftEvent))
    }
    cartWithDetails.forEach(({ item, event }) => {
      errors.push(...validateRegistrationOnly(item, event))
    })
    if (requiresPayment && paymentMethod === 'credit') {
      if (!cardNumber.trim()) errors.push({ eventId: 'global', field: 'cardNumber', message: "カード番号を入力してください" })
      if (!cardExpiry.trim()) errors.push({ eventId: 'global', field: 'cardExpiry', message: "有効期限を入力してください" })
      if (!cardCVV.trim()) errors.push({ eventId: 'global', field: 'cardCVV', message: "CVVを入力してください" })
      if (!cardName.trim()) errors.push({ eventId: 'global', field: 'cardName', message: "カード名義を入力してください" })
    }
    return errors
  }

  const handleApplyCoupon = () => {
    if (couponCode === 'EVENT2026') {
      setAppliedCoupon({ code: couponCode, discount: 10000 })
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
  }

  const handleAddDraftToCart = (opts?: { thenNavigateToSeminarList?: boolean; thenConfirmOrder?: boolean }) => {
    if (!draft || !draftEvent) return
    const draftItemForValidation = draftAsCartItem(draft, { name: currentUser.name, email: currentUser.email || '' }, draftSubtotal)
    const errs = validateRegistrationOnly(draftItemForValidation, draftEvent)
    if (!draft.participation_type || !draft.payment_timing) {
      errs.push({ eventId: draft.eventId, field: 'registration', message: '申込方式と決済区分を選択してください' })
    }
    if (draft.participation_type === '副登録' && draft.participants.length === 0) {
      errs.push({ eventId: draft.eventId, field: 'participants', message: '参加者を入力してください' })
    }
    if (draft.participation_type === 'グループ' && draft.ticket_quantity != null && draft.participants.length > draft.ticket_quantity) {
      errs.push({ eventId: draft.eventId, field: 'participants', message: `登録参加者数が購入枚数（${draft.ticket_quantity}枚）を超えています。` })
    }
    setValidationErrors(errs)
    if (errs.length > 0) {
      toast({ title: '入力エラー', description: '入力内容を確認してください', variant: 'destructive' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (opts?.thenNavigateToSeminarList) setPendingNavigateToSeminarList(true)
    if (opts?.thenConfirmOrder) setPendingConfirmAfterAdd(true)
    const allEmails = draft.participants.slice(1).map((p) => p.email).filter((e) => e && e !== currentUser.email)
    if (allEmails.length > 0) {
      setIsValidating(true)
      checkMemberExistence(allEmails)
        .then((results) => {
          const nonMembers = results.filter((r) => !r.exists).map((r) => r.email)
          if (nonMembers.length > 0) {
            setNonMemberEmails(nonMembers)
            setShowNonMemberDialog(true)
            setIsValidating(false)
            return
          }
          addDraftToCartAndClear(opts)
        })
        .catch((e) => {
          console.error('Member check failed', e)
          setIsValidating(false)
        })
    } else {
      addDraftToCartAndClear(opts)
    }
  }

  const addDraftToCartAndClear = (opts?: { thenNavigateToSeminarList?: boolean; thenConfirmOrder?: boolean }) => {
    if (!draft || !draftEvent) return
    setIsValidating(false)
    const priceInfo = EventPricingEngine.calculatePrice(currentUser, draftEvent)
    const qty = draft.participation_type === 'グループ' && draft.ticket_quantity != null ? draft.ticket_quantity : Math.max(1, draft.participants?.length || 1)
    const subtotal = priceInfo.price * qty
    const applicant = { name: currentUser.name, email: currentUser.email || '' }
    addItem(draftToCartItem(draft, subtotal, applicant))
    clearDraft()
    if (!opts?.thenNavigateToSeminarList && !opts?.thenConfirmOrder) {
      toast({ title: 'カートに追加しました', description: '申し込み内容を確定しました' })
    }
    if (opts?.thenNavigateToSeminarList || pendingNavigateToSeminarList) {
      setPendingNavigateToSeminarList(false)
      router.push('/events')
    }
    if (opts?.thenConfirmOrder || pendingConfirmAfterAdd) {
      setPendingConfirmAfterAdd(false)
      setTimeout(() => handleConfirmOrder(), 150)
    }
  }

  const handleConfirmOrder = async () => {
    const errors = validateCheckout()
    setValidationErrors(errors)

    if (errors.length > 0) {
      toast({ title: "入力エラー", description: "入力内容を確認してください", variant: "destructive" })
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    // Member existence check for all group participants
    setIsValidating(true)
    const allEmails = items.flatMap(it => it.participants.map(p => p.email)).filter(e => e && e !== currentUser.email)

    if (allEmails.length > 0) {
      try {
        const results = await checkMemberExistence(allEmails)
        const nonMembers = results.filter(r => !r.exists).map(r => r.email)
        if (nonMembers.length > 0) {
          setNonMemberEmails(nonMembers)
          setShowNonMemberDialog(true)
          setIsValidating(false)
          return
        }
      } catch (e) {
        console.error("Member check failed", e)
      }
    }

    performFinalize()
  }

  const performFinalize = () => {
    setIsValidating(false)
    if (paymentMethod === 'bank') {
      setShowBankTransferModal(true)
      return
    }
    clearCart()
    router.push('/events/complete')
  }

  const handleProceedToBankPayment = () => {
    setShowBankTransferModal(false)
    clearCart()
    window.open(ZEUS_EXTERNAL_PAYMENT_URL, '_blank', 'noopener,noreferrer')
    router.push('/events/complete')
  }

  if (items.length === 0 && !draft) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1440px] mx-auto px-6 py-20 text-center">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
            <ShoppingCart className="h-10 w-10 text-slate-300" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">カートが空です</h2>
          <p className="text-slate-500 mb-10 font-medium">セミナーをカートに追加してからお申し込みください。</p>
          <Button asChild size="lg" className="rounded-full px-10 bg-[linear-gradient(137.55deg,#8770FF_6.17%,#A770FF_48.25%,#FF7EDA_93.83%)] hover:brightness-110 text-white shadow-[0_8px_13px_rgba(135,112,255,0.4)] font-black">
            <Link href="/events">セミナーを探す</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-32">
      {/* Premium Minimal Header */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-[1280px] mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/events" className="flex items-center text-sm font-black text-slate-400 hover:text-[#8770FF] transition-colors uppercase tracking-widest">
            <ArrowLeft className="w-4 h-4 mr-2" />
            戻る
          </Link>
          <h1 className="text-xl font-black text-slate-900 tracking-tighter">CHECKOUT</h1>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xs font-black text-slate-400">
            {items.length}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 py-12">
        {/* Error Summary Banner */}
        {validationErrors.length > 0 && (
          <Alert variant="destructive" className="mb-10 rounded-3xl bg-red-50 border-red-200 animate-in fade-in slide-in-from-top-4">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <AlertDescription className="text-red-900 font-bold ml-2">
              入力内容に誤りがあります。内容をご確認の上、再度お試しください。
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* LEFT COLUMN: Items, Personal Info, Payment */}
          <div className="lg:col-span-8 space-y-10">

            {/* 1. Login Information Section */}
            <section className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">01</div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">ログイン情報</h2>
              </div>
              <Card className="rounded-[32px] border-none shadow-sm overflow-hidden">
                <CardContent className="p-8 flex items-center justify-between bg-white">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-2xl font-black text-[#8770FF]">
                      {currentUser.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">現在ログイン中</p>
                      <p className="text-lg font-black text-slate-900">{currentUser.name}</p>
                      <p className="text-sm font-medium text-slate-500">{currentUser.email}</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-600 border-none font-bold px-4 py-1 rounded-full text-[10px]">
                    VERIFIED
                  </Badge>
                </CardContent>
              </Card>
            </section>

            {/* 2. 決済区分 — カート全体で一括設定 */}
            <section className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">02</div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">決済区分</h2>
                  <p className="text-xs font-bold text-slate-500 mt-1">カート内のすべてのセミナーに適用されます</p>
                </div>
              </div>
              <Card className="rounded-[32px] border-none shadow-sm overflow-hidden">
                <CardContent className="p-8 bg-white">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {([
                      { id: 'now' as CartPaymentType, label: '今すぐ支払う', sub: '申込後すぐに決済します', emoji: '⚡' },
                      { id: 'later' as CartPaymentType, label: '後で支払う', sub: 'マイページから後日お支払い', emoji: '🕐' },
                    ] as const).map(({ id, label, sub, emoji }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentType(id)}
                        className={cn(
                          'w-full flex items-center gap-4 p-6 rounded-2xl border-2 transition-all text-left',
                          effectivePaymentType === id
                            ? 'border-[#8770FF] bg-indigo-50 ring-4 ring-[#8770FF]/5 shadow-inner'
                            : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 transition-colors',
                          effectivePaymentType === id ? 'bg-[#8770FF]' : 'bg-slate-100'
                        )}>
                          {emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-slate-900 text-sm">{label}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{sub}</p>
                        </div>
                        {effectivePaymentType === id && (
                          <div className="w-6 h-6 rounded-full bg-[#8770FF] flex items-center justify-center text-white text-xs font-black flex-shrink-0">✓</div>
                        )}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 3. Order Items（draft 時は申込設定フォーム／カートのみ時は読取専用） */}
            <section className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">03</div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">お申し込み内容</h2>
                  <p className="text-xs font-bold text-slate-500 mt-1">
                    {draft ? '申込内容を入力し、カートに追加してください。' : 'ご注文内容（変更する場合は削除のうえ、再度お申し込みください）'}
                  </p>
                </div>
              </div>
              <div className="space-y-8">
                {/* Draft: full registration form */}
                {draft && draftItem && draftEvent && (
                  <Card className="rounded-[40px] border-none shadow-sm overflow-hidden border-2 border-indigo-200 bg-indigo-50/30">
                    <CardContent className="p-8 bg-white">
                      <div className="flex flex-col sm:flex-row gap-8">
                        <div className="w-full sm:w-32 h-40 sm:h-32 rounded-[24px] overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100 shadow-sm relative">
                          <img src={draftEvent?.thumbnail || "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=200&auto=format&fit=crop"} className="w-full h-full object-cover" alt="" />
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-[#8770FF] text-white text-[8px] font-black">申込設定中</Badge>
                          </div>
                        </div>
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-xl font-black text-slate-900 leading-[1.2] mb-1">{draftEvent?.title}</h3>
                              <div className="flex flex-wrap gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3 text-[#8770FF]" /> {draftEvent?.startDate}</span>
                                <span className="flex items-center gap-1.5 text-[#8770FF] bg-indigo-50 px-2 py-0.5 rounded-full"><Users className="h-3 w-3" /> {draftItem.participation_type}: {draftItem.participation_type === 'グループ' && draftItem.ticket_quantity != null ? `${draftItem.ticket_quantity}枚` : `${draftItem.participants?.length || 1}名`}</span>
                              </div>
                            </div>
                          </div>
                          {/* 申込方式の3択はイベント詳細から遷移した場合は非表示（すでに選択済み）。グループ情報・共同利用者選択は CheckoutItemConfiguration で表示 */}
                          {!draft.participation_type && (
                            <div className="space-y-3">
                              <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">申込方式を選択してください</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {[
                                  { id: '個人' as const, label: '個人申込', sub: '自分のみ参加', icon: User, color: 'indigo' },
                                  { id: 'グループ' as const, label: 'グループ申込', sub: '複数名で参加（代理登録）', icon: Users, color: 'emerald' },
                                  { id: '副登録' as const, label: '副登録あり', sub: '既存の共同利用者を選択', icon: Link2, color: 'purple' },
                                ].map(({ id, label, sub, icon: Icon, color }) => (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => {
                                      const applicant = { name: currentUser.name, email: currentUser.email || '', message_mode: 'template' as const, template_id: null, message_content: '' }
                                      if (id === '個人') setDraft({ ...draft, participation_type: '個人', participants: [applicant], payment_timing: draft.payment_timing ?? 'now', selected_sub_user_id: undefined, group_purchase_type: undefined, seat_selection: [] })
                                      else if (id === 'グループ') setDraft({ ...draft, participation_type: 'グループ', ticket_quantity: 2, participants: [applicant], group_purchase_type: 'proxy', selected_sub_user_id: undefined, seat_selection: draft.seat_selection.slice(0, 2) })
                                      else setDraft({ ...draft, participation_type: '副登録', participants: [applicant, { name: '', email: '', message_mode: 'template', template_id: null, message_content: '' }], selected_sub_user_id: '', group_purchase_type: undefined, seat_selection: draft.seat_selection.slice(0, 2) })
                                    }}
                                    className={cn(
                                      'w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-3',
                                      draft.participation_type === id ? (color === 'indigo' ? 'border-[#8770FF] bg-indigo-50 shadow-sm' : color === 'emerald' ? 'border-emerald-500 bg-emerald-50 shadow-sm' : 'border-[#8770FF] bg-purple-50 shadow-sm') : 'border-slate-200 hover:border-slate-300'
                                    )}
                                  >
                                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0', draft.participation_type === id ? (color === 'indigo' ? 'bg-[#8770FF]' : color === 'emerald' ? 'bg-emerald-600' : 'bg-[#8770FF]') : 'bg-slate-200')}>
                                      <Icon className={cn('h-5 w-5', draft.participation_type === id ? 'text-white' : 'text-slate-400')} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-bold text-slate-900 text-sm">{label}</p>
                                      <p className="text-[10px] text-slate-500">{sub}</p>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          <CheckoutItemConfiguration
                            item={draftItem}
                            event={draftEvent}
                            currentUser={currentUser}
                            subUserList={MOCK_SUB_USERS}
                            onUpdate={(patch) => setDraft({ ...draft, ...patch })}
                            validationErrors={validationErrors.filter(e => e.eventId === draft.eventId)}
                          />
                          <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                            <p className="text-2xl font-black text-slate-900 tracking-tighter">¥{draftSubtotal.toLocaleString()}</p>
                            <Link href={`/events/${draft.eventId}`} className="text-xs font-black text-[#8770FF] hover:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                              イベント詳細へ <Info className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {/* Cart items: read-only */}
                {cartWithDetails.map(({ item, event, subtotal }) => (
                  <Card key={item.event_id} className="rounded-[40px] border-none shadow-sm overflow-hidden group hover:shadow-xl transition-all duration-500">
                    <CardContent className="p-8 bg-white">
                      <div className="flex flex-col sm:flex-row gap-8">
                        <div className="w-full sm:w-32 h-40 sm:h-32 rounded-[24px] overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100 shadow-sm relative">
                          <img
                            src={event?.thumbnail || "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=200&auto=format&fit=crop"}
                            className="w-full h-full object-cover"
                            alt=""
                          />
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-white/80 backdrop-blur-md text-[8px] font-black text-slate-900 border-none px-2 py-0.5">
                              {event?.category || "EVENT"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-xl font-black text-slate-900 leading-[1.2] mb-1">
                                {event?.title}
                              </h3>
                              <div className="flex flex-wrap gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3 text-[#8770FF]" /> {event?.startDate}</span>
                                <span className="flex items-center gap-1.5 text-[#8770FF] bg-indigo-50 px-2 py-0.5 rounded-full"><Users className="h-3 w-3" /> {item.participation_type}: {item.participation_type === 'グループ' && item.ticket_quantity != null ? `${item.ticket_quantity}枚` : `${item.participants?.length || 1}名`}</span>
                                <span className="flex items-center gap-1.5 text-slate-500">
                                  決済: {item.payment_timing === 'now' ? '今すぐ支払う' : item.payment_timing === 'later' ? '後で支払う' : '別々に支払う'}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => removeItem(item.event_id)}
                              className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all border border-slate-100"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">決済区分（このセミナー）</p>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { id: 'now' as const, label: '今すぐ支払う' },
                                { id: 'later' as const, label: '後で支払う' },
                                { id: 'separate' as const, label: '別々に支払う' },
                              ].map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => updateItem(item.event_id, { payment_timing: opt.id })}
                                  className={cn(
                                    'px-3 py-1.5 rounded-lg text-sm font-semibold transition-all border',
                                    item.payment_timing === opt.id
                                      ? 'bg-[#8770FF] text-white border-[#8770FF]'
                                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                            <p className="text-2xl font-black text-slate-900 tracking-tighter">¥{subtotal.toLocaleString()}</p>
                            <Link href={`/events/${item.event_id}`} className="text-xs font-black text-[#8770FF] hover:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                              イベント詳細へ <Info className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* 4. 支払い方法（今すぐ支払うのときのみ表示） */}
            {requiresPayment && (
            <section className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">04</div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">支払い方法</h2>
              </div>
              <Card className="rounded-[32px] border-none shadow-sm overflow-hidden">
                <CardContent className="p-8 bg-white space-y-8">
                  <RadioGroup value={paymentMethod} onValueChange={(v: 'credit' | 'bank') => setPaymentMethod(v)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={cn(
                      "relative flex items-center gap-4 p-6 rounded-2xl border-2 transition-all cursor-pointer",
                      paymentMethod === 'credit' ? "border-[#8770FF] bg-indigo-50 ring-4 ring-[#8770FF]/5 shadow-inner" : "border-slate-100 hover:border-slate-200"
                    )} onClick={() => setPaymentMethod('credit')}>
                      <RadioGroupItem value="credit" id="credit" className="sr-only" />
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-colors", paymentMethod === 'credit' ? "bg-[#8770FF] text-white" : "bg-slate-50 text-slate-400")}>
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-black text-slate-900">クレジットカード</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Instant Access</p>
                      </div>
                      {paymentMethod === 'credit' && <div className="w-5 h-5 rounded-full bg-[#8770FF] flex items-center justify-center text-white text-[10px] font-black">✓</div>}
                    </div>

                    <div className={cn(
                      "relative flex items-center gap-4 p-6 rounded-2xl border-2 transition-all cursor-pointer",
                      paymentMethod === 'bank' ? "border-[#8770FF] bg-indigo-50 ring-4 ring-[#8770FF]/5 shadow-inner" : "border-slate-100 hover:border-slate-200"
                    )} onClick={() => setPaymentMethod('bank')}>
                      <RadioGroupItem value="bank" id="bank" className="sr-only" />
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-colors", paymentMethod === 'bank' ? "bg-[#8770FF] text-white" : "bg-slate-50 text-slate-400")}>
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-black text-slate-900">銀行振込</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Within 3 Days</p>
                      </div>
                      {paymentMethod === 'bank' && <div className="w-5 h-5 rounded-full bg-[#8770FF] flex items-center justify-center text-white text-[10px] font-black">✓</div>}
                    </div>
                  </RadioGroup>

                  {paymentMethod === 'credit' && (
                    <div className="space-y-6 pt-6 border-t border-indigo-50 animate-in fade-in slide-in-from-top-4 duration-500">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-1 md:col-span-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">カード番号</Label>
                          <Input
                            placeholder="XXXX XXXX XXXX XXXX"
                            value={cardNumber}
                            onChange={e => setCardNumber(e.target.value)}
                            className={cn("h-12 rounded-xl bg-slate-50 border-none focus-visible:ring-[#8770FF] font-bold", validationErrors.find(e => e.field === 'cardNumber') && "ring-2 ring-red-500")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">有効期限 (MM/YY)</Label>
                          <Input
                            placeholder="00 / 00"
                            value={cardExpiry}
                            onChange={e => setCardExpiry(e.target.value)}
                            className={cn("h-12 rounded-xl bg-slate-50 border-none focus-visible:ring-[#8770FF] font-bold text-center", validationErrors.find(e => e.field === 'cardExpiry') && "ring-2 ring-red-500")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">CVV</Label>
                          <Input
                            placeholder="XXX"
                            value={cardCVV}
                            onChange={e => setCardCVV(e.target.value)}
                            className={cn("h-12 rounded-xl bg-slate-50 border-none focus-visible:ring-[#8770FF] font-bold text-center", validationErrors.find(e => e.field === 'cardCVV') && "ring-2 ring-red-500")}
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">カード名義</Label>
                          <Input
                            placeholder="TARO YAMADA"
                            value={cardName}
                            onChange={e => setCardName(e.target.value)}
                            className={cn("h-12 rounded-xl bg-slate-50 border-none focus-visible:ring-[#8770FF] font-bold uppercase", validationErrors.find(e => e.field === 'cardName') && "ring-2 ring-red-500")}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4 p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <Info className="h-5 w-5 text-[#8770FF] flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-indigo-900 font-bold leading-relaxed">
                      安全な決済を保証するため、カード情報はZEUS（決済代行会社）によって高度に暗号化されます。当システムにカード情報が保存されることはありません。
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>
            )}
            {!requiresPayment && (items.length > 0 || draft) && (
              <section className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">04</div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">後で支払う</h2>
                </div>
                <Card className="rounded-[32px] border-none shadow-sm overflow-hidden">
                  <CardContent className="p-8 bg-white">
                    <p className="text-sm font-bold text-slate-600">後払いを選択しました。支払い情報の入力は不要です。申し込み確定後、マイページからお支払いいただけます。</p>
                  </CardContent>
                </Card>
              </section>
            )}
          </div>

          {/* RIGHT COLUMN: Order Summary (Sticky) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <Card className="rounded-[40px] border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] overflow-hidden">
              <CardContent className="p-10 space-y-10 bg-white">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">ご注文内容</h2>
                {!requiresPayment && (
                  <p className="text-sm font-bold text-slate-600">後で支払う</p>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                    <span>小計</span>
                    <span className="text-slate-900">¥{subtotalAll.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                    <span>消費税 (10%)</span>
                    <span className="text-slate-900">¥{tax.toLocaleString()}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between items-center text-sm font-black text-emerald-600">
                      <span>クーポン割引</span>
                      <span>-¥{couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="h-px bg-slate-100 my-6" />
                  <div className="flex justify-between items-end">
                    <span className="text-sm font-black text-slate-400 uppercase tracking-widest">合計金額</span>
                    <span className="text-4xl font-black text-slate-900 tracking-tighter">¥{total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">プロモーションコード</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="CODE2026"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value)}
                        className="h-11 rounded-xl bg-slate-50 border-none font-bold placeholder:text-slate-300"
                      />
                      <Button
                        variant="outline"
                        onClick={appliedCoupon ? handleRemoveCoupon : handleApplyCoupon}
                        className="h-11 rounded-xl font-black px-6 border-slate-200 hover:bg-slate-50"
                      >
                        {appliedCoupon ? "削除" : "適用"}
                      </Button>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    disabled={isValidating}
                    onClick={() => {
                      if (draft) handleAddDraftToCart({ thenConfirmOrder: true })
                      else handleConfirmOrder()
                    }}
                    className="w-full h-16 rounded-full font-black text-lg bg-[linear-gradient(137.55deg,#8770FF_6.17%,#A770FF_48.25%,#FF7EDA_93.83%)] hover:brightness-110 text-white shadow-[0_8px_13px_rgba(135,112,255,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98] mt-4"
                  >
                    {isValidating ? "確認中..." : "決済を確定する"}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    disabled={isValidating}
                    onClick={() => {
                      if (draft) handleAddDraftToCart({ thenNavigateToSeminarList: true })
                      else router.push('/events')
                    }}
                    className="w-full h-14 rounded-full font-black text-lg border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    カートに追加しセミナー一覧に戻す
                  </Button>
                  <p className="text-center text-[10px] font-bold text-slate-400 px-6 leading-relaxed">
                    「申し込みを確定する」をクリックすることで、当サービスおよび支払い代行会社の<Link href="#" className="underline">利用規約</Link>に同意したものとみなされます。
                  </p>
                </div>

                <div className="p-6 bg-emerald-50 rounded-[24px] border border-emerald-100 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <Badge variant="outline" className="bg-white border-emerald-200 text-[10px] font-black">SECURE</Badge>
                    <span className="text-[10px] font-black uppercase tracking-widest">256-bit SSL</span>
                  </div>
                  <p className="text-[10px] font-bold text-emerald-800 leading-relaxed uppercase tracking-tighter opacity-80">
                    EVERY TRANSACTION IS SECURELY PROCESSED AND MONITORED TO PREVENT FRAUD.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>


      {/* 銀行振込確認モーダル */}
      <Dialog open={showBankTransferModal} onOpenChange={setShowBankTransferModal}>
        <DialogContent className="sm:max-w-md rounded-[32px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-slate-900 tracking-tight">社外ページに移動します</DialogTitle>
            <DialogDescription asChild>
              <div className="text-sm font-bold text-slate-600 leading-relaxed pt-2">
                これより先はZEUS（決済代行会社）のセキュリティで保護されたページに移動します。
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row gap-2 sm:justify-end mt-4">
            <Button variant="outline" className="rounded-full font-bold" onClick={() => setShowBankTransferModal(false)}>
              キャンセル
            </Button>
            <Button
              className="bg-[linear-gradient(137.55deg,#8770FF_6.17%,#A770FF_48.25%,#FF7EDA_93.83%)] hover:brightness-110 text-white shadow-[0_8px_13px_rgba(135,112,255,0.4)] rounded-full font-black px-8"
              onClick={handleProceedToBankPayment}
            >
              手続きを進む
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Non-Member Confirmation Modal */}
      <Dialog open={showNonMemberDialog} onOpenChange={setShowNonMemberDialog}>
        <DialogContent className="sm:max-w-md rounded-[32px]">
          <DialogHeader>
            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mb-4">
              <Info className="h-6 w-6 text-amber-600" />
            </div>
            <DialogTitle className="text-xl font-black text-slate-900 tracking-tight">未登録のメールアドレスが含まれています</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-4 pt-2">
                <p className="text-sm font-bold text-slate-600 leading-relaxed">
                  以下のメールアドレスは現在当サービスに登録されていません。このまま申し込みを続けますか？
                </p>
                <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                  {nonMemberEmails.map(email => (
                    <div key={email} className="text-xs font-black text-slate-900 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      {email}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] font-black text-slate-400 leading-relaxed uppercase tracking-widest">
                  ※ チケットは配布されますが、受講には会員登録が必要です。
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button variant="outline" className="flex-1 rounded-full font-bold h-12" onClick={() => setShowNonMemberDialog(false)}>
              修正する
            </Button>
            <Button
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-black h-12"
              onClick={() => {
                setShowNonMemberDialog(false)
                if (draft) addDraftToCartAndClear({ thenNavigateToSeminarList: pendingNavigateToSeminarList, thenConfirmOrder: pendingConfirmAfterAdd })
                else performFinalize()
              }}
            >
              このまま続ける
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
