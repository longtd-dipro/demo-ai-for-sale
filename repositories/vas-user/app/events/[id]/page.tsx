'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Suspense } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, MapPin, Monitor, Users, Clock, AlertCircle, ShoppingCart } from 'lucide-react'

const STORAGE_KEY_PREFIX_APPLICATION_METHOD = 'mypage_event_application_method_'
type ApplicationMethod = '個人申込' | 'グループ申込' | '副登録あり'

function getLockedTooltip(registrationType: ApplicationMethod): string {
  return `この申込フローでは「${registrationType}」が選択されています。他の申込方式は選択できません。`
}

const ADD_TO_CART_DISABLED_TOOLTIP = 'グループ申込・副登録ありの場合はカートを利用できません。'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useEventCart } from '@/contexts/event-cart-context'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { DUMMY_SEMINARS } from '@/lib/dummy-seminar-data'
import { EventPricingEngine, EventData } from '@/lib/event-pricing-engine'
import { useRegistrationDraft } from '@/contexts/registration-draft-context'
import { createEmptyDraft } from '@/lib/registration-draft'

// Extended Event type for UI
interface UIEventData extends EventData {
    category?: string;
    speaker: string;
    speakerTitle?: string;
}

function EventDetailContent() {
    const params = useParams()
    const router = useRouter()
    const { setDraft } = useRegistrationDraft()
    const { addItem, registrationFlow, count: cartCount } = useEventCart()
    const eventId = params.id as string

    const [currentUser] = useState(mockUsers[0])
    const event = mockEvents.find(e => e.id === eventId) as UIEventData | undefined
    // Reuse list-page thumbnail (Unsplash) — mock event thumbnails point to /api/placeholder which 404s.
    const listThumbnail = (() => {
        const n = parseInt(String(eventId).replace('event-', ''), 10)
        if (!Number.isFinite(n) || n <= 0) return undefined
        return DUMMY_SEMINARS[(n - 1) % DUMMY_SEMINARS.length]?.thumbnail
    })()

    const [selectedMethod, setSelectedMethod] = useState<ApplicationMethod>(() => {
        if (typeof window === 'undefined') return '個人申込'
        const key = `${STORAGE_KEY_PREFIX_APPLICATION_METHOD}${eventId}`
        const saved = window.sessionStorage.getItem(key) as ApplicationMethod | null
        return saved === '個人申込' || saved === 'グループ申込' || saved === '副登録あり' ? saved : '個人申込'
    })

    useEffect(() => {
        if (typeof window !== 'undefined' && eventId && !registrationFlow?.active) {
            window.sessionStorage.setItem(`${STORAGE_KEY_PREFIX_APPLICATION_METHOD}${eventId}`, selectedMethod)
        }
    }, [selectedMethod, eventId, registrationFlow?.active])

    const isFlowLocked = !!registrationFlow?.active
    const effectiveMethod: ApplicationMethod = isFlowLocked ? registrationFlow!.registrationType : selectedMethod

    if (!event) {
        return <div>Event not found</div>
    }

    const basePriceInfo = EventPricingEngine.calculatePrice(currentUser, event)
    const pricePerPerson = basePriceInfo.price
    const occupancyRate = event.capacity ? (event.currentAttendees! / event.capacity) * 100 : 0
    const isAlmostFull = occupancyRate >= 90

    /** Configure registration on checkout, then proceed. */
    const handleBuyNow = () => {
        const draft = createEmptyDraft(eventId, event.type)
        const applicant = { name: currentUser.name, email: currentUser.email || '', message_mode: 'template' as const, template_id: null, message_content: '' }
        
        if (effectiveMethod === '個人申込') {
            draft.participation_type = '個人'
            draft.participants = [applicant]
            draft.payment_timing = 'now'
        } else if (effectiveMethod === 'グループ申込') {
            draft.participation_type = 'グループ'
            draft.ticket_quantity = 2
            draft.participants = [applicant]
            draft.group_purchase_type = 'proxy'
        } else if (effectiveMethod === '副登録あり') {
            draft.participation_type = '副登録'
            draft.participants = [applicant, { name: '', email: '', message_mode: 'template', template_id: null, message_content: '' }]
            draft.selected_sub_user_id = ''
        }

        setDraft(draft)
        router.push('/events/checkout')
    }

    const handleAddToCart = () => {
        if (effectiveMethod !== '個人申込') return
        const draft = createEmptyDraft(eventId, event.type)
        draft.participation_type = '個人'
        draft.payment_timing = 'now'
        
        const priceInfo = EventPricingEngine.calculatePrice(currentUser, event)
        const subtotal = priceInfo.price
        const applicant = { name: currentUser.name, email: currentUser.email || '' }
        
        import('@/lib/registration-draft').then(({ draftToCartItem }) => {
            addItem(draftToCartItem(draft, subtotal, applicant))
            // Defer redirect so React commits cart state first; badge then shows correct count on next page
            setTimeout(() => router.push('/events'), 0)
        })
    }

    return (
        <div className="min-h-screen bg-white pb-32">
            {/* Minimal Header */}
            <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
                <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/events" className="flex items-center text-sm font-bold text-slate-600 hover:text-[#8770FF] transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        ＜ セミナー一覧に戻る
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link
                            href="/events"
                            className="relative flex items-center justify-center w-10 h-10 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
                            aria-label="カート"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {cartCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#8770FF] text-white text-xs font-bold border-2 border-white">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </Link>
                        <Badge variant="outline" className="text-xs font-bold border-slate-200">
                            {event.category}
                        </Badge>
                        <h1 className="text-sm font-black text-slate-900 truncate max-w-[300px]">{event.title}</h1>
                    </div>
                </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-6 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                    {/* Column 1: Visual Area (25%) */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className="aspect-[4/5] rounded-[32px] overflow-hidden bg-slate-100 shadow-2xl border border-slate-200 group relative">
                            <img
                                src={listThumbnail
                                    || (event.thumbnail && !event.thumbnail.startsWith('/api/placeholder') ? event.thumbnail : undefined)
                                    || "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=1000&auto=format&fit=crop"}
                                alt={event.title}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                                <Button className="w-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-full">
                                    プレビュー動画を見る
                                </Button>
                            </div>
                        </div>

                        {/* Gallery Mock */}
                        <div className="grid grid-cols-3 gap-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="aspect-square rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden cursor-pointer hover:border-[#8770FF] transition-colors">
                                    <img
                                        src={`https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=400&auto=format&fit=crop&sig=${i}`}
                                        alt=""
                                        className="w-full h-full object-cover opacity-60 hover:opacity-100 transition-opacity"
                                    />
                                </div>
                            ))}
                        </div>

                        <Card className="border-none bg-slate-50 rounded-[24px]">
                            <CardContent className="p-6">
                                <h3 className="text-sm font-black text-slate-900 mb-4">講師プロフィール</h3>
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-xl font-bold text-[#8770FF]">
                                        {event.speaker?.charAt(0) || 'S'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{event.speaker || '講師名未設定'}</p>
                                        <p className="text-xs text-slate-500">{event.speakerTitle || "メイン講師"}</p>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed italic">
                                    「理論だけでなく、明日から使える実践的なスキルの習得」をモットーに、これまで3,000名以上の受講生を指導。
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Column 2: Information Area (50%) */}
                    <div className="lg:col-span-6 space-y-10">
                        <section>
                            <div className="flex items-center gap-3 mb-4">
                                <Badge className="bg-[#8770FF] text-white border-none font-black px-4 py-1 rounded-full uppercase text-[10px] tracking-widest">
                                    {event.type}
                                </Badge>
                                {isAlmostFull && (
                                    <Badge className="bg-red-100 text-red-600 border-red-200 font-bold px-4 py-1 rounded-full text-[10px]">
                                        残席わずか
                                    </Badge>
                                )}
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-6 leading-[1.1]">
                                {event.title}
                            </h2>
                            <p className="text-lg text-slate-600 font-medium leading-relaxed">
                                {event.description}
                            </p>
                        </section>

                        <div className="grid grid-cols-2 gap-8 py-8 border-y border-slate-100">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                                    <Calendar className="h-5 w-5 text-[#8770FF]" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">開催日</p>
                                    <p className="text-sm font-bold text-slate-900">{event.startDate}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                                    <Clock className="h-5 w-5 text-[#8770FF]" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">開催時間</p>
                                    <p className="text-sm font-bold text-slate-900">13:00 〜 17:00 (4時間)</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                                    <MapPin className="h-5 w-5 text-[#8770FF]" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">場所</p>
                                    <p className="text-sm font-bold text-slate-900">{event.venue?.name || "オンライン (Zoom)"}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                                    <Users className="h-5 w-5 text-[#8770FF]" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">定員</p>
                                    <p className="text-sm font-bold text-slate-900">{event.capacity}名（現在 {event.currentAttendees}名）</p>
                                </div>
                            </div>
                        </div>

                        <section className="space-y-6">
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">カリキュラム / アジェンダ</h3>
                            <div className="space-y-4">
                                {[
                                    { time: "13:00 - 13:30", title: "イントロダクションと本コースのゴール", detail: "オリエンテーションを行い、受講生同士のネットワーキングも含めた導入を行います。" },
                                    { time: "13:30 - 14:45", title: "基礎理論の徹底解説", detail: "本テーマにおける最も重要なコンセプトについて、具体的事例を交えて解説します。" },
                                    { time: "15:00 - 16:30", title: "実践ワークショップ", detail: "学んだ理論を実際にワークシートを使いながら自分のビジネスに当てはめ、アウトプットを作成します。" },
                                    { time: "16:30 - 17:00", title: "Q&A セッション & 総括", detail: "講師への直接質問や、今後のアクションプランの策定を行います。" }
                                ].map((item, i) => (
                                    <div key={i} className="group flex gap-6 p-6 rounded-[24px] hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                                        <div className="text-sm font-black text-[#8770FF] whitespace-nowrap pt-1">
                                            {item.time}
                                        </div>
                                        <div>
                                            <h4 className="text-base font-bold text-slate-900 mb-2">{item.title}</h4>
                                            <p className="text-sm text-slate-500 leading-relaxed">{item.detail}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="p-8 rounded-[32px] bg-indigo-50 border border-indigo-100 space-y-4">
                            <div className="flex items-center gap-3 text-[#8770FF] mb-2">
                                <AlertCircle className="h-6 w-6" />
                                <h3 className="text-lg font-black tracking-tight">受講に関する注意事項</h3>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    "筆記用具および、ワークショップ用のパソコンをご持参ください。",
                                    "講義中の録音・録画は著作権の関係上、固くお断りしております。",
                                    "キャンセルは開催3日前までマイページより受け付けております。",
                                    "オンライン参加の方は、開始10分前までに配布されたURLよりご入場ください。"
                                ].map((text, i) => (
                                    <li key={i} className="text-sm text-slate-700 leading-relaxed flex gap-3">
                                        <span className="text-indigo-400 font-bold">•</span>
                                        {text}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    {/* Column 3: Registration Panel (25%) */}
                    <div className="lg:col-span-3">
                        <div className="sticky top-24 space-y-6">
                            <Card className="rounded-[32px] border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
                                <CardContent className="p-8 space-y-8">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">申込方式</h3>
                                            <div className="flex flex-col gap-2 pt-2">
                                                {(['個人申込', 'グループ申込', '副登録あり'] as const).map(method => {
                                                    const isLockedOption = isFlowLocked && method !== registrationFlow!.registrationType
                                                    return (
                                                        <label
                                                            key={method}
                                                            title={isLockedOption ? getLockedTooltip(registrationFlow!.registrationType) : undefined}
                                                            className={cn(
                                                                "flex items-center gap-3 p-3 rounded-xl border-2 transition-all",
                                                                effectiveMethod === method ? "border-[#8770FF] bg-indigo-50" : "border-slate-100 hover:border-slate-200",
                                                                isLockedOption && "opacity-60 cursor-not-allowed"
                                                            )}
                                                            onClick={isLockedOption ? (e) => { e.preventDefault(); e.stopPropagation(); } : undefined}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="application_method"
                                                                value={method}
                                                                checked={effectiveMethod === method}
                                                                onChange={() => !isFlowLocked && setSelectedMethod(method)}
                                                                disabled={isLockedOption}
                                                                className="w-4 h-4 text-[#8770FF] border-slate-300 focus:ring-[#8770FF]"
                                                            />
                                                            <span className="text-sm font-bold text-slate-900">{method}</span>
                                                        </label>
                                                    )
                                                })}
                                            </div>
                                            {isFlowLocked && (
                                                <p className="text-xs text-slate-500 mt-1">
                                                    この申込フローでは「{registrationFlow!.registrationType}」で統一されています。
                                                </p>
                                            )}
                                        </div>
                                    
                                        <div className="pt-4 border-t border-slate-100">
                                            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2">料金（税込)</h3>
                                            {basePriceInfo.eligible ? (
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-4xl font-black text-slate-900">¥{pricePerPerson.toLocaleString()}</span>
                                                    <span className="text-xs font-bold text-slate-500">（税込・1名）</span>
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-red-50 rounded-2xl">
                                                    <p className="text-sm font-bold text-red-600">お申し込みいただけません</p>
                                                    <p className="text-xs text-red-500 mt-1">IVP会員限定のセミナーです</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-4">
                                        {/* カートに追加: only 個人申込. For グループ申込・副登録あり: disabled, opacity 50%, cursor-not-allowed, tooltip */}
                                        <div
                                            title={effectiveMethod !== '個人申込' ? ADD_TO_CART_DISABLED_TOOLTIP : undefined}
                                            className={cn(
                                                effectiveMethod !== '個人申込' && 'cursor-not-allowed'
                                            )}
                                        >
                                            <Button
                                                size="lg"
                                                disabled={!basePriceInfo.eligible || effectiveMethod !== '個人申込'}
                                                onClick={handleAddToCart}
                                                className="w-full h-14 rounded-full font-black text-lg bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
                                            >
                                                カートに追加
                                            </Button>
                                        </div>
                                        <Button
                                            size="lg"
                                            disabled={!basePriceInfo.eligible}
                                            onClick={handleBuyNow}
                                            className="w-full h-14 rounded-full font-black text-lg bg-[linear-gradient(137.55deg,#8770FF_6.17%,#A770FF_48.25%,#FF7EDA_93.83%)] hover:brightness-110 text-white shadow-[0_8px_13px_rgba(135,112,255,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            今すぐ申し込む
                                        </Button>
                                    </div>

                                    <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-[20px] border border-emerald-100">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-emerald-600 font-bold flex-shrink-0">
                                            ✓
                                        </div>
                                        <p className="text-[11px] font-bold text-emerald-800 leading-relaxed">
                                            安心のキャンセルポリシー：<br />
                                            開催の3日前までは100%返金いたします。
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <p className="text-center text-[10px] font-bold text-slate-400 px-6">
                                お困りの際は <Link href="#" className="text-[#8770FF] hover:underline">カスタマーサポート</Link> までお気軽にお問い合わせください。
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default function EventDetailPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white"></div>}>
            <EventDetailContent />
        </Suspense>
    )
}
