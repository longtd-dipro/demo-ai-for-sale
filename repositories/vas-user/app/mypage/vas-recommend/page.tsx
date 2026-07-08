'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import {
    Search,
    Filter,
    Building2,
    MapPin,
    Calendar,
    TrendingUp,
    Download,
    AlertCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

// --- Types ---
interface RecommendProperty {
    id: string
    propertyId: string // e.g., '765'
    name: string
    price: number // in 10k yen
    rent: number // monthly rent
    yield: number // percentage
    cf: number // Annual Cashflow
    location: string
    structure: string
    buildYear: number
    area: string // 地域
    updatedAt: string
    isTransferred: boolean // User đã転記 chưa
}

// --- Mock Data ---
const MOCK_RECOMMEND_DATA: RecommendProperty[] = [
    {
        id: 'rec-001',
        propertyId: '765',
        name: 'Gracias Court八尾',
        price: 5800,
        rent: 280000,
        yield: 5.79,
        cf: 1250000,
        location: '大阪府八尾市',
        structure: 'RC造',
        buildYear: 2015,
        area: '関西',
        updatedAt: '2024-02-01',
        isTransferred: false,
    },
    {
        id: 'rec-002',
        propertyId: '821',
        name: 'パークサイド横浜',
        price: 7200,
        rent: 350000,
        yield: 5.83,
        cf: 1580000,
        location: '神奈川県横浜市',
        structure: 'SRC造',
        buildYear: 2018,
        area: '関東',
        updatedAt: '2024-01-28',
        isTransferred: true, // Already transferred
    },
    {
        id: 'rec-003',
        propertyId: '903',
        name: 'サニーコート福岡',
        price: 4500,
        rent: 220000,
        yield: 5.87,
        cf: 980000,
        location: '福岡県福岡市',
        structure: 'RC造',
        buildYear: 2016,
        area: '九州',
        updatedAt: '2024-01-25',
        isTransferred: false,
    },
    {
        id: 'rec-004',
        propertyId: '1042',
        name: 'グリーンヒルズ名古屋',
        price: 6300,
        rent: 310000,
        yield: 5.90,
        cf: 1420000,
        location: '愛知県名古屋市',
        structure: 'RC造',
        buildYear: 2017,
        area: '中部',
        updatedAt: '2024-01-20',
        isTransferred: false,
    },
    {
        id: 'rec-005',
        propertyId: '1125',
        name: 'リバーサイド仙台',
        price: 5100,
        rent: 245000,
        yield: 5.76,
        cf: 1050000,
        location: '宮城県仙台市',
        structure: 'RC造',
        buildYear: 2019,
        area: '東北',
        updatedAt: '2024-01-15',
        isTransferred: false,
    },
]

