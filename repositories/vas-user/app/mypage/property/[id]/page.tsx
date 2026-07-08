'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    ArrowLeft,
    MapPin,
    Train,
    Building2,
    Calendar,
    Maximize2,
    TrendingUp,
    JapaneseYen,
    PlayCircle,
    Globe,
    ExternalLink,
    CheckCircle,
    Info,
    ArrowRight,
    LayoutDashboard,
    BarChart3,
    Plus
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type VasType = 'FLOW' | 'OZ' | 'FAST'

export default function ScrapedPropertyDetailPage() {
    const { id } = useParams()
    const router = useRouter()
    
    const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
    const [property, setProperty] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Mock fetch for detailed property data
        setTimeout(() => {
            setProperty({
                id,
                title: "新宿区一棟アパート「サンライズ西新宿」",
                price: 85000000,
                yield: 7.2,
                address: "東京都新宿区西新宿6-12-1",
                nearest_station: "西新宿駅 徒歩5分 / 都庁前駅 徒歩8分",
                building_age: 15,
                floor_area: 156.4,
                structure: "RC造 3階建",
                total_units: 12,
                current_rent: 450000,
                annual_income: 5400000,
                land_area: 210.5,
                source_platform: "Rakumachi",
                external_url: "https://www.rakumachi.jp/example/1",
                description: "新宿区の中心部に位置する高利回り物件。安定した賃貸需要が見込まれます。外壁塗装済みで管理状態良好。",
                images: [
                    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=800",
                    "https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=800"
                ]
            })
            setIsLoading(false)
        }, 800)
    }, [id])

    const handleSelectionConfirm = (type: VasType) => {
        setIsSelectionModalOpen(false)
        const basePath = '/mypage/vas-hub'
        const typePath = type === 'FLOW' ? 'new' : `${type.toLowerCase()}/new`
        const query = `?propertyId=${id}${type === 'FLOW' ? '&type=vas' : ''}`
        router.push(`${basePath}/${typePath}${query}`)
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8FAFC]">
                <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Loading Property Data...</p>
            </div>
        )
    }

    const formatMoney = (n: number) => new Intl.NumberFormat('ja-JP').format(n)

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-40 backdrop-blur-md bg-white/90">
                <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between">
                    <Button 
                        variant="ghost" 
                        onClick={() => router.back()}
                        className="gap-2 font-black text-slate-500 hover:text-blue-600 transition-colors uppercase tracking-tight"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Hub
                    </Button>
                    <div className="flex items-center gap-3">
                        <Button 
                            variant="outline" 
                            className="bg-white border-slate-200 font-black text-[11px] gap-2 h-9 px-4 uppercase tracking-widest text-slate-600"
                            onClick={() => window.open(property.external_url, '_blank')}
                        >
                            <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                            Original Site
                        </Button>
                        <Button 
                            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-[11px] gap-2 h-9 px-6 uppercase tracking-widest shadow-lg shadow-blue-100"
                            onClick={() => setIsSelectionModalOpen(true)}
                        >
                            <PlayCircle className="w-3.5 h-3.5" />
                            シミュレーションする
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-[1200px] mx-auto p-6 space-y-8 pb-24">
                {/* Hero Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-100">
                            <div className="aspect-video relative group">
                                <img 
                                    src={property.images[0]} 
                                    alt={property.title} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                />
                                <div className="absolute top-6 left-6 flex gap-2">
                                    <Badge className="bg-blue-600/90 backdrop-blur-md text-white border-none font-black px-4 py-1.5 shadow-xl text-[10px] tracking-widest">
                                        {property.source_platform.toUpperCase()}
                                    </Badge>
                                    <Badge className="bg-white/90 backdrop-blur-md text-slate-900 border-none font-black px-4 py-1.5 shadow-xl text-[10px] tracking-widest">
                                        NEW ACQUISITION
                                    </Badge>
                                </div>
                            </div>
                            <div className="p-10 space-y-10">
                                <div>
                                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-tight">
                                        {property.title}
                                    </h1>
                                    <div className="flex items-center gap-2 mt-4 text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                                        <MapPin className="w-3.5 h-3.5 text-blue-500" />
                                        {property.address}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-y border-slate-50">
                                    <div className="space-y-1.5">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">販売価格</div>
                                        <div className="text-2xl font-black text-slate-900 tracking-tighter">
                                            {formatMoney(property.price / 10000)}<span className="text-xs ml-0.5">万円</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">表面利回り</div>
                                        <div className="text-2xl font-black text-blue-600 tracking-tighter">
                                            {property.yield}<span className="text-xs ml-0.5">%</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">築年数</div>
                                        <div className="text-2xl font-black text-slate-900 tracking-tighter">
                                            {property.building_age}<span className="text-xs ml-0.5">年</span>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">構造</div>
                                        <div className="text-sm font-black text-slate-900 uppercase pt-1">
                                            {property.structure}
                                        </div>
                                    </div>
                                </div>

                                {/* Detailed Sections */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                    <section className="space-y-6">
                                        <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                                            <div className="w-6 h-1 bg-blue-600" />
                                            基本情報
                                        </h3>
                                        <div className="space-y-4">
                                            {[
                                                { label: '物件名', value: property.title },
                                                { label: '住所', value: property.address },
                                                { label: '最寄駅', value: property.nearest_station },
                                                { label: '延床面積', value: `${property.floor_area}㎡` },
                                                { label: '土地面積', value: `${property.land_area}㎡` }
                                            ].map((item) => (
                                                <div key={item.label} className="flex justify-between items-center text-sm pb-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors px-2 -mx-2 rounded-lg">
                                                    <span className="font-bold text-slate-400 text-[10px] uppercase tracking-widest">{item.label}</span>
                                                    <span className="font-black text-slate-800">{item.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="space-y-6">
                                        <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-widest">
                                            <div className="w-6 h-1 bg-indigo-600" />
                                            収益情報
                                        </h3>
                                        <div className="space-y-4">
                                            {[
                                                { label: '満室想定月収', value: `${formatMoney(property.current_rent)}円` },
                                                { label: '満室想定年収', value: `${formatMoney(property.annual_income)}円` },
                                                { label: '表面利回り', value: `${property.yield}%` },
                                                { label: '戸数', value: `${property.total_units}戸` },
                                                { label: 'ステータス', value: '募集中' }
                                            ].map((item) => (
                                                <div key={item.label} className="flex justify-between items-center text-sm pb-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors px-2 -mx-2 rounded-lg">
                                                    <span className="font-bold text-slate-400 text-[10px] uppercase tracking-widest">{item.label}</span>
                                                    <span className="font-black text-slate-800">{item.value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="rounded-[40px] border border-slate-100 shadow-2xl shadow-slate-200/50 bg-white p-8 space-y-8 sticky top-32">
                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Investment Summary</div>
                                <div className="p-6 rounded-3xl bg-slate-900 text-white space-y-6 relative overflow-hidden group">
                                    <div className="relative z-10">
                                        <div className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-1">List Price</div>
                                        <div className="text-4xl font-black tracking-tighter">
                                            {formatMoney(property.price / 10000)}<span className="text-lg ml-1 text-white/70">M¥</span>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[10px] font-black text-white/60 uppercase">Market Competitiveness: High</span>
                                        </div>
                                    </div>
                                    <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-blue-600/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Button 
                                    className="w-full h-16 rounded-[24px] bg-blue-600 hover:bg-blue-700 text-white font-black text-md shadow-xl shadow-blue-100 transition-all active:scale-[0.98] group"
                                    onClick={() => setIsSelectionModalOpen(true)}
                                >
                                    <PlayCircle className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                                    シミュレーション開始
                                </Button>
                                <Button 
                                    variant="outline"
                                    className="w-full h-16 rounded-[24px] border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-black text-md shadow-sm transition-all"
                                    onClick={() => window.open(property.external_url, '_blank')}
                                >
                                    <Globe className="w-5 h-5 mr-3 text-blue-500" />
                                    サイトで詳細を見る
                                </Button>
                            </div>

                            <Separator className="bg-slate-50" />

                            <div className="p-6 rounded-3xl bg-blue-50/50 border border-blue-100/50 space-y-3">
                                <div className="flex items-center gap-3">
                                    <Info className="w-4 h-4 text-blue-600" />
                                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Pro Expert Opinion</span>
                                </div>
                                <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                                    "This properties is strategically located with high appreciation potential. The 7.2% yield is significantly above the local average of 5.8%."
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </main>

            {/* Selection Modal */}
            <Dialog open={isSelectionModalOpen} onOpenChange={setIsSelectionModalOpen}>
                <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
                    <div className="bg-gradient-to-tr from-blue-700 to-blue-500 p-8 text-white relative">
                        <DialogTitle className="text-2xl font-black flex items-center gap-3">
                            <Plus className="w-6 h-6 border-2 border-white rounded-md" />
                            シミュレーションタイプ選択
                        </DialogTitle>
                        <DialogDescription className="text-blue-50 mt-2 font-medium">
                            「{property?.title}」のデータを引き継いでシミュレーションを作成します。
                        </DialogDescription>
                        <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
                    </div>

                    <div className="p-6 space-y-4">
                        {[
                            { 
                                type: 'FLOW', 
                                name: 'VAS FLOW', 
                                desc: '詳細な収支・CF・税務シミュレーション',
                                icon: <BarChart3 className="w-5 h-5" />,
                                color: 'blue'
                            },
                            { 
                                type: 'OZ', 
                                name: 'OZ FLOW', 
                                desc: '出口戦略・長期保有シミュレーション',
                                icon: <TrendingUp className="w-5 h-5" />,
                                color: 'indigo'
                            },
                            { 
                                type: 'FAST', 
                                name: 'FAST FLOW', 
                                desc: 'スピーディーな簡易利回り計算',
                                icon: <PlayCircle className="w-5 h-5" />,
                                color: 'emerald'
                            }
                        ].map((sim) => (
                            <button
                                key={sim.type}
                                onClick={() => handleSelectionConfirm(sim.type as VasType)}
                                className="w-full flex items-center justify-between p-5 rounded-2xl border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all group text-left relative overflow-hidden"
                            >
                                <div className="flex items-center gap-5">
                                    <div className={cn(
                                        "p-3 rounded-xl transition-colors",
                                        sim.color === 'blue' ? "bg-blue-50 text-blue-600 group-hover:bg-blue-100" :
                                        sim.color === 'indigo' ? "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100" :
                                        "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100"
                                    )}>
                                        {sim.icon}
                                    </div>
                                    <div>
                                        <div className="font-black text-slate-900 group-hover:text-blue-700 transition-colors">{sim.name}</div>
                                        <div className="text-xs text-slate-400 font-bold tracking-tight">{sim.desc}</div>
                                    </div>
                                </div>
                                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                            </button>
                        ))}
                    </div>

                    <div className="p-6 pt-0 flex justify-end">
                        <Button variant="ghost" onClick={() => setIsSelectionModalOpen(false)} className="font-bold text-slate-400 hover:text-slate-600">
                            キャンセル
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
