'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Users, Eye, Download, Filter, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

// Mock past events data
const pastEvents = [
    {
        id: 'event-001',
        title: '第20回 IVP不動産投資セミナー',
        date: '2025年12月15日',
        type: 'オフライン',
        venue: '東京国際フォーラム',
        totalAttendees: 150,
        capacity: 150,
        status: '完了',
    },
    {
        id: 'event-002',
        title: 'オンライン投資戦略ウェビナー',
        date: '2025年11月20日',
        type: 'オンライン',
        venue: 'Zoom',
        totalAttendees: 89,
        capacity: 100,
        status: '完了',
    },
    {
        id: 'event-003',
        title: '資産形成実践セミナー',
        date: '2025年10月10日',
        type: 'オフライン',
        venue: '大阪会議センター',
        totalAttendees: 75,
        capacity: 80,
        status: '完了',
    },
]

export default function PastEventsAdminPage() {
    const [searchTerm, setSearchTerm] = useState('')
    const [filterType, setFilterType] = useState<string>('all')
    const [selectedEvent, setSelectedEvent] = useState<string | null>(null)

    const filteredEvents = pastEvents.filter(event => {
        const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesType = filterType === 'all' || event.type === filterType
        return matchesSearch && matchesType
    })

    const handlePreview = (eventId: string) => {
        setSelectedEvent(eventId)
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link 
                                href="/admin/dashboard" 
                                className="text-slate-600 hover:text-slate-900 transition-colors"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </Link>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">過去イベント</h1>
                                <p className="text-sm text-slate-500 mt-1">開催済みイベントの管理と分析</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Search and Filter */}
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-2">
                                <Label className="text-sm font-medium text-slate-700 mb-2 block">
                                    イベント検索
                                </Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input
                                        placeholder="イベント名で検索..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label className="text-sm font-medium text-slate-700 mb-2 block">
                                    開催形式
                                </Label>
                                <Select value={filterType} onValueChange={setFilterType}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">すべて</SelectItem>
                                        <SelectItem value="オンライン">オンライン</SelectItem>
                                        <SelectItem value="オフライン">オフライン</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Events List */}
                <div className="space-y-4">
                    {filteredEvents.map((event) => (
                        <Card key={event.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-bold text-slate-900">
                                                {event.title}
                                            </h3>
                                            <Badge 
                                                variant="outline" 
                                                className={
                                                    event.type === 'オンライン' 
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                                        : 'bg-purple-50 text-purple-700 border-purple-300'
                                                }
                                            >
                                                {event.type === 'オンライン' ? '💻' : '🏢'} {event.type}
                                            </Badge>
                                            <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                                                {event.status}
                                            </Badge>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <Calendar className="h-4 w-4 text-slate-400" />
                                                <span>{event.date}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <MapPin className="h-4 w-4 text-slate-400" />
                                                <span>{event.venue}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <Users className="h-4 w-4 text-slate-400" />
                                                <span>{event.totalAttendees} / {event.capacity}名</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handlePreview(event.id)}
                                            className="gap-2"
                                        >
                                            <Eye className="h-4 w-4" />
                                            プレビュー
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="gap-2"
                                        >
                                            <Download className="h-4 w-4" />
                                            CSV出力
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filteredEvents.length === 0 && (
                    <Card>
                        <CardContent className="p-12 text-center">
                            <p className="text-slate-500">該当するイベントが見つかりません</p>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Preview Dialog */}
            {selectedEvent && (
                <SeatMapPreviewDialog
                    eventId={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                />
            )}
        </div>
    )
}

// Seat Map Preview Dialog Component
function SeatMapPreviewDialog({ eventId, onClose }: { eventId: string; onClose: () => void }) {
    const event = pastEvents.find(e => e.id === eventId)
    
    // Mock seat zone data matching the uploaded image
    const seatZones = [
        { id: 'zone-a', name: 'Zone A', capacity: 25, color: 'bg-red-200', borderColor: 'border-red-400' },
        { id: 'zone-b', name: 'Zone B', capacity: 25, color: 'bg-blue-200', borderColor: 'border-blue-400' },
        { id: 'zone-c', name: 'Zone C', capacity: 25, color: 'bg-green-200', borderColor: 'border-green-400' },
        { id: 'zone-d', name: 'Zone D', capacity: 25, color: 'bg-orange-200', borderColor: 'border-orange-400' },
        { id: 'zone-e', name: 'Zone E', capacity: 25, color: 'bg-blue-300', borderColor: 'border-blue-500' },
    ]

    const [selectedZone, setSelectedZone] = useState<string>('zone-c')
    const [seatConfig, setSeatConfig] = useState({ rows: 5, cols: 5 })
    const [seatType, setSeatType] = useState<'指定席' | '自由席'>('指定席')

    const selectedZoneData = seatZones.find(z => z.id === selectedZone)

    if (!event) return null

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold text-slate-900">
                        座席設定プレビュー - {event.title}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Venue Selection */}
                    <Card className="border-slate-200">
                        <CardContent className="p-6">
                            <Label className="text-sm font-bold text-slate-700 mb-4 block">
                                会場選択
                            </Label>
                            <Select defaultValue="tokyo">
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="tokyo">会場A（東京）</SelectItem>
                                    <SelectItem value="osaka">会場B（大阪）</SelectItem>
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>

                    {/* Seat Map Section */}
                    <Card className="border-slate-200">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <Label className="text-sm font-bold text-slate-700">
                                    座席マップ
                                </Label>
                                <div className="flex items-center gap-4">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2"
                                    >
                                        エリア編集に戻る
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                        × 編像削除
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Seat Map Visualization */}
                                <div className="lg:col-span-2">
                                    <div className="relative bg-slate-100 rounded-lg p-4 min-h-[500px]">
                                        {/* Stage/Screen */}
                                        <div className="mb-6 bg-slate-700 text-white text-center py-3 rounded-lg font-bold">
                                            ステージ
                                        </div>

                                        {/* Venue Map with Zones */}
                                        <div className="relative bg-white rounded-lg border-2 border-slate-300 p-4">
                                            <div className="grid grid-cols-3 gap-4 mb-4">
                                                {/* Zone A (Red) - Top Left */}
                                                <div 
                                                    className={`${seatZones[0].color} ${seatZones[0].borderColor} border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedZone === seatZones[0].id ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}`}
                                                    onClick={() => setSelectedZone(seatZones[0].id)}
                                                >
                                                    <div className="text-center">
                                                        <div className="font-bold text-sm mb-2">{seatZones[0].name}</div>
                                                        <div className="text-xs bg-white/80 rounded px-2 py-1">
                                                            定員: {seatZones[0].capacity}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-5 gap-1 mt-3">
                                                        {[...Array(25)].map((_, i) => (
                                                            <div key={i} className="bg-red-400 h-4 w-4 rounded-sm"></div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Zone B (Blue) - Top Center */}
                                                <div 
                                                    className={`${seatZones[1].color} ${seatZones[1].borderColor} border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedZone === seatZones[1].id ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}`}
                                                    onClick={() => setSelectedZone(seatZones[1].id)}
                                                >
                                                    <div className="text-center">
                                                        <div className="font-bold text-sm mb-2">{seatZones[1].name}</div>
                                                        <div className="text-xs bg-white/80 rounded px-2 py-1">
                                                            定員: {seatZones[1].capacity}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-5 gap-1 mt-3">
                                                        {[...Array(25)].map((_, i) => (
                                                            <div key={i} className="bg-blue-400 h-4 w-4 rounded-sm"></div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Zone C (Green) - Top Right */}
                                                <div 
                                                    className={`${seatZones[2].color} ${seatZones[2].borderColor} border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedZone === seatZones[2].id ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}`}
                                                    onClick={() => setSelectedZone(seatZones[2].id)}
                                                >
                                                    <div className="text-center">
                                                        <div className="font-bold text-sm mb-2">{seatZones[2].name}</div>
                                                        <div className="text-xs bg-white/80 rounded px-2 py-1">
                                                            定員: {seatZones[2].capacity}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-5 gap-1 mt-3">
                                                        {[...Array(25)].map((_, i) => (
                                                            <div key={i} className="bg-green-400 h-4 w-4 rounded-sm"></div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                {/* Zone D (Orange) - Bottom Left */}
                                                <div 
                                                    className={`${seatZones[3].color} ${seatZones[3].borderColor} border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedZone === seatZones[3].id ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}`}
                                                    onClick={() => setSelectedZone(seatZones[3].id)}
                                                >
                                                    <div className="text-center">
                                                        <div className="font-bold text-sm mb-2">{seatZones[3].name}</div>
                                                        <div className="text-xs bg-white/80 rounded px-2 py-1">
                                                            定員: {seatZones[3].capacity}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-5 gap-1 mt-3">
                                                        {[...Array(25)].map((_, i) => (
                                                            <div key={i} className="bg-orange-400 h-4 w-4 rounded-sm"></div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* Zone E (Blue) - Bottom Right */}
                                                <div 
                                                    className={`${seatZones[4].color} ${seatZones[4].borderColor} border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedZone === seatZones[4].id ? 'ring-4 ring-blue-500 scale-105' : 'hover:scale-105'}`}
                                                    onClick={() => setSelectedZone(seatZones[4].id)}
                                                >
                                                    <div className="text-center">
                                                        <div className="font-bold text-sm mb-2">{seatZones[4].name}</div>
                                                        <div className="text-xs bg-white/80 rounded px-2 py-1">
                                                            定員: {seatZones[4].capacity}
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-5 gap-1 mt-3">
                                                        {[...Array(25)].map((_, i) => (
                                                            <div key={i} className="bg-blue-500 h-4 w-4 rounded-sm"></div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Entrance markers */}
                                            <div className="mt-4 flex justify-between">
                                                <div className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                                                    入口A
                                                </div>
                                                <div className="bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                                                    入口B
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Sidebar - Zone Details */}
                                <div className="space-y-4">
                                    {/* Zone List */}
                                    <Card className="border-slate-200 bg-slate-50">
                                        <CardContent className="p-4">
                                            <Label className="text-xs font-bold text-slate-700 mb-3 block">
                                                エリア一覧
                                            </Label>
                                            <div className="space-y-2">
                                                {seatZones.map((zone) => (
                                                    <div
                                                        key={zone.id}
                                                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                                                            selectedZone === zone.id 
                                                                ? 'bg-blue-100 border-2 border-blue-500' 
                                                                : 'bg-white border border-slate-200 hover:border-slate-300'
                                                        }`}
                                                        onClick={() => setSelectedZone(zone.id)}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-6 h-6 rounded ${zone.color} ${zone.borderColor} border-2`}></div>
                                                            <span className="font-bold text-sm">{zone.name}</span>
                                                        </div>
                                                        <span className="text-xs text-slate-600">({zone.capacity}s)</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Selected Zone Configuration */}
                                    {selectedZoneData && (
                                        <Card className="border-blue-200 bg-blue-50">
                                            <CardContent className="p-4">
                                                <Label className="text-xs font-bold text-slate-700 mb-3 block">
                                                    エリア設定: {selectedZoneData.name}
                                                </Label>
                                                
                                                <div className="space-y-4">
                                                    <div>
                                                        <Label className="text-xs text-slate-600 mb-2 block">
                                                            エリア名
                                                        </Label>
                                                        <Input 
                                                            value={selectedZoneData.name}
                                                            className="bg-white"
                                                            readOnly
                                                        />
                                                    </div>

                                                    <div>
                                                        <Label className="text-xs text-slate-600 mb-2 block">
                                                            定員
                                                        </Label>
                                                        <Input 
                                                            type="number"
                                                            value={selectedZoneData.capacity}
                                                            className="bg-white"
                                                            readOnly
                                                        />
                                                    </div>

                                                    <div>
                                                        <Label className="text-xs text-slate-600 mb-2 block">
                                                            タイプ
                                                        </Label>
                                                        <Select value={seatType} onValueChange={(val) => setSeatType(val as '指定席' | '自由席')}>
                                                            <SelectTrigger className="bg-white">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="指定席">指定席</SelectItem>
                                                                <SelectItem value="自由席">自由席</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>

                                                    {/* Seat Grid Configuration */}
                                                    <div className="border-t pt-4">
                                                        <Label className="text-xs font-bold text-slate-700 mb-3 block flex items-center gap-2">
                                                            <span className="inline-block w-4 h-4 bg-blue-600 rounded-sm"></span>
                                                            座席生成設定 (25s席)
                                                        </Label>
                                                        
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div>
                                                                <Label className="text-xs text-slate-600 mb-2 block">
                                                                    行数 (Rows)
                                                                </Label>
                                                                <Input 
                                                                    type="number"
                                                                    value={seatConfig.rows}
                                                                    onChange={(e) => setSeatConfig(prev => ({ ...prev, rows: parseInt(e.target.value) || 0 }))}
                                                                    className="bg-white"
                                                                />
                                                            </div>
                                                            <div>
                                                                <Label className="text-xs text-slate-600 mb-2 block">
                                                                    列数 (Cols)
                                                                </Label>
                                                                <Input 
                                                                    type="number"
                                                                    value={seatConfig.cols}
                                                                    onChange={(e) => setSeatConfig(prev => ({ ...prev, cols: parseInt(e.target.value) || 0 }))}
                                                                    className="bg-white"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="mt-3 space-y-2">
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-slate-600">座席ルール</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs">
                                                                <input type="radio" name="seat-rule" checked readOnly />
                                                                <span>行 (A-I)</span>
                                                                <span className="text-slate-500 ml-4">連番 (1,2...)</span>
                                                            </div>
                                                        </div>

                                                        <Button 
                                                            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                                                            size="sm"
                                                        >
                                                            座席自動生成 ({seatConfig.rows * seatConfig.cols}s席)
                                                        </Button>

                                                        <div className="text-center text-xs text-slate-500 my-2">
                                                            または
                                                        </div>

                                                        <Button 
                                                            variant="outline"
                                                            className="w-full"
                                                            size="sm"
                                                        >
                                                            手動で座席を追加
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button variant="outline" onClick={onClose}>
                            キャンセル
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                            <Download className="h-4 w-4" />
                            プレビュー
                        </Button>
                        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                            保存
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
