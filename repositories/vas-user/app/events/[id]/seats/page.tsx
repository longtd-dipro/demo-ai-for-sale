'use client'
export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, MapPin, Check, X, User, Users as UsersIcon, Info } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { mockEvents } from '@/lib/mock-event-data'
import type { Seat } from '@/lib/event-pricing-engine'

export default function EventSeatSelectionPage() {
    const params = useParams()
    const router = useRouter()
    const searchParams = useSearchParams()
    const eventId = params.id as string

    const event = mockEvents.find(e => e.id === eventId)

    // Get registration info from URL params
    const registrationType = (searchParams.get('type') || 'solo') as 'solo' | 'sub' | 'group'
    const quantity = parseInt(searchParams.get('quantity') || '1')

    const { toast } = useToast()
    const [selectedZone, setSelectedZone] = useState<string | null>(null)
    const [selectedSeats, setSelectedSeats] = useState<Seat[]>([])

    if (!event || !event.venue) {
        return <div>Event not found or not an offline event</div>
    }

    const requiredSeats = registrationType === 'solo' ? 1 :
        registrationType === 'sub' ? 2 :
            quantity

    const handleSeatClick = (seat: Seat, zoneId: string) => {
        if (seat.status !== 'available') return

        const isSelected = selectedSeats.some(s =>
            s.row === seat.row && s.seatNumber === seat.seatNumber
        )

        if (isSelected) {
            setSelectedSeats(prev => prev.filter(s =>
                !(s.row === seat.row && s.seatNumber === seat.seatNumber)
            ))
        } else {
            if (selectedSeats.length < requiredSeats) {
                // Use seat.zone if available, otherwise fallback to passed zoneId
                setSelectedSeats(prev => [...prev, { ...seat, zone: seat.zone || zoneId }])
            } else {
                toast({
                    title: "座席選択数の上限です",
                    description: `${requiredSeats}席までしか選択できません。変更する場合は、選択済みの座席を解除してください。`,
                    variant: "destructive",
                })
            }
        }
    }

    const handleConfirm = () => {
        if (selectedSeats.length !== requiredSeats) {
            alert(`${requiredSeats}席を選択してください`)
            return
        }

        // Pass selected seats back to register page
        // Use seatNumber (e.g., "A1") for the ID
        const seatIds = selectedSeats.map(s => s.seatNumber).join(',')
        router.push(`/events/${eventId}/register?step=3&seats=${seatIds}`)
    }

    const getSeatStatus = (seat: Seat, zoneId: string) => {
        const isSelected = selectedSeats.some(s =>
            s.row === seat.row && s.seatNumber === seat.seatNumber
        )

        if (isSelected) return 'selected'
        return seat.status
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    <Link
                        href={`/events/${eventId}/register?step=2`}
                        className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        戻る
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">座席選択</h1>
                            <p className="text-sm text-slate-600 mt-1">{event.venue.name}</p>
                        </div>
                        <Badge className="bg-blue-600 text-white text-sm px-4 py-2">
                            {selectedSeats.length} / {requiredSeats}席選択中
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left: Venue Map */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Info Banner */}
                        <Card className="border-blue-200 bg-blue-50">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                    <div className="text-sm text-blue-900">
                                        <p className="font-semibold mb-1">座席選択について</p>
                                        <ul className="space-y-1 text-blue-800">
                                            <li>• {requiredSeats}席を選択してください</li>
                                            <li>• 会場マップからゾーンをクリックして座席を選択できます</li>
                                            <li>• 選択した座席は青色で表示されます</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Venue Map Overview */}
                        <Card className="border-slate-200 shadow-md">
                            <CardContent className="p-6">
                                <h2 className="text-xl font-bold text-slate-900 mb-4">会場レイアウト</h2>

                                <div className="relative w-full bg-slate-100 rounded-xl overflow-hidden mb-6" style={{ paddingBottom: '75%' }}>
                                    {/* Background venue map image */}
                                    {event.venue.venueMapUrl ? (
                                        <img
                                            src={event.venue.venueMapUrl}
                                            alt="Venue Map"
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                                            <div className="text-slate-400 text-sm font-medium">会場レイアウト</div>
                                        </div>
                                    )}

                                    {/* Stage/Screen Area */}
                                    <div className="absolute top-[5%] left-[20%] right-[20%] h-[10%] bg-slate-800 flex items-center justify-center rounded-lg shadow-lg z-10">
                                        <span className="text-white text-xs sm:text-sm font-bold">ステージ / スクリーン</span>
                                    </div>

                                    {/* Zone Overlays */}
                                    {event.venue.zones.map((zone) => {
                                        if (!zone.mapPosition) return null
                                        const isSelected = selectedZone === zone.id
                                        const availableSeats = zone.seats.filter(s => s.status === 'available').length
                                        const totalSeats = zone.rows * zone.cols
                                        // Fix: Check against seat.zone instead of non-existent seat.zoneId
                                        const hasSelectedSeatsInZone = selectedSeats.some(s => s.zone === zone.id)

                                        return (
                                            <button
                                                key={zone.id}
                                                onClick={() => setSelectedZone(zone.id)}
                                                className={cn(
                                                    "absolute border-2 rounded-lg transition-all duration-300 group cursor-pointer flex flex-col items-center justify-center",
                                                    isSelected
                                                        ? "border-blue-600 bg-blue-500/80 shadow-xl z-20 scale-105"
                                                        : hasSelectedSeatsInZone
                                                            ? "border-emerald-500 bg-emerald-400/60 hover:border-emerald-600 hover:scale-105"
                                                            : "border-slate-400 bg-white/80 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg hover:scale-105"
                                                )}
                                                style={{
                                                    left: `${zone.mapPosition.x}%`,
                                                    top: `${zone.mapPosition.y}%`,
                                                    width: `${zone.mapPosition.width}%`,
                                                    height: `${zone.mapPosition.height}%`,
                                                }}
                                            >
                                                <span className={cn(
                                                    "font-bold text-xs sm:text-lg mb-1 transition-colors",
                                                    isSelected ? "text-white" : hasSelectedSeatsInZone ? "text-emerald-900" : "text-slate-800"
                                                )}>
                                                    {zone.name}
                                                </span>
                                                <div className="flex flex-col items-center gap-0.5">
                                                    <span className={cn(
                                                        "text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap",
                                                        isSelected
                                                            ? "bg-white/20 text-white"
                                                            : hasSelectedSeatsInZone
                                                                ? "bg-emerald-600 text-white"
                                                                : "bg-slate-100/80 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700"
                                                    )}>
                                                        残 {availableSeats}席
                                                    </span>
                                                    {!isSelected && (
                                                        <span className="text-[10px] text-slate-500 hidden sm:block">
                                                            / 全{totalSeats}席
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        )
                                    })}

                                    {/* Entrance markers */}
                                    <div className="absolute bottom-[5%] left-[10%] bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10">
                                        入口A
                                    </div>
                                    <div className="absolute bottom-[5%] right-[10%] bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10">
                                        入口B
                                    </div>
                                </div>

                                <p className="text-xs text-slate-500 text-center">
                                    ゾーンをクリックして座席を選択してください
                                </p>
                            </CardContent>
                        </Card>

                        {/* Detailed Seat Selection */}
                        {selectedZone && event.venue.zones.filter(z => z.id === selectedZone).map((zone) => (
                            <Card key={zone.id} className="border-blue-200 bg-blue-50 shadow-md animate-in fade-in duration-300">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                            <MapPin className="h-5 w-5 text-blue-600" />
                                            {zone.name} - 座席選択
                                        </h3>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setSelectedZone(null)}
                                            className="text-slate-500 hover:text-slate-700"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {/* Scrollable Container */}
                                    <div className="bg-white rounded-lg p-4 border border-slate-200 overflow-auto max-h-[60vh]">
                                        {/* Grid Container */}
                                        <div className="inline-block min-w-full">
                                            <div
                                                className="grid gap-2"
                                                style={{
                                                    gridTemplateColumns: `auto repeat(${zone.cols}, minmax(40px, 1fr))`
                                                }}
                                            >
                                                {/* Header Row: Column Numbers */}
                                                <div className="sticky top-0 z-10 bg-white p-2"></div> {/* Corner Spacer */}
                                                {Array.from({ length: zone.cols }).map((_, colIdx) => (
                                                    <div
                                                        key={`col-header-${colIdx}`}
                                                        className="sticky top-0 z-10 bg-white flex items-center justify-center font-bold text-slate-500 text-sm py-2 border-b border-slate-100"
                                                    >
                                                        {colIdx + 1}
                                                    </div>
                                                ))}

                                                {/* Rows */}
                                                {Array.from({ length: zone.rows }).map((_, rowIdx) => {
                                                    const rowNum = rowIdx + 1
                                                    const rowLetter = String.fromCharCode(64 + rowNum) // 1->A, 2->B...

                                                    return (
                                                        <React.Fragment key={`row-${rowNum}`}>
                                                            {/* Row Label (Sticky Left) */}
                                                            <div className="sticky left-0 z-10 bg-white flex items-center justify-center font-bold text-slate-600 text-sm w-8 border-r border-slate-100">
                                                                {rowLetter}
                                                            </div>

                                                            {/* Seats */}
                                                            {Array.from({ length: zone.cols }).map((_, colIdx) => {
                                                                const colNum = colIdx + 1
                                                                // Correctly find seat by row number and col number
                                                                const seat = zone.seats.find(s =>
                                                                    s.row === rowNum && s.col === colNum
                                                                )

                                                                // Placeholder for missing seat data (shouldn't happen with correct generator)
                                                                if (!seat) return <div key={`empty-${rowNum}-${colNum}`} className="bg-slate-50 rounded-md" />

                                                                const status = getSeatStatus(seat, zone.id)

                                                                return (
                                                                    <button
                                                                        key={`${rowLetter}-${colNum}`}
                                                                        onClick={() => handleSeatClick(seat, zone.id)}
                                                                        disabled={seat.status !== 'available'}
                                                                        className={cn(
                                                                            "aspect-square rounded-md text-xs font-bold transition-all duration-200 flex items-center justify-center relative shadow-sm",
                                                                            status === 'available' && "bg-white text-slate-700 border border-slate-300 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md hover:scale-105 cursor-pointer",
                                                                            status === 'selected' && "bg-blue-600 text-white border-2 border-blue-700 scale-105 shadow-md z-10",
                                                                            status === 'reserved' && "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed",
                                                                            // @ts-ignore - 'unavailable' might not be in type definition but useful for fallback
                                                                            status === 'unavailable' && "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed"
                                                                        )}
                                                                        title={`${rowLetter}-${colNum}`}
                                                                    >
                                                                        {status === 'selected' && (
                                                                            <Check className="w-5 h-5 absolute" />
                                                                        )}
                                                                        {/* Show number only if not selected/reserved for cleaner look? Or always? Keeping logic simple for now */}
                                                                        {status !== 'selected' && seat.col}
                                                                    </button>
                                                                )
                                                            })}
                                                        </React.Fragment>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Legend */}
                                    <div className="mt-4 flex flex-wrap gap-6 text-xs border-t border-slate-100 pt-4 cursor-default">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded bg-white border border-slate-300 shadow-sm"></div>
                                            <span className="text-slate-600 font-medium">選択可能</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded bg-blue-600 border-2 border-blue-700 flex items-center justify-center shadow-sm">
                                                <Check className="w-4 h-4 text-white" />
                                            </div>
                                            <span className="text-slate-600 font-medium">選択中</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded bg-slate-100 border border-slate-200"></div>
                                            <span className="text-slate-400 font-medium">予約済み / 不可</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Right: Summary & Actions */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4">
                            {/* Registration Info */}
                            <Card className="border-slate-200 shadow-md">
                                <CardContent className="p-5">
                                    <h3 className="text-sm font-bold text-slate-900 mb-3">申込情報</h3>
                                    <div className="space-y-4 text-sm">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            {registrationType === 'solo' && <User className="w-4 h-4" />}
                                            {registrationType !== 'solo' && <UsersIcon className="w-4 h-4" />}
                                            <span>
                                                {registrationType === 'solo' ? '本人のみ' :
                                                    registrationType === 'sub' ? '本人＋副登録' :
                                                        `グループ${quantity}名`}
                                            </span>
                                        </div>

                                        <div className="pt-3 border-t border-slate-100">
                                            <div className="flex justify-between items-center mb-1">
                                                <p className="text-xs text-slate-500">必要座席数</p>
                                                <p className="font-bold text-slate-900">{requiredSeats}席</p>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <p className="text-xs text-slate-500">概算金額</p>
                                                <p className="font-bold text-lg text-blue-600">
                                                    {(event.defaultPrice * requiredSeats).toLocaleString()}円
                                                </p>
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-1 text-right">※実際の金額は属性により変動します</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Selected Seats */}
                            <Card className={cn(
                                "border-2 shadow-md transition-colors",
                                selectedSeats.length === requiredSeats
                                    ? "border-emerald-400 bg-emerald-50"
                                    : "border-blue-200 bg-blue-50"
                            )}>
                                <CardContent className="p-5">
                                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
                                        <span>選択座席</span>
                                        <Badge className={cn(
                                            "text-xs",
                                            selectedSeats.length === requiredSeats
                                                ? "bg-emerald-600"
                                                : "bg-blue-600"
                                        )}>
                                            {selectedSeats.length} / {requiredSeats}
                                        </Badge>
                                    </h3>

                                    {selectedSeats.length === 0 ? (
                                        <div className="text-center py-6">
                                            <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                                            <p className="text-sm text-slate-500">座席を選択してください</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {selectedSeats.map((seat, idx) => (
                                                <div
                                                    key={`${seat.seatNumber}-${idx}`}
                                                    className="flex items-center justify-between p-2 bg-white rounded-lg border border-blue-200 shadow-sm"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-6 h-6 bg-blue-100 text-blue-700 rounded flex items-center justify-center font-bold text-xs">
                                                            {idx + 1}
                                                        </div>
                                                        <span className="font-bold text-slate-900">
                                                            {seat.seatNumber}
                                                        </span>
                                                    </div>
                                                    <button
                                                        onClick={() => handleSeatClick(seat, seat.zone || '')}
                                                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <div className="sticky bottom-4 z-20 space-y-3 bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-slate-200 shadow-lg lg:static lg:bg-transparent lg:p-0 lg:border-none lg:shadow-none">
                                <Button
                                    onClick={handleConfirm}
                                    disabled={selectedSeats.length !== requiredSeats}
                                    className={cn(
                                        "w-full h-12 font-bold text-base shadow-md transition-all",
                                        selectedSeats.length === requiredSeats
                                            ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white hover:shadow-lg scale-100"
                                            : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                    )}
                                >
                                    {selectedSeats.length === requiredSeats ? (
                                        <>
                                            <Check className="w-5 h-5 mr-2" />
                                            次へ進む
                                        </>
                                    ) : (
                                        `あと${requiredSeats - selectedSeats.length}席選択してください`
                                    )}
                                </Button>

                                <Button
                                    variant="ghost"
                                    onClick={() => setSelectedSeats([])}
                                    disabled={selectedSeats.length === 0}
                                    className="w-full text-slate-500 hover:text-red-600 hover:bg-red-50"
                                >
                                    選択をクリア
                                </Button>
                            </div>

                            {/* Help Text */}
                            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    💡 <span className="font-semibold">ヒント：</span><br />
                                    会場マップからゾーンをクリックし、詳細な座席表から座席を選択してください。
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
