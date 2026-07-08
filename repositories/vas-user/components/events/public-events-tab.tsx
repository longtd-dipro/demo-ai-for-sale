'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Calendar, MapPin, Monitor, Heart, ShoppingCart, Users, ChevronRight, AlertCircle, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { mockEvents, mockUsers } from '@/lib/mock-event-data'
import { EventPricingEngine } from '@/lib/event-pricing-engine'
import { useEventCart } from '@/contexts/event-cart-context'
import { useRegistrationDraft } from '@/contexts/registration-draft-context'
import { createEmptyDraft } from '@/lib/registration-draft'

// Category icon mapping
const categoryIcons: Record<string, string> = {
    '投資': '📈',
    'セミナー': '🎓',
    'ワークショップ': '🛠',
    '交流会': '🤝',
    'VAS': '🔧',
    'IVP': '👥'
}

// Category color mapping  
const categoryColors: Record<string, string> = {
    '投資': 'from-emerald-500 to-teal-600',
    'セミナー': 'from-blue-500 to-indigo-600',
    'ワークショップ': 'from-purple-500 to-pink-600',
    '交流会': 'from-orange-500 to-red-600',
    'VAS': 'from-cyan-500 to-blue-600',
    'IVP': 'from-violet-500 to-purple-600'
}

