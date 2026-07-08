'use client'

import React, { useState } from 'react'
import { Users, MapPin, Plus, Minus, X, CreditCard, UserPlus, User, Check, Info } from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { CartItem, CartParticipant } from '@/lib/event-cart-types'
import type { UIEventData } from '@/app/mypage/cart/checkout/page'
import { ParticipantCard } from '@/components/group-message-card/ParticipantCard'
import type { Seat } from '@/lib/event-pricing-engine'

export interface SubUserOption {
    id: string
    name: string
    email: string
}

interface CheckoutItemConfigurationProps {
    item: CartItem
    event: UIEventData
    currentUser?: { name: string; email?: string }
    subUserList?: SubUserOption[]
    onUpdate: (patch: Partial<CartItem>) => void
    validationErrors: any[]
}

export function CheckoutItemConfiguration({
    item,
    event,
    currentUser,
    subUserList = [],
    onUpdate,
    validationErrors
}: CheckoutItemConfigurationProps) {
    const isOffline = event.type.includes('オフライン')
    const isGroup = item.participation_type === 'グループ'
    const totalTickets = isGroup && item.ticket_quantity != null ? item.ticket_quantity : item.participants.length
    const requiredSeats = isGroup ? totalTickets : item.participants.length
    const assignedCount = item.participants.length
    const unassignedCount = isGroup ? Math.max(0, totalTickets - assignedCount) : 0
    const selfCount = 1
    const assignedParticipantsCount = isGroup ? Math.max(0, assignedCount - 1) : assignedCount
    const [selectedZone, setSelectedZone] = useState<string | null>(null)

    const updateParticipant = (index: number, patch: Partial<CartParticipant>) => {
        const newParticipants = [...item.participants]
        newParticipants[index] = { ...newParticipants[index], ...patch }
        onUpdate({ participants: newParticipants })
    }

    const handleSeatClick = (seat: Seat) => {
        const isSelected = item.seat_selection.includes(seat.seatNumber)
        let newSeats = [...item.seat_selection]

        if (isSelected) {
            newSeats = newSeats.filter(s => s !== seat.seatNumber)
        } else {
            if (newSeats.length >= requiredSeats) {
                newSeats.shift()
            }
            newSeats.push(seat.seatNumber)
        }
        onUpdate({ seat_selection: newSeats })
    }

    const handleTicketQuantityChange = (delta: number) => {
        const newTotal = Math.max(2, Math.min(10, totalTickets + delta))
        const newParticipants = newTotal < assignedCount ? item.participants.slice(0, newTotal) : item.participants
        onUpdate({
            ticket_quantity: newTotal,
            participants: newParticipants,
            seat_selection: item.seat_selection.slice(0, newTotal),
        })
    }

    const handleAddParticipant = () => {
        if (assignedCount >= totalTickets) return
        onUpdate({
            participants: [...item.participants, { name: '', email: '', message_mode: 'template', template_id: null, message_content: '' }],
        })
    }

    const handleRemoveParticipant = (actualIndex: number) => {
        const newParticipants = item.participants.filter((_, i) => i !== actualIndex)
        onUpdate({
            participants: newParticipants,
            seat_selection: item.seat_selection.filter((_, i) => i < newParticipants.length),
        })
    }

    const groupPurchaseType = item.group_purchase_type ?? 'proxy'

    return (
        <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">

            {/* グループ情報（グループ申込時）: 申込タイプ, 参加人数, 参加者情報（メッセージカード含む）, 決済区分 */}
            {item.participation_type === 'グループ' && (
                <div className="rounded-[24px] border-2 border-emerald-200 bg-emerald-50/30 overflow-hidden">
                    <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center gap-2">
                        <Users className="h-5 w-5 text-emerald-600" />
                        <span className="text-lg font-black text-slate-900">グループ情報</span>
                    </div>
                    <div className="p-6 space-y-6">
                        {/* 申込タイプ（どのように購入しますか？） */}
                        <div className="space-y-3">
                            <Label className="text-sm font-bold text-slate-900 block">申込タイプ（どのように購入しますか？）</Label>
                            <RadioGroup
                                value={groupPurchaseType}
                                onValueChange={(v) => onUpdate({ group_purchase_type: v as 'gift' | 'proxy' })}
                                className="space-y-3"
                            >
                                <Label
                                    htmlFor={`purchase-gift-${item.event_id}`}
                                    className={cn(
                                        'flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all',
                                        groupPurchaseType === 'gift' ? 'border-emerald-500 bg-white shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white'
                                    )}
                                >
                                    <RadioGroupItem value="gift" id={`purchase-gift-${item.event_id}`} className="mt-1" />
                                    <div className="flex-1">
                                        <p className="font-bold text-slate-900">ギフトとして申し込む</p>
                                        <p className="text-xs text-slate-500 mt-1">相手にプレゼントとしてチケットを贈ります</p>
                                    </div>
                                </Label>
                                <Label
                                    htmlFor={`purchase-proxy-${item.event_id}`}
                                    className={cn(
                                        'flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all',
                                        groupPurchaseType === 'proxy' ? 'border-emerald-500 bg-white shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white'
                                    )}
                                >
                                    <RadioGroupItem value="proxy" id={`purchase-proxy-${item.event_id}`} className="mt-1" />
                                    <div className="flex-1">
                                        <p className="font-bold text-slate-900">代理で申し込む</p>
                                        <p className="text-xs text-slate-500 mt-1">友人・同僚の代わりにチケットを購入します</p>
                                    </div>
                                </Label>
                            </RadioGroup>
                        </div>

                        {/* 購入枚数（グループの総チケット数。割り当て＋未割り当ての合計） */}
                        <div>
                            <Label className="text-sm font-bold text-slate-900 mb-3 block">購入枚数</Label>
                            <div className="flex items-center gap-4">
                                <Button type="button" variant="outline" size="icon" onClick={() => handleTicketQuantityChange(-1)} disabled={totalTickets <= 2} className="h-12 w-12">
                                    <Minus className="h-5 w-5" />
                                </Button>
                                <div className="flex-1 text-center">
                                    <div className="text-4xl font-bold text-emerald-900">{totalTickets}</div>
                                    <div className="text-xs text-slate-600 mt-1">枚</div>
                                </div>
                                <Button type="button" variant="outline" size="icon" onClick={() => handleTicketQuantityChange(1)} disabled={totalTickets >= 10} className="h-12 w-12">
                                    <Plus className="h-5 w-5" />
                                </Button>
                            </div>
                            <p className="text-xs text-center text-slate-500 mt-2">最小2枚 〜 最大10枚（割り当て済み {assignedCount} / 未割り当て {unassignedCount}）</p>
                            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-2 text-xs font-bold text-slate-700">
                                <span>自分: {selfCount}</span>
                                <span>参加者登録: {assignedParticipantsCount}</span>
                                <span>未割り当て: {unassignedCount}</span>
                            </div>
                        </div>

                        <Separator className="bg-emerald-200/50" />

                        {/* 参加者情報（割り当て済み＋未割り当て行） */}
                        <div className="space-y-4">
                            <Label className="text-sm font-bold text-slate-900 block">参加者情報</Label>
                            <div className="space-y-3">
                                {item.participants.slice(1).map((participant, index) => {
                                    const actualIndex = index + 1
                                    const error = validationErrors.find(e => e.index === index && e.eventId === item.event_id)
                                    return (
                                        <ParticipantCard
                                            key={`${item.event_id}-p-${actualIndex}`}
                                            participant={{
                                                participant_id: `p-${actualIndex}`,
                                                name: participant.name,
                                                email: participant.email,
                                                message_mode: participant.message_mode || 'template',
                                                template_id: participant.template_id || null,
                                                message_content: participant.message_content || ''
                                            }}
                                            index={index}
                                            onChange={(patch) => updateParticipant(actualIndex, patch)}
                                            eventTitle={event.title}
                                            emailError={error?.message}
                                            defaultExpanded={index === 0}
                                            onRemove={() => handleRemoveParticipant(actualIndex)}
                                        />
                                    )
                                })}
                                {assignedCount < totalTickets && (
                                    <Button type="button" variant="outline" size="sm" onClick={handleAddParticipant} className="w-full rounded-xl border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                        <Plus className="h-4 w-4 mr-2" />
                                        参加者を追加
                                    </Button>
                                )}
                                {unassignedCount > 0 && (
                                    <div className="space-y-2">
                                        {Array.from({ length: unassignedCount }).map((_, i) => (
                                            <div key={`unassigned-${i}`} className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-4 flex items-center gap-4 text-slate-500">
                                                <div className="flex-1 grid grid-cols-4 gap-2 text-sm">
                                                    <span className="font-medium text-slate-600">参加者名:</span>
                                                    <span className="col-span-3">未割り当て</span>
                                                    <span className="font-medium text-slate-600">メール:</span>
                                                    <span className="col-span-3">—</span>
                                                    <span className="font-medium text-slate-600">登録区分:</span>
                                                    <span className="col-span-3">—</span>
                                                    <span className="font-medium text-slate-600">チケット状態:</span>
                                                    <span className="col-span-3">未発行</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 決済区分（グループ内）※ギフトの場合は今すぐ/後でのみ。未割り当てがある場合は支払いは割り当て時決定と表示 */}
                        <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-2">
                                <CreditCard className="h-4 w-4 text-emerald-600" />
                                <span className="text-sm font-black text-slate-900 uppercase tracking-tight">決済区分</span>
                            </div>
                            {unassignedCount > 0 && (
                                <Alert className="border-amber-200 bg-amber-50 rounded-xl">
                                    <Info className="h-4 w-4 text-amber-600" />
                                    <AlertDescription className="text-sm text-amber-800">
                                        未割り当てチケットの支払い方法は参加者を登録する際に決定されます
                                    </AlertDescription>
                                </Alert>
                            )}
                            <div className={cn('grid gap-3', groupPurchaseType === 'gift' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3')}>
                                {(groupPurchaseType === 'gift'
                                    ? [
                                        { id: 'now' as const, label: '今すぐ支払う', sub: '代表者がまとめて今すぐ' },
                                        { id: 'later' as const, label: '後で支払う', sub: '代表者がまとめて後で' }
                                    ]
                                    : [
                                        { id: 'now' as const, label: '一緒に支払う', sub: '代表者がまとめて今すぐ' },
                                        { id: 'separate' as const, label: '別々に支払う', sub: '参加者ごとに後で支払う' },
                                        { id: 'later' as const, label: '後で支払い', sub: '代表者がまとめて後で' }
                                    ]
                                ).map(opt => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => onUpdate({ payment_timing: opt.id })}
                                        className={cn(
                                            'flex flex-col items-start p-4 rounded-2xl border-2 transition-all text-left',
                                            item.payment_timing === opt.id ? 'bg-emerald-50 border-emerald-600 ring-4 ring-emerald-500/5' : 'bg-white border-slate-100 hover:border-slate-300'
                                        )}
                                    >
                                        <span className="text-xs font-black text-slate-900">{opt.label}</span>
                                        <span className="text-[10px] font-bold text-slate-400 mt-0.5">{opt.sub}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 副登録: 共同利用者選択（register と同様） */}
            {item.participation_type === '副登録' && (
                <div className="rounded-[24px] border-2 border-purple-200 bg-purple-50/30 overflow-hidden">
                    <div className="px-6 py-4 bg-purple-50 border-b border-purple-200 flex items-center gap-2">
                        <UserPlus className="h-5 w-5 text-purple-600" />
                        <span className="text-lg font-black text-slate-900">共同利用者選択</span>
                    </div>
                    <div className="p-6 space-y-4">
                        {subUserList.length > 0 ? (
                            <>
                                <div>
                                    <Label className="text-sm font-bold text-slate-900 mb-2 block">共同利用者を選択してください</Label>
                                    {validationErrors.some((e) => e.field === 'subUser') && (
                                        <p className="text-xs text-red-600 mb-2">{validationErrors.find((e) => e.field === 'subUser')?.message}</p>
                                    )}
                                    <Select
                                        value={item.selected_sub_user_id || ''}
                                        onValueChange={(value) => {
                                            const sub = subUserList.find((u) => u.id === value)
                                            const applicant = currentUser ? { name: currentUser.name, email: currentUser.email || '', message_mode: 'template' as const, template_id: null, message_content: '' } : item.participants[0] || { name: '', email: '', message_mode: 'template', template_id: null, message_content: '' }
                                            onUpdate({
                                                selected_sub_user_id: value,
                                                participants: sub ? [applicant, { name: sub.name, email: sub.email, message_mode: 'template', template_id: null, message_content: '' }] : [applicant, { name: '', email: '', message_mode: 'template', template_id: null, message_content: '' }],
                                            })
                                        }}
                                    >
                                        <SelectTrigger className="h-12 rounded-xl">
                                            <SelectValue placeholder="選択してください" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {subUserList.map((subUser) => (
                                                <SelectItem key={subUser.id} value={subUser.id}>
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-purple-600" />
                                                        <span className="font-medium">{subUser.name}</span>
                                                        <span className="text-xs text-slate-500">({subUser.email})</span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {item.selected_sub_user_id && (() => {
                                    const sub = subUserList.find((u) => u.id === item.selected_sub_user_id)
                                    return sub ? (
                                        <div className="p-4 bg-white rounded-lg border-2 border-purple-300">
                                            <div className="flex items-center justify-between mb-2">
                                                <Badge className="bg-purple-600">選択中</Badge>
                                                <Check className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <p className="font-bold text-slate-900">{sub.name}</p>
                                            <p className="text-sm text-slate-600">{sub.email}</p>
                                        </div>
                                    ) : null
                                })()}
                            </>
                        ) : (
                            <Alert className="border-amber-200 bg-amber-50">
                                <Info className="h-4 w-4 text-amber-600" />
                                <AlertDescription className="text-sm text-amber-800">
                                    <p className="font-bold mb-2">共同利用者が登録されていません</p>
                                    <Link href="/mypage/joint-users" className="text-blue-600 hover:underline font-medium">
                                        → 共同利用者登録へ
                                    </Link>
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </div>
            )}

            {/* 決済区分（個人: 2択 / 副登録: 3択；グループは上記グループ情報内） */}
            {item.participation_type === '個人' && (
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="h-4 w-4 text-indigo-600" />
                        <span className="text-sm font-black text-slate-900 uppercase tracking-tight">決済区分</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                            { id: 'now' as const, label: '今すぐ支払う', sub: '代表者が一括決済' },
                            { id: 'later' as const, label: '後で支払う', sub: '購入後にマイページから' }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => onUpdate({ payment_timing: opt.id })}
                                className={cn(
                                    'flex flex-col items-start p-4 rounded-2xl border-2 transition-all text-left',
                                    item.payment_timing === opt.id ? 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-500/5' : 'bg-white border-slate-100 hover:border-slate-300'
                                )}
                            >
                                <span className="text-xs font-black text-slate-900">{opt.label}</span>
                                <span className="text-[10px] font-bold text-slate-400 mt-0.5">{opt.sub}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {item.participation_type === '副登録' && (
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-black text-slate-900 uppercase tracking-tight">決済区分</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            { id: 'now' as const, label: '一緒に支払う', sub: '代表者がまとめて今すぐ' },
                            { id: 'separate' as const, label: '別々に支払う', sub: '参加者ごとに後で支払う' },
                            { id: 'later' as const, label: '後で支払い', sub: '代表者がまとめて後で' }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => onUpdate({ payment_timing: opt.id })}
                                className={cn(
                                    'flex flex-col items-start p-4 rounded-2xl border-2 transition-all text-left',
                                    item.payment_timing === opt.id ? 'bg-purple-50 border-purple-600 ring-4 ring-purple-500/5' : 'bg-white border-slate-100 hover:border-slate-300'
                                )}
                            >
                                <span className="text-xs font-black text-slate-900">{opt.label}</span>
                                <span className="text-[10px] font-bold text-slate-400 mt-0.5">{opt.sub}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* 座席選択 */}
            {isOffline && event.venue && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-indigo-600" />
                            <span className="text-sm font-black text-slate-900 uppercase tracking-tight">座席選択</span>
                        </div>
                        <Badge variant="outline" className={cn(
                            "text-[10px] font-black border-slate-200 rounded-full",
                            item.seat_selection.length === requiredSeats ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-50 text-slate-400"
                        )}>
                            {item.seat_selection.length} / {requiredSeats} 選択済み
                        </Badge>
                    </div>

                    <div className="bg-slate-50 rounded-[24px] p-6 border border-slate-100 space-y-6">
                        {/* Venue Map Placeholder Logic */}
                        <div className="relative w-full aspect-[16/9] bg-slate-200 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                                会場レイアウト<br />
                                <span className="text-[8px] opacity-60">ゾーンを選択してください</span>
                            </div>

                            {event.venue.zones.map((zone) => {
                                const hasSelected = item.seat_selection.some(s => zone.seats.some(zs => zs.seatNumber === s))
                                return (
                                    <button
                                        key={zone.id}
                                        onClick={() => setSelectedZone(zone.id)}
                                        className={cn(
                                            "absolute border-2 rounded-lg transition-all duration-300 text-[8px] font-black p-1",
                                            selectedZone === zone.id ? "bg-indigo-600 text-white border-indigo-400 scale-105 z-10" :
                                                hasSelected ? "bg-emerald-500/20 text-emerald-700 border-emerald-500" :
                                                    "bg-white/80 text-slate-600 border-slate-300 hover:border-indigo-400"
                                        )}
                                        style={{
                                            left: `${zone.mapPosition?.x}%`,
                                            top: `${zone.mapPosition?.y}%`,
                                            width: `${zone.mapPosition?.width}%`,
                                            height: `${zone.mapPosition?.height}%`,
                                        }}
                                    >
                                        {zone.name}
                                    </button>
                                )
                            })}
                        </div>

                        {/* Dynamic Seat Grid for Selected Zone */}
                        {selectedZone && (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                {event.venue.zones.filter(z => z.id === selectedZone).map(zone => (
                                    <div key={zone.id} className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-black text-slate-900">{zone.name} の座席</span>
                                            <Button variant="ghost" size="sm" onClick={() => setSelectedZone(null)} className="h-6 w-6 p-0 rounded-full hover:bg-slate-200">
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${zone.cols}, 1fr)` }}>
                                            {zone.seats.map(seat => {
                                                const isSelected = item.seat_selection.includes(seat.seatNumber)
                                                const isReserved = seat.status === 'reserved'
                                                return (
                                                    <button
                                                        key={seat.id}
                                                        disabled={isReserved}
                                                        onClick={() => handleSeatClick(seat)}
                                                        className={cn(
                                                            "aspect-square rounded shadow-sm text-[8px] font-bold flex items-center justify-center transition-all",
                                                            isSelected ? "bg-indigo-600 text-white scale-110 shadow-indigo-200" :
                                                                isReserved ? "bg-slate-100 text-slate-300 cursor-not-allowed" :
                                                                    "bg-white text-slate-600 border border-slate-200 hover:border-indigo-400"
                                                        )}
                                                    >
                                                        {seat.seatNumber.slice(-2)}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Selected List */}
                        {item.seat_selection.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {item.seat_selection.map(s => (
                                    <Badge key={s} variant="secondary" className="bg-white border-slate-200 text-slate-700 font-bold gap-2 px-3 pr-1">
                                        {s}
                                        <button onClick={() => onUpdate({ seat_selection: item.seat_selection.filter(x => x !== s) })} className="hover:text-red-500">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    )
}