export default function VasRecommendPage() {
    const router = useRouter()
    const [selectedProp, setSelectedProp] = useState<RecommendProperty | null>(null)
    const [isFilterOpen, setIsFilterOpen] = useState(true)
    const [confirmDialog, setConfirmDialog] = useState<{
        open: boolean
        property: RecommendProperty | null
        targetType: 'FAST' | 'FLOW' | null
    }>({
        open: false,
        property: null,
        targetType: null,
    })

    // --- Handlers ---
    const handleTransferClick = (property: RecommendProperty, type: 'FAST' | 'FLOW') => {
        setConfirmDialog({
            open: true,
            property,
            targetType: type,
        })
    }

    const handleConfirmTransfer = () => {
        if (!confirmDialog.property || !confirmDialog.targetType) return

        // Simulate backend call - clone property and create VAS FLOW FAST/FLOW record
        const newId = `new-${Date.now()}`
        
        // Close dialog
        setConfirmDialog({ open: false, property: null, targetType: null })
        
        // Close drawer
        setSelectedProp(null)

        // Redirect to edit page
        const basePath = '/mypage/vas-hub'
        if (confirmDialog.targetType === 'FAST') {
            router.push(`${basePath}/fast/edit/${newId}?from=recommend&sourceId=${confirmDialog.property.propertyId}`)
        } else {
            router.push(`${basePath}/edit/${newId}?from=recommend&sourceId=${confirmDialog.property.propertyId}`)
        }
    }

    // --- Render Helpers ---
    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('ja-JP').format(amount)
    }

    return (
        <div className="min-h-screen bg-slate-50/50">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 sticky top-0 z-30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold text-slate-900">VAS 推薦物件</h1>
                            <Badge 
                                variant="outline" 
                                className="bg-blue-50 text-blue-700 border-blue-200 font-normal text-xs"
                            >
                                テンプレート物件
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            Admin Recommended Properties
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            className="gap-2 border-slate-300 hover:bg-slate-50"
                            asChild
                        >
                            <Link href="/mypage/vas-hub">
                                <Building2 className="w-4 h-4" />
                                VAS FLOWへ戻る
                            </Link>
                        </Button>
                    </div>
                </div>
            </header>

            <div className="p-4 md:p-6 max-w-[1600px] mx-auto space-y-4">
                {/* Info Banner */}
                <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-blue-900">
                                <p className="font-semibold mb-1">💡 この物件は管理者が提案した参考物件です</p>
                                <p className="text-blue-700">
                                    転記後はご自身のシミュレーションとして自由に編集できます。
                                    金利・頭金・融資期間などを調整し、最適なプランをお作りください。
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Filter Bar */}
                <Card className="border shadow-sm bg-white">
                    <div 
                        className="p-4 border-b flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                    >
                        <div className="flex items-center gap-2 font-semibold text-slate-700">
                            <Search className="w-4 h-4" />
                            検索条件
                        </div>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Filter className={`w-4 h-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                        </Button>
                    </div>

                    {isFilterOpen && (
                        <CardContent className="p-4 bg-slate-50/50">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                                {/* Keyword */}
                                <div className="md:col-span-3 space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">キーワード</label>
                                    <div className="relative">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="物件名 / 所在地"
                                            className="pl-9 bg-white"
                                        />
                                    </div>
                                </div>

                                {/* Area Filter */}
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">地域</label>
                                    <Select>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="すべて" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">すべて</SelectItem>
                                            <SelectItem value="関東">関東</SelectItem>
                                            <SelectItem value="関西">関西</SelectItem>
                                            <SelectItem value="中部">中部</SelectItem>
                                            <SelectItem value="東北">東北</SelectItem>
                                            <SelectItem value="九州">九州</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Price Range */}
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">価格帯</label>
                                    <Select>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="すべて" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">すべて</SelectItem>
                                            <SelectItem value="0-5000">〜5,000万</SelectItem>
                                            <SelectItem value="5000-7000">5,000万〜7,000万</SelectItem>
                                            <SelectItem value="7000-10000">7,000万〜1億</SelectItem>
                                            <SelectItem value="10000+">1億〜</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Yield Filter */}
                                <div className="md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">利回り</label>
                                    <Select>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="すべて" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">すべて</SelectItem>
                                            <SelectItem value="0-5">〜5%</SelectItem>
                                            <SelectItem value="5-6">5%〜6%</SelectItem>
                                            <SelectItem value="6-7">6%〜7%</SelectItem>
                                            <SelectItem value="7+">7%〜</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Build Year Filter */}
                                <div className="md:col-span-1 space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">築年数</label>
                                    <Select>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="すべて" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">すべて</SelectItem>
                                            <SelectItem value="0-5">〜5年</SelectItem>
                                            <SelectItem value="5-10">5年〜10年</SelectItem>
                                            <SelectItem value="10-15">10年〜15年</SelectItem>
                                            <SelectItem value="15+">15年〜</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Buttons */}
                                <div className="md:col-span-2 flex gap-2">
                                    <Button className="flex-1 bg-slate-900 text-white hover:bg-slate-800">
                                        検索
                                    </Button>
                                    <Button variant="outline" className="flex-1">
                                        リセット
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>

                {/* Data Table */}
                <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50 sticky top-0 z-20">
                                <TableRow className="hover:bg-slate-50 border-b-slate-200">
                                    <TableHead className="w-[100px] font-semibold text-slate-600">管理番号</TableHead>
                                    <TableHead className="min-w-[220px] font-semibold text-slate-600">物件名</TableHead>
                                    <TableHead className="text-right font-semibold text-slate-600">価格</TableHead>
                                    <TableHead className="text-right font-semibold text-slate-600">利回り</TableHead>
                                    <TableHead className="text-right font-semibold text-slate-600">想定CF</TableHead>
                                    <TableHead className="w-[100px] font-semibold text-slate-600">更新日</TableHead>
                                    <TableHead className="w-[140px] text-center font-semibold text-slate-600">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {MOCK_RECOMMEND_DATA.map((row, index) => (
                                    <TableRow
                                        key={row.id}
                                        className={`
                                            cursor-pointer transition-colors border-b-slate-100 group
                                            ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                                            hover:bg-blue-50/50
                                        `}
                                        onClick={() => setSelectedProp(row)}
                                    >
                                        <TableCell className="font-mono text-slate-500">{row.propertyId}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <span className="font-medium text-slate-900">{row.name}</span>
                                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" />
                                                    {row.location}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatMoney(row.price)}万
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-slate-600">
                                            {row.yield.toFixed(2)}%
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums font-medium text-green-600">
                                            {formatMoney(row.cf)}
                                        </TableCell>
                                        <TableCell className="text-slate-500 text-sm">
                                            {row.updatedAt}
                                        </TableCell>
                                        <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                                            {row.isTransferred ? (
                                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0">
                                                    転記済み
                                                </Badge>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        setSelectedProp(row)
                                                    }}
                                                >
                                                    転記
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            {/* Detail Drawer (Sheet) */}
            <Sheet open={!!selectedProp} onOpenChange={(open) => !open && setSelectedProp(null)}>
                <SheetContent className="w-[90vw] sm:w-[600px] overflow-y-auto p-0">
                    {selectedProp && (
                        <div className="p-6 sm:p-8">
                            <SheetHeader className="mb-8">
                                <SheetTitle className="text-2xl font-bold">{selectedProp.name}</SheetTitle>
                                <SheetDescription className="flex flex-col gap-2 pt-2">
                                    <span className="text-sm">管理番号: {selectedProp.propertyId}</span>
                                    <Badge 
                                        variant="outline" 
                                        className="w-fit bg-amber-50 text-amber-700 border-amber-200 text-xs px-3 py-1"
                                    >
                                        テンプレート物件（Admin作成）
                                    </Badge>
                                </SheetDescription>
                            </SheetHeader>

                            <div className="space-y-8">
                                {/* Info Banner */}
                                <Card className="border-blue-200 bg-blue-50">
                                    <CardContent className="p-4">
                                        <div className="flex items-start gap-3">
                                            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm text-blue-900 leading-relaxed">
                                                この物件は管理者が提案した参考物件です。
                                                転記後はご自身のシミュレーションとして自由に編集できます。
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Basic Info Section */}
                                <div className="space-y-5">
                                    <h3 className="text-base font-bold text-slate-900 border-b pb-3">基本情報</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">物件価格</p>
                                            <p className="text-xl font-mono font-bold text-slate-900">{formatMoney(selectedProp.price)}万円</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">想定家賃（月）</p>
                                            <p className="text-xl font-mono font-bold text-slate-900">{formatMoney(selectedProp.rent)}円</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">表面利回り</p>
                                            <p className="text-2xl font-mono font-bold text-blue-600">{selectedProp.yield}%</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">想定年間CF</p>
                                            <p className="text-xl font-mono font-bold text-green-600">
                                                {formatMoney(selectedProp.cf)}円
                                            </p>
                                        </div>
                                    </div>

                                    <Separator className="my-6" />

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">所在地</p>
                                            <p className="text-sm font-medium flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400" />
                                                {selectedProp.location}
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">構造</p>
                                            <p className="text-sm font-medium">{selectedProp.structure}</p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">築年数</p>
                                            <div className="text-sm font-medium flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-slate-400" />
                                                <span>{new Date().getFullYear() - selectedProp.buildYear}年</span>
                                                <span className="text-xs text-slate-500">({selectedProp.buildYear}年築)</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-xs font-medium text-muted-foreground">地域</p>
                                            <p className="text-sm font-medium">{selectedProp.area}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Transfer Action Section */}
                                <div className="space-y-5">
                                    <h3 className="text-base font-bold text-slate-900 border-b pb-3">転記アクション</h3>
                                    
                                    {selectedProp.isTransferred ? (
                                        <Card className="border-emerald-200 bg-emerald-50">
                                            <CardContent className="p-6 text-center">
                                                <p className="text-base text-emerald-900 font-medium mb-4">
                                                    ✓ この物件は転記済みです
                                                </p>
                                                <Button
                                                    variant="outline"
                                                    className="w-full gap-2 border-emerald-300 hover:bg-emerald-100 h-11"
                                                    onClick={() => router.push('/mypage/vas-hub')}
                                                >
                                                    <Building2 className="w-5 h-5" />
                                                    VAS FLOWで確認
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="space-y-4">
                                            <p className="text-sm text-muted-foreground">
                                                転記先のシミュレーションタイプを選択してください
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <Button 
                                                    className="w-full bg-blue-600 hover:bg-blue-700 gap-3 h-auto py-6 flex-col"
                                                    onClick={() => handleTransferClick(selectedProp, 'FAST')}
                                                >
                                                    <TrendingUp className="w-6 h-6" />
                                                    <span className="font-bold text-base">FASTに転記</span>
                                                    <span className="text-xs opacity-90">簡易シミュレーション</span>
                                                </Button>
                                                <Button 
                                                    variant="outline"
                                                    className="w-full gap-3 h-auto py-6 flex-col border-2 hover:bg-slate-50"
                                                    onClick={() => handleTransferClick(selectedProp, 'FLOW')}
                                                >
                                                    <Building2 className="w-6 h-6" />
                                                    <span className="font-bold text-base">FLOWに転記</span>
                                                    <span className="text-xs text-muted-foreground">詳細シミュレーション</span>
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Additional Info */}
                                <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                                    <p className="text-sm text-slate-700 leading-relaxed">
                                        <span className="font-semibold block mb-2">転記後の流れ：</span>
                                        <span className="space-y-1.5 block">
                                            <span className="block">1. 物件情報がコピーされます</span>
                                            <span className="block">2. 編集画面が開きます</span>
                                            <span className="block">3. 金利・頭金・融資期間などを調整できます</span>
                                            <span className="block">4. 保存すると、あなたのシミュレーションとして登録されます</span>
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>

            {/* Confirmation Dialog */}
            <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, property: null, targetType: null })}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-blue-600" />
                            転記の確認
                        </DialogTitle>
                        <DialogDescription className="text-base pt-2">
                            この物件情報をあなたのVAS {confirmDialog.targetType}に転記しますか？
                        </DialogDescription>
                    </DialogHeader>
                    
                    {confirmDialog.property && (
                        <div className="py-4">
                            <Card className="border-slate-200">
                                <CardContent className="p-4">
                                    <p className="font-bold text-slate-900 mb-2">{confirmDialog.property.name}</p>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">価格：</span>
                                            <span className="font-medium">{formatMoney(confirmDialog.property.price)}万円</span>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">利回り：</span>
                                            <span className="font-medium">{confirmDialog.property.yield}%</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            
                            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <p className="text-sm text-blue-900">
                                    <span className="font-semibold">※ 転記後はご自身で条件を編集できます</span>
                                    <br />
                                    <span className="text-xs text-blue-700">
                                        金利、頭金、融資期間などを調整して、最適なシミュレーションを作成してください。
                                    </span>
                                </p>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button 
                            variant="outline" 
                            onClick={() => setConfirmDialog({ open: false, property: null, targetType: null })}
                        >
                            キャンセル
                        </Button>
                        <Button 
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleConfirmTransfer}
                        >
                            転記する
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