export default function PublicEventsListTab() {
    const router = useRouter()
    const [currentUser] = useState(mockUsers[0])
    const { isInCart } = useEventCart()
    const { setDraft } = useRegistrationDraft()
    const [filters, setFilters] = useState({
        eventTypes: [] as string[],
        onlyAccepting: false,
        onlyFavorites: false,
    })
    const [favorites, setFavorites] = useState<string[]>([])

    // Filter events
    const filteredEvents = useMemo(() => {
        return mockEvents.filter(event => {
            // Type filter
            if (filters.eventTypes.length > 0) {
                const hasMatch = filters.eventTypes.some(filterType => {
                    if (filterType === 'オンライン' && event.type.includes('オンライン')) return true
                    if (filterType === 'オフライン' && event.type.includes('オフライン')) return true
                    return false
                })
                if (!hasMatch) return false
            }
            
            // Accepting registrations filter
            if (filters.onlyAccepting) {
                const deadline = new Date(event.registrationDeadline)
                const now = new Date()
                if (deadline < now) return false
            }
            
            // Favorites filter
            if (filters.onlyFavorites && !favorites.includes(event.id)) {
                return false
            }
            
            return true
        })
    }, [filters, favorites])

    const toggleFavorite = (eventId: string) => {
        setFavorites(prev => 
            prev.includes(eventId) 
                ? prev.filter(id => id !== eventId)
                : [...prev, eventId]
        )
    }

    const getEventCategory = (title: string): string => {
        if (title.includes('投資')) return '投資'
        if (title.includes('VAS')) return 'VAS'
        if (title.includes('IVP')) return 'IVP'
        if (title.includes('ワークショップ')) return 'ワークショップ'
        if (title.includes('交流会')) return '交流会'
        return 'セミナー'
    }

    const getDeadlineStatus = (deadline: string) => {
        const deadlineDate = new Date(deadline)
        const today = new Date()
        const daysUntil = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        
        if (daysUntil < 0) return { text: '申込終了', color: 'text-slate-500', urgent: false }
        if (daysUntil <= 3) return { text: `残り${daysUntil}日`, color: 'text-red-600', urgent: true }
        if (daysUntil <= 7) return { text: `残り${daysUntil}日`, color: 'text-amber-600', urgent: false }
        return { text: `${deadline}まで`, color: 'text-slate-600', urgent: false }
    }

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="flex gap-2">
                    {[
                        { id: 'オンライン', label: 'オンライン', icon: Monitor, color: 'emerald' },
                        { id: 'オフライン', label: 'オフライン', icon: MapPin, color: 'purple' },
                    ].map(({ id, label, icon: Icon, color }) => (
                        <Label
                            key={id}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all",
                                filters.eventTypes.includes(id)
                                    ? `border-${color}-500 bg-${color}-50`
                                    : "border-slate-200 hover:border-slate-300"
                            )}
                        >
                            <Checkbox
                                checked={filters.eventTypes.includes(id)}
                                onCheckedChange={(checked) => {
                                    setFilters(prev => ({
                                        ...prev,
                                        eventTypes: checked
                                            ? [...prev.eventTypes, id]
                                            : prev.eventTypes.filter(t => t !== id)
                                    }))
                                }}
                            />
                            <Icon className="h-4 w-4" />
                            <span className="text-sm font-medium">{label}</span>
                        </Label>
                    ))}
                </div>

                <Label className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all",
                    filters.onlyAccepting ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-slate-300"
                )}>
                    <Checkbox
                        checked={filters.onlyAccepting}
                        onCheckedChange={(checked) => setFilters(prev => ({ ...prev, onlyAccepting: !!checked }))}
                    />
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm font-medium">申込受付中</span>
                </Label>

                <Label className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border-2 cursor-pointer transition-all",
                    filters.onlyFavorites ? "border-red-500 bg-red-50" : "border-slate-200 hover:border-slate-300"
                )}>
                    <Checkbox
                        checked={filters.onlyFavorites}
                        onCheckedChange={(checked) => setFilters(prev => ({ ...prev, onlyFavorites: !!checked }))}
                    />
                    <Heart className={cn("h-4 w-4", filters.onlyFavorites && "fill-current")} />
                    <span className="text-sm font-medium">お気に入り</span>
                </Label>
            </div>

            {/* Events List */}
            {filteredEvents.map((event) => {
                const priceInfo = EventPricingEngine.calculatePrice(currentUser, event)
                const canRegister = EventPricingEngine.checkEligibility(currentUser, event)
                const category = getEventCategory(event.title)
                const categoryIcon = categoryIcons[category] || '📅'
                const categoryGradient = categoryColors[category] || 'from-slate-500 to-slate-600'
                const deadline = getDeadlineStatus(event.registrationDeadline)
                const isFavorite = favorites.includes(event.id)
                const remainingSeats = event.capacity ? event.capacity - (event.currentAttendees || 0) : null

                return (
                    <Card key={event.id} className="overflow-hidden border-slate-200 shadow-md hover:shadow-xl transition-all duration-300">
                        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-0">
                            {/* LEFT: Thumbnail */}
                            <div className="relative aspect-[16/9] lg:aspect-auto lg:h-full">
                                <div className={cn("absolute inset-0 bg-gradient-to-br", categoryGradient)}>
                                    <div className="absolute inset-0 opacity-10"
                                        style={{
                                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                                        }}
                                    />
                                </div>
                                <div className="relative h-full flex flex-col items-center justify-center p-6">
                                    <div className="text-7xl mb-4">{categoryIcon}</div>
                                    <Badge className="bg-white/90 text-slate-900 backdrop-blur-sm text-xs font-bold px-3 py-1">
                                        {category}
                                    </Badge>
                                </div>

                                {/* Overlay Badges */}
                                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                                    {event.type === 'オンライン' && (
                                        <Badge className="bg-green-600">🟢 オンライン</Badge>
                                    )}
                                    {event.type === 'オフライン' && (
                                        <Badge className="bg-purple-600">🟣 オフライン</Badge>
                                    )}
                                    {event.type === 'オンライン・オフライン' && (
                                        <Badge className="bg-amber-600">🟡 ハイブリッド</Badge>
                                    )}
                                    {remainingSeats !== null && remainingSeats <= 10 && (
                                        <Badge variant="destructive" className="bg-red-600">
                                            残席わずか
                                        </Badge>
                                    )}
                                </div>

                                {/* Favorite Button */}
                                <button
                                    onClick={() => toggleFavorite(event.id)}
                                    className={cn(
                                        "absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all",
                                        isFavorite
                                            ? "bg-red-500 text-white shadow-lg scale-110"
                                            : "bg-white/90 text-slate-400 hover:text-red-500 hover:scale-110"
                                    )}
                                >
                                    <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
                                </button>
                            </div>

                            {/* RIGHT: Content */}
                            <CardContent className="p-6 flex flex-col justify-between">
                                <div className="mb-4">
                                    <h3 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
                                        {event.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                                        {event.description}
                                    </p>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-sm text-slate-700">
                                        <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0" />
                                        <span className="font-medium">{event.startDate}</span>
                                    </div>
                                    {event.venue && (
                                        <div className="flex items-center gap-2 text-sm text-slate-700">
                                            <MapPin className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                                            <span>{event.venue.name}</span>
                                        </div>
                                    )}
                                    {event.capacity && (
                                        <div className="flex items-center gap-2 text-sm text-slate-700">
                                            <Users className="h-4 w-4 text-purple-600 flex-shrink-0" />
                                            <span>定員 {event.capacity}名 （残り {remainingSeats} 席）</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2 text-sm">
                                        <AlertCircle className={cn("h-4 w-4 flex-shrink-0", deadline.urgent ? "text-red-600" : "text-slate-400")} />
                                        <span className={cn("font-medium", deadline.color)}>
                                            申込締切: {deadline.text}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-xs text-blue-700 font-medium mb-1">あなたの料金</p>
                                            <p className="text-3xl font-bold text-blue-900">
                                                ¥{priceInfo.price.toLocaleString()}
                                            </p>
                                        </div>
                                        {priceInfo.ruleName && (
                                            <Badge className="bg-blue-600 text-xs">{priceInfo.ruleName}</Badge>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex gap-3">
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="flex-1 h-11 border-slate-200 text-slate-700 hover:bg-slate-50"
                                        >
                                            <Link href={`/mypage/events/${event.id}`}>
                                                詳細を見る
                                                <ChevronRight className="h-4 w-4 ml-1" />
                                            </Link>
                                        </Button>
                                        <Button
                                            disabled={!canRegister || isInCart(event.id)}
                                            className={cn(
                                                "flex-1 h-11 font-bold gap-2",
                                                canRegister && !isInCart(event.id)
                                                    ? "bg-slate-900 hover:bg-slate-800"
                                                    : "bg-slate-300 cursor-not-allowed"
                                            )}
                                            onClick={() => {
                                                if (!canRegister || isInCart(event.id)) return
                                                setDraft(createEmptyDraft(event.id, event.type))
                                                router.push('/mypage/cart/checkout')
                                            }}
                                        >
                                            <ShoppingCart className="h-4 w-4" />
                                            {isInCart(event.id) ? 'カートに追加済み' : 'カートに追加'}
                                        </Button>
                                    </div>
                                    {isInCart(event.id) && (
                                        <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                                            <Check className="h-3.5 w-3.5" />
                                            カートに追加済み
                                        </p>
                                    )}
                                </div>

                                {!canRegister && (
                                    <Alert className="mt-3 border-amber-200 bg-amber-50">
                                        <AlertCircle className="h-4 w-4 text-amber-600" />
                                        <AlertDescription className="text-xs text-amber-800">
                                            このイベントへの参加条件を満たしていません
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </CardContent>
                        </div>
                    </Card>
                )
            })}
        </div>
    )
}
