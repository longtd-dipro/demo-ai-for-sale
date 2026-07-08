'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
    Plus,
    Edit,
    ExternalLink,
    PlayCircle,
    AlertCircle,
    Link as LinkIcon,
    ArrowRight,
    MapPin,
    BarChart3,
    Globe,
    TrendingUp,
    TrendingDown,
    Info,
    LayoutDashboard,
    FileText
} from 'lucide-react'
import type { ExternalPropertyInsertItem } from '@/lib/dummy-properties'
import { generateDummyProperties, dummyToExternalItem, type DummyPropertyItem } from '@/lib/dummy-properties'
import { ExternalSearchDrawer } from '@/components/vas-flow-v2/ExternalSearchDrawer'
import { InternalFilterBar, type InternalFilterState } from '@/components/vas-flow-v2/InternalFilterBar'
import { ExternalFilterForm, type ExternalSearchFilters } from '@/components/vas-flow-v2/ExternalFilterForm'
import { LoadingModal } from '@/components/vas-flow-v2/LoadingModal'
import { ResultModal } from '@/components/vas-flow-v2/ResultModal'
import { VasPhpLogicExperimentPanel } from '@/components/vas-flow-v2/VasPhpLogicExperimentPanel'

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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { PREFECTURES } from '@/lib/prefectures'
import { Card, CardContent } from '@/components/ui/card'

// --- Types ---
type PropertySource = 'manual' | 'scraped'
type VasType = 'FLOW' | 'OZ' | 'FAST'

interface Property {
    id: string
    name: string
    price: number
    yield: number
    cf: number // Cash Flow (Profit/Loss)
    location: string
    source: PropertySource
    shareStatus: 'shared' | 'not_shared'
    confirmStatus: 'confirmed' | 'unconfirmed'
    vasType?: VasType
    updatedAt: string
    externalUrl?: string
    rawData?: any
    vasHandlingStatus?: 'unrequested' | 'processing' | 'handled'
}

// --- Mock Data ---
const MOCK_DATA: Property[] = [
    {
        id: 'external-1',
        name: '新宿区一棟アパート「サンライズ西新宿」',
        price: 8500,
        yield: 7.2,
        cf: 125000,
        location: '東京都新宿区西新宿',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-19',
        externalUrl: 'https://www.rakumachi.jp/example/1',
        rawData: { platform: 'Rakumachi' },
        vasHandlingStatus: 'unrequested'
    },
    {
        id: 'internal-1',
        name: 'グランドメゾン東京 501',
        price: 5400,
        yield: 5.5,
        cf: 45000,
        location: '東京都渋谷区',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'FLOW',
        updatedAt: '2024-03-18'
    },
    {
        id: 'external-2',
        name: '横浜市築浅区分マンション',
        price: 3200,
        yield: 4.8,
        cf: -12000,
        location: '神奈川県横浜市中区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-19',
        externalUrl: 'https://www.homes.co.jp/example/2',
        rawData: { platform: 'Homes', isMissingData: true },
        vasHandlingStatus: 'unrequested'
    },
    {
        id: 'internal-2',
        name: 'サニーサイド横浜 202',
        price: 4800,
        yield: 6.2,
        cf: 82000,
        location: '神奈川県横浜市',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'OZ',
        updatedAt: '2024-03-17'
    },
    {
        id: 'external-3',
        name: '品川区リノベマンション',
        price: 6200,
        yield: 5.8,
        cf: 55000,
        location: '東京都品川区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-20',
        externalUrl: 'https://www.kenbiya.com/example/3',
        vasHandlingStatus: 'processing'
    },
    {
        id: 'internal-3',
        name: '中目黒レジデンス 305',
        price: 7800,
        yield: 4.9,
        cf: 35000,
        location: '東京都目黒区',
        source: 'manual',
        shareStatus: 'not_shared',
        confirmStatus: 'confirmed',
        vasType: 'FLOW',
        updatedAt: '2024-03-20'
    },
    {
        id: 'external-4',
        name: '世田谷区一戸建て投資用',
        price: 9800,
        yield: 6.5,
        cf: 110000,
        location: '東京都世田谷区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-20',
        externalUrl: 'https://www.athome.co.jp/example/4',
        vasHandlingStatus: 'handled'
    },
    {
        id: 'internal-4',
        name: '代々木パークサイド 102',
        price: 4200,
        yield: 5.2,
        cf: 28000,
        location: '東京都渋谷区',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'FAST',
        updatedAt: '2024-03-19'
    },
    {
        id: 'external-5',
        name: '川崎市高利回りアパート',
        price: 4500,
        yield: 8.5,
        cf: 95000,
        location: '神奈川県川崎市',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-19',
        externalUrl: 'https://www.rakumachi.jp/example/5',
        vasHandlingStatus: 'unrequested'
    },
    {
        id: 'internal-5',
        name: '恵比寿フラット 401',
        price: 8900,
        yield: 4.5,
        cf: 42000,
        location: '東京都渋谷区',
        source: 'manual',
        shareStatus: 'not_shared',
        confirmStatus: 'confirmed',
        vasType: 'FLOW',
        updatedAt: '2024-03-18'
    },
    {
        id: 'external-6',
        name: '武蔵小杉駅近区分マンション',
        price: 5600,
        yield: 5.1,
        cf: 22000,
        location: '神奈川県川崎市中原区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-18',
        externalUrl: 'https://www.homes.co.jp/example/6'
    },
    {
        id: 'internal-6',
        name: '自由が丘テラス 201',
        price: 7200,
        yield: 5.4,
        cf: 68000,
        location: '東京都目黒区',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'OZ',
        updatedAt: '2024-03-17'
    },
    {
        id: 'external-7',
        name: '練馬区低層アパート',
        price: 6800,
        yield: 6.8,
        cf: 88000,
        location: '東京都練馬区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-17',
        externalUrl: 'https://www.kenbiya.com/example/7'
    },
    {
        id: 'internal-7',
        name: '吉祥寺メゾン 303',
        price: 5200,
        yield: 5.9,
        cf: 48000,
        location: '東京都武蔵野市',
        source: 'manual',
        shareStatus: 'not_shared',
        confirmStatus: 'confirmed',
        vasType: 'FAST',
        updatedAt: '2024-03-16'
    },
    {
        id: 'external-8',
        name: '大田区オーナーチェンジ物件',
        price: 3800,
        yield: 7.5,
        cf: 62000,
        location: '東京都大田区',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-16',
        externalUrl: 'https://www.athome.co.jp/example/8'
    },
    {
        id: 'internal-8',
        name: '三軒茶屋ハウス 101',
        price: 6400,
        yield: 5.0,
        cf: 38000,
        location: '東京都世田谷区',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'FLOW',
        updatedAt: '2024-03-15'
    },
    {
        id: 'external-9',
        name: '千葉市商業ビル一括',
        price: 15000,
        yield: 8.2,
        cf: 250000,
        location: '千葉県千葉市',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-15',
        externalUrl: 'https://www.rakumachi.jp/example/9'
    },
    {
        id: 'internal-9',
        name: '浦和ステーションコート 505',
        price: 4600,
        yield: 6.1,
        cf: 52000,
        location: '埼玉県さいたま市',
        source: 'manual',
        shareStatus: 'not_shared',
        confirmStatus: 'confirmed',
        vasType: 'OZ',
        updatedAt: '2024-03-14'
    },
    {
        id: 'external-10',
        name: '八王子市学生向けアパート',
        price: 2900,
        yield: 9.2,
        cf: 75000,
        location: '東京都八王子市',
        source: 'scraped',
        shareStatus: 'not_shared',
        confirmStatus: 'unconfirmed',
        updatedAt: '2024-03-14',
        externalUrl: 'https://www.homes.co.jp/example/10'
    },
    {
        id: 'internal-10',
        name: '立川フロントレジデンス 202',
        price: 5800,
        yield: 5.7,
        cf: 58000,
        location: '東京都立川市',
        source: 'manual',
        shareStatus: 'shared',
        confirmStatus: 'confirmed',
        vasType: 'FAST',
        updatedAt: '2024-03-13'
    }
]

/** Standard hub: manual rows + scraped rows tagged EXTERNAL (ソース=外部データ) so 資料取得 matches v2 behavior. */
function buildStandardHubInitialProperties(): Property[] {
    const manual = MOCK_DATA.filter((p) => p.source === 'manual')
    const scrapedAsExternal = MOCK_DATA.filter((p) => p.source === 'scraped').map((p) => ({
        ...p,
        id: `${p.id}-ext`,
        rawData: { ...p.rawData, source: 'EXTERNAL' as const },
    }))
    return [...manual, ...scrapedAsExternal]
}

export type VasHubVariant = 'v2' | 'standard'

/** v2: full features. standard: no external drawer / Filter 2 / SCRAPED rows in table. */
export function VasHubPageContent({ variant }: { variant: VasHubVariant }) {
    const router = useRouter()
    const isV2 = variant === 'v2'

    // --- State ---
    const [properties, setProperties] = useState<Property[]>(() =>
        isV2 ? MOCK_DATA : buildStandardHubInitialProperties()
    )
    const [importUrl, setImportUrl] = useState('')

    // Filter 1: state for internal filter. Chỉ lọc list house đang có. Không trigger external.
    const [internalFilterState, setInternalFilterState] = useState<InternalFilterState>({
        keyword: '',
        prefecture: 'all',
        priceMax: 'all',
        vasType: 'all',
        shareStatus: 'all',
        confirmStatus: 'all',
    })
    const [appliedInternalFilters, setAppliedInternalFilters] = useState<{
        keyword: string
        prefecture: string
        priceMax: string
        vasType: string
        shareStatus: string
        confirmStatus: string
    }>({
        keyword: '',
        prefecture: 'all',
        priceMax: 'all',
        vasType: 'all',
        shareStatus: 'all',
        confirmStatus: 'all',
    })
    
    // Modals
    const [isImportModalOpen, setIsImportModalOpen] = useState(false)
    const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
    const [selectionMode, setSelectionMode] = useState<'simulation' | 'registration'>('simulation')
    const [selectedProp, setSelectedProp] = useState<Property | null>(null)
    const [externalDrawerOpen, setExternalDrawerOpen] = useState(false)
    const [justInsertedId, setJustInsertedId] = useState<string | null>(null)

    // Document Viewer Modal
    const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false)
    const [documentTargetProp, setDocumentTargetProp] = useState<Property | null>(null)

    // Pagination
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10

    // Filter 2 (外部サイト検索): state khi search từ 5 site — hiển thị trên màn hình, không dùng drawer
    const [isExternalLoading, setIsExternalLoading] = useState(false)
    const [externalResults, setExternalResults] = useState<DummyPropertyItem[]>([])
    const [isExternalResultModalOpen, setIsExternalResultModalOpen] = useState(false)

    // Filter 1: filtered list (keyword, 所在地, 価格, VAS種別, 共有状態, 確認状態). Sorted by yield desc.
    const filteredProperties = useMemo(() => {
        const filtered = properties.filter((p) => {
            // standard: never list rows whose ソース column would be SCRAPED (scraped without EXTERNAL)
            if (
                !isV2 &&
                p.source === 'scraped' &&
                p.rawData?.source !== 'EXTERNAL'
            ) {
                return false
            }
            if (appliedInternalFilters.keyword) {
                const kw = appliedInternalFilters.keyword.toLowerCase()
                if (!p.name.toLowerCase().includes(kw)) return false
            }
            if (appliedInternalFilters.prefecture && appliedInternalFilters.prefecture !== 'all') {
                const prefLabel = PREFECTURES.find((x) => x.value === appliedInternalFilters.prefecture)?.label
                if (prefLabel && !p.location.includes(prefLabel)) return false
            }
            if (appliedInternalFilters.priceMax && appliedInternalFilters.priceMax !== 'all') {
                const max = parseInt(appliedInternalFilters.priceMax, 10)
                if (!Number.isNaN(max) && p.price > max) return false
            }
            if (appliedInternalFilters.vasType && appliedInternalFilters.vasType !== 'all' && p.vasType !== appliedInternalFilters.vasType) return false
            if (appliedInternalFilters.shareStatus === 'shared' && p.shareStatus !== 'shared') return false
            if (appliedInternalFilters.shareStatus === 'not_shared' && p.shareStatus !== 'not_shared') return false
            if (appliedInternalFilters.confirmStatus === 'confirmed' && p.confirmStatus !== 'confirmed') return false
            if (appliedInternalFilters.confirmStatus === 'unconfirmed' && p.confirmStatus !== 'unconfirmed') return false
            return true
        })
        return [...filtered].sort((a, b) => b.yield - a.yield)
    }, [properties, appliedInternalFilters, isV2])

    const totalPages = Math.ceil(filteredProperties.length / itemsPerPage)
    const paginatedProperties = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage
        return filteredProperties.slice(start, start + itemsPerPage)
    }, [filteredProperties, currentPage])

    // Reset to page 1 when filters change
    useMemo(() => {
        setCurrentPage(1)
    }, [appliedInternalFilters])

    // --- Handlers ---
    // Filter 1: chỉ áp dụng điều kiện lọc lên list hiện có. Không gọi external, không loading/modal.
    const handleInternalSearch = () => {
        setAppliedInternalFilters({
            keyword: internalFilterState.keyword,
            prefecture: internalFilterState.prefecture,
            priceMax: internalFilterState.priceMax,
            vasType: internalFilterState.vasType,
            shareStatus: internalFilterState.shareStatus,
            confirmStatus: internalFilterState.confirmStatus,
        })
    }

    const handleImport = () => {
        if (!importUrl) return
        const isDuplicate = properties.some(p => p.externalUrl === importUrl)
        if (isDuplicate && !confirm('既に登録されています。上書きしますか？')) return

        const newProp: Property = {
            id: `imported-${Date.now()}`,
            name: 'インポートされた物件 (取得中)',
            price: 5000,
            yield: 6.5,
            cf: 0,
            location: '東京/神奈川',
            source: isV2 ? 'scraped' : 'manual',
            vasType: isV2 ? undefined : 'FLOW',
            shareStatus: 'not_shared',
            confirmStatus: 'unconfirmed',
            updatedAt: new Date().toLocaleDateString('ja-JP'),
            externalUrl: importUrl,
            rawData: { isMissingData: Math.random() > 0.5 }
        }
        
        setProperties([newProp, ...properties])
        setIsImportModalOpen(false)
        setImportUrl('')
    }

    const openSimulationModal = (prop: Property) => {
        setSelectedProp(prop)
        setSelectionMode('simulation')
        setIsSelectionModalOpen(true)
    }

    const openRegistrationModal = () => {
        setSelectedProp(null)
        setSelectionMode('registration')
        setIsSelectionModalOpen(true)
    }

    const handleInsertExternalProperty = useCallback((item: ExternalPropertyInsertItem) => {
        const isDuplicate = properties.some(
            (p) => p.id === item.id || (p.rawData?.source === 'EXTERNAL' && p.externalUrl === item.detailUrl)
        )
        if (isDuplicate) {
            toast.error('この物件は既にリストに追加されています')
            return
        }
        const newProp: Property = {
            id: item.id,
            name: item.title,
            price: item.price,
            yield: item.yieldValue,
            cf: 0,
            location: item.location,
            source: 'scraped',
            shareStatus: 'not_shared',
            confirmStatus: 'unconfirmed',
            updatedAt: new Date().toLocaleDateString('ja-JP'),
            externalUrl: item.detailUrl,
            rawData: { platform: item.source, source: 'EXTERNAL' }
        }
        setProperties((prev) => [newProp, ...prev])
        setJustInsertedId(newProp.id)
        toast.success('物件を追加しました')
        setTimeout(() => setJustInsertedId(null), 2000)
    }, [properties])

    const handleExternalSearch = useCallback(async (filters: ExternalSearchFilters) => {
        setIsExternalLoading(true)
        setExternalResults([])
        setIsExternalResultModalOpen(false)
        await new Promise((r) => setTimeout(r, 2000 + Math.random() * 1500))
        const results = generateDummyProperties(filters)
        setExternalResults(results)
        setIsExternalLoading(false)
        setIsExternalResultModalOpen(true)
    }, [])

    const handleInsertFromExternalResult = useCallback((property: DummyPropertyItem) => {
        handleInsertExternalProperty(dummyToExternalItem(property))
        setIsExternalResultModalOpen(false)
    }, [handleInsertExternalProperty])

    const handleSelectionConfirm = (type: VasType) => {
        setIsSelectionModalOpen(false)
        const basePath = '/mypage/vas-hub'
        const typePath = type === 'FLOW' ? 'new' : `${type.toLowerCase()}/new`
        const query = selectedProp ? `?propertyId=${selectedProp.id}${type === 'FLOW' ? '&type=vas' : ''}` : ''
        
        router.push(`${basePath}/${typePath}${query}`)
    }

    const handleToggleShare = (id: string) => {
        setProperties(prev => prev.map(p => {
            if (p.id === id) {
                const newStatus = p.shareStatus === 'shared' ? 'not_shared' : 'shared'
                toast.success(newStatus === 'shared' ? 'VASに共有しました' : '共有を解除しました')
                return { ...p, shareStatus: newStatus }
            }
            return p
        }))
    }

    const handleRequestDocument = (id: string) => {
        setProperties(prev => prev.map(p => {
            if (p.id === id) {
                toast.success('資料申請を受け付けました')
                return { ...p, vasHandlingStatus: 'processing' }
            }
            return p
        }))
    }

    const formatPrice = (p: number) => new Intl.NumberFormat('ja-JP').format(p)
    const formatMoney = (m: number) => new Intl.NumberFormat('ja-JP').format(m)

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/80">
            {/* Hero-style Header — 楽町/SUUMO inspired */}
            <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl shadow-sm">
                <div className="max-w-[1680px] mx-auto px-6 lg:px-8 py-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-5">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/25 ring-2 ring-white/20">
                                <LayoutDashboard className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                                        VAS FLOW <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">HUB</span>
                                    </h1>
                                    <Badge className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 text-blue-700 border-blue-200/80 font-bold uppercase tracking-wider text-[10px] px-2.5 py-0.5">
                                        V2 PRO
                                    </Badge>
                                </div>
                                <p className="text-sm text-slate-500 font-medium mt-0.5">
                                    物件検索・管理・投資シミュレーションを一元化
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white gap-2 font-bold shadow-lg shadow-blue-500/25 border-0 px-6 h-11 rounded-xl"
                                onClick={openRegistrationModal}
                            >
                                <Plus className="w-4 h-4" />
                                新規登録
                            </Button>
                            {isV2 && (
                                <Button
                                    variant="outline"
                                    className="gap-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 font-semibold text-slate-700 h-11 rounded-xl"
                                    onClick={() => setIsImportModalOpen(true)}
                                >
                                    <LinkIcon className="w-4 h-4 text-blue-600" />
                                    URLインポート
                                </Button>
                            )}
                            {isV2 && (
                                <Button
                                    variant="outline"
                                    className="gap-2 border-amber-200 bg-amber-50/90 hover:bg-amber-100 text-amber-800 font-semibold border h-11 rounded-xl"
                                    onClick={() => setExternalDrawerOpen(true)}
                                >
                                    <Globe className="w-4 h-4 text-amber-600" />
                                    外部から物件検索
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-[1680px] mx-auto px-6 lg:px-8 py-8 space-y-8">
                {/* Filter 1 — リスト絞り込み */}
                <section className="space-y-3">
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider border border-slate-200/60">
                            Filter 1
                        </span>
                        <span className="text-sm text-slate-500 font-medium">登録済み物件の絞り込み</span>
                    </div>
                    <InternalFilterBar
                        filters={internalFilterState}
                        onFiltersChange={(updates) => setInternalFilterState((prev) => ({ ...prev, ...updates }))}
                        onSearch={handleInternalSearch}
                    />
                </section>

                {/* Filter 2 — 外部サイト検索 (v2 only) */}
                {isV2 && (
                    <section className="space-y-3">
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider border border-amber-200/80">
                                Filter 2
                            </span>
                            <span className="text-sm text-slate-500 font-medium">都道府県・利回り・物件種別・価格で検索 → 5サイトから取得</span>
                        </div>
                        <Card className="border border-amber-200/60 bg-gradient-to-br from-amber-50/80 to-orange-50/40 rounded-2xl shadow-lg shadow-amber-500/5 overflow-hidden">
                            <CardContent className="p-6 lg:p-8">
                                <ExternalFilterForm
                                    onSubmit={handleExternalSearch}
                                    isSearching={isExternalLoading}
                                />
                            </CardContent>
                        </Card>
                    </section>
                )}

                {/* IVP-WEB PHP 相当の試算（v2 のみ） */}
                {isV2 && (
                    <section className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-800 text-xs font-bold uppercase tracking-wider border border-indigo-200/80">
                                PHP logic
                            </span>
                            <span className="text-sm text-slate-500 font-medium">
                                旧システムと同じ式で出力を検証
                            </span>
                        </div>
                        <VasPhpLogicExperimentPanel />
                    </section>
                )}

                {/* Result List — Premium table block */}
                <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/30 overflow-hidden">
                    <div className="px-6 lg:px-8 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-white flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-base font-bold text-slate-800 tracking-tight">
                                物件一覧
                            </h2>
                            <span className="text-sm text-slate-500 font-medium">
                                {filteredProperties.length}件
                            </span>
                        </div>
                        <Button variant="ghost" size="sm" className="h-9 text-xs font-semibold text-slate-500 hover:text-blue-600 hover:bg-blue-50/50 rounded-lg">
                            Export CSV
                        </Button>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent border-slate-100 bg-slate-50/50">
                                <TableHead className="w-[80px] text-center text-slate-500 font-semibold text-xs">ID</TableHead>
                                <TableHead className="w-[200px] text-slate-500 font-semibold text-xs">物件名</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">価格</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">利回り</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">CF (年)</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">所在地</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">ソース</TableHead>
                                {isV2 && (
                                    <TableHead className="text-slate-500 font-semibold text-xs text-center">詳細外部</TableHead>
                                )}
                                <TableHead className="text-slate-500 font-semibold text-xs text-center">資料取得</TableHead>
                                <TableHead className="text-slate-500 font-semibold text-xs">状態</TableHead>
                                <TableHead className="text-center text-slate-500 font-semibold text-xs pr-8">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedProperties.map((prop) => (
                                <TableRow
                                    key={prop.id}
                                    className={cn(
                                        'group hover:bg-slate-50/70 border-slate-100 transition-all duration-300 cursor-pointer',
                                        justInsertedId === prop.id && 'bg-amber-50/80 border-l-4 border-l-amber-400 animate-in fade-in duration-500'
                                    )}
                                >
                                    <TableCell className="text-center font-mono text-[10px] text-slate-400">{prop.id.split('-').pop()}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="font-black text-slate-900 line-clamp-1">{prop.name}</span>
                                            {prop.rawData?.isMissingData && (
                                                <div className="group/tip relative flex items-center">
                                                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-2.5 bg-slate-900 text-white text-[10px] rounded-lg shadow-2xl opacity-0 group-hover/tip:opacity-100 transition-all pointer-events-none whitespace-nowrap z-50">
                                                        一部データが不足しています。シミュレーション前に入力してください
                                                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900" />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-black text-slate-800 tracking-tight">{formatPrice(prop.price)}<span className="text-[10px] ml-0.5 text-slate-400 font-bold">万円</span></span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-black text-blue-600">{prop.yield.toFixed(1)}<span className="text-[10px] ml-0.5">%</span></span>
                                    </TableCell>
                                    <TableCell>
                                        <div className={cn(
                                            "flex items-center gap-1 font-black",
                                            prop.cf > 0 ? "text-emerald-500" : prop.cf < 0 ? "text-rose-500" : "text-slate-300"
                                        )}>
                                            {prop.cf !== 0 && (prop.cf > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />)}
                                            {formatMoney(prop.cf)}<span className="text-[10px] font-bold">円</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-slate-500 font-semibold truncate max-w-[140px]">
                                            <MapPin className="w-3 h-3 text-slate-300" />
                                            {prop.location}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {prop.source === 'scraped' ? (
                                            prop.rawData?.source === 'EXTERNAL' ? (
                                                <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-black text-[10px] h-6 px-2.5">外部データ</Badge>
                                            ) : (
                                                <Badge className="bg-orange-50 text-orange-600 border-none shadow-none font-black text-[10px] h-6 px-2.5">SCRAPED</Badge>
                                            )
                                        ) : (
                                            <Badge className="bg-blue-50 text-blue-600 border-none shadow-none font-black text-[10px] h-6 px-2.5">{prop.vasType || 'MANUAL'}</Badge>
                                        )}
                                    </TableCell>
                                    {isV2 && (
                                        <TableCell className="text-center">
                                            {prop.externalUrl ? (
                                                <button 
                                                    className="text-slate-400 hover:text-blue-600 transition-colors p-2 hover:bg-blue-50 rounded-lg mx-auto block"
                                                    onClick={(e) => { e.stopPropagation(); window.open(prop.externalUrl, '_blank') }}
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </button>
                                            ) : (
                                                <span className="text-slate-200">ー</span>
                                            )}
                                        </TableCell>
                                    )}
                                    <TableCell className="text-center">
                                        {prop.source === 'scraped' ? (
                                            prop.vasHandlingStatus === 'unrequested' || !prop.vasHandlingStatus ? (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 text-[10px] font-bold px-2 rounded-lg border-blue-200 text-blue-600 hover:bg-blue-50"
                                                    onClick={(e) => { e.stopPropagation(); handleRequestDocument(prop.id) }}
                                                >
                                                    資料申請
                                                </Button>
                                            ) : prop.vasHandlingStatus === 'processing' ? (
                                                <Badge className="bg-amber-50 text-amber-600 border-none text-[10px] px-2 h-6 font-bold shadow-none whitespace-nowrap">
                                                    VAS取扱中
                                                </Badge>
                                            ) : (
                                                <div className="flex flex-col gap-1 items-center">
                                                    <Badge className="bg-emerald-50 text-emerald-600 border-none text-[10px] px-2 h-5 font-bold shadow-none whitespace-nowrap">
                                                        VAS取扱済
                                                    </Badge>
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="h-6 px-1.5 text-[10px] text-slate-500 hover:text-blue-600 hover:bg-blue-50 py-0"
                                                        onClick={(e) => { 
                                                            e.stopPropagation(); 
                                                            setDocumentTargetProp(prop);
                                                            setIsDocumentModalOpen(true);
                                                        }}
                                                    >
                                                        <FileText className="w-3 h-3 mr-1" />
                                                        資料確認
                                                    </Button>
                                                </div>
                                            )
                                        ) : (
                                            <span className="text-slate-200">ー</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            {prop.shareStatus === 'shared' ? (
                                                <Badge className="bg-emerald-500 text-white border-none text-[8px] h-4 w-fit px-1.5">共有中</Badge>
                                            ) : (
                                                <Badge className="bg-slate-100 text-slate-400 border-none text-[8px] h-4 w-fit px-1.5">未共有</Badge>
                                            )}
                                            {prop.confirmStatus === 'confirmed' ? (
                                                <Badge className="bg-blue-500 text-white border-none text-[8px] h-4 w-fit px-1.5">確認済</Badge>
                                            ) : (
                                                <Badge className="bg-slate-100 text-slate-400 border-none text-[8px] h-4 w-fit px-1.5">未確認</Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex items-center justify-center gap-3" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-2 min-w-[140px] justify-end">
                                                {prop.source === 'scraped' ? (
                                                    <>
                                                        <Button variant="ghost" className="h-8 px-3 text-slate-600 hover:text-blue-600 hover:bg-blue-50 font-black rounded-lg text-xs" onClick={() => router.push(`/mypage/property/${prop.id}`)}>
                                                            詳細
                                                        </Button>
                                                        <Button 
                                                            className="h-8 bg-blue-600 hover:bg-blue-700 text-white px-3 font-black rounded-lg shadow-md shadow-blue-100 flex items-center gap-1.5 text-xs"
                                                            onClick={() => openSimulationModal(prop)}
                                                        >
                                                            <PlayCircle className="w-3.5 h-3.5" />
                                                            シム
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Button 
                                                            variant="ghost" 
                                                            className="h-8 px-3 text-slate-600 hover:text-blue-600 hover:bg-blue-50 font-black rounded-lg flex items-center gap-1.5 text-xs"
                                                            onClick={() => router.push(`/mypage/vas-hub/${prop.vasType === 'FLOW' ? 'edit' : prop.vasType?.toLowerCase() + '/edit'}/${prop.id}`)}
                                                        >
                                                            <Edit className="w-3.5 h-3.5" />
                                                            編集
                                                        </Button>
                                                        <Button 
                                                            className="h-8 bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 px-3 font-black rounded-lg shadow-sm flex items-center gap-1.5 text-xs"
                                                            onClick={() => router.push(`/mypage/vas-hub/${prop.vasType === 'FLOW' ? 'result' : prop.vasType?.toLowerCase() + '/result'}/${prop.id}`)}
                                                        >
                                                            <BarChart3 className="w-3.5 h-3.5" />
                                                            結果
                                                        </Button>
                                                    </>
                                                )}
                                            </div>

                                            <div className="w-[1px] h-4 bg-slate-200" />

                                            <div className="flex items-center gap-2 min-w-[120px]">
                                                {prop.shareStatus === 'shared' ? (
                                                    <>
                                                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">共有中</span>
                                                        <Button 
                                                            variant="ghost" 
                                                            className="h-8 px-3 text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-black rounded-lg text-xs"
                                                            onClick={() => handleToggleShare(prop.id)}
                                                        >
                                                            共有解除
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button 
                                                        className="h-8 bg-slate-800 hover:bg-slate-900 text-white px-4 font-black rounded-lg shadow-md shadow-slate-200 text-xs w-full"
                                                        onClick={() => handleToggleShare(prop.id)}
                                                    >
                                                        VASに共有
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {/* Pagination UI */}
                    <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-xs text-slate-500 font-bold">
                            Showing <span className="text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-slate-900">{Math.min(currentPage * itemsPerPage, filteredProperties.length)}</span> of <span className="text-slate-900">{filteredProperties.length}</span> properties
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="h-8 px-3 border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs disabled:opacity-50"
                            >
                                Previous
                            </Button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => setCurrentPage(page)}
                                        className={cn(
                                            "h-8 w-8 p-0 font-bold rounded-lg text-xs",
                                            currentPage === page ? "bg-blue-600 text-white hover:bg-blue-700" : "text-slate-600 hover:bg-slate-100"
                                        )}
                                    >
                                        {page}
                                    </Button>
                                ))}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="h-8 px-3 border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold rounded-lg text-xs disabled:opacity-50"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </section>
            </main>

            {/* Selection Modal (Simulation or Registration) */}
            <Dialog open={isSelectionModalOpen} onOpenChange={setIsSelectionModalOpen}>
                <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
                    <div className="bg-gradient-to-tr from-blue-700 to-blue-500 p-8 text-white relative">
                        <DialogTitle className="text-2xl font-black flex items-center gap-3">
                            <Plus className="w-6 h-6 border-2 border-white rounded-md" />
                            {selectionMode === 'simulation' ? 'シミュレーション開始' : '登録タイプ選択'}
                        </DialogTitle>
                        <DialogDescription className="text-blue-50 mt-2 font-medium">
                            {selectionMode === 'simulation' 
                                ? `「${selectedProp?.name}」のデータを引き継いでシミュレーションを作成します。`
                                : '新しく登録するシミュレーションのタイプを選択してください。'}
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

            {/* URL Import Modal (v2 only) */}
            {isV2 && (
                <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
                    <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none rounded-2xl">
                        <div className="p-8 border-b bg-slate-50/50">
                            <DialogTitle className="text-xl font-black text-slate-900 flex items-center gap-2">
                                <LinkIcon className="w-5 h-5 text-blue-600" />
                                物件URLインポート
                            </DialogTitle>
                            <DialogDescription className="text-slate-500 font-semibold text-xs mt-1 uppercase tracking-wider">
                                URLから物件データを自動抽出
                            </DialogDescription>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="bg-amber-50 rounded-xl p-4 flex gap-3 border border-amber-100">
                                <Info className="w-5 h-5 text-amber-500 shrink-0" />
                                <div>
                                    <div className="text-xs font-black text-amber-700">Supported Sites</div>
                                    <div className="text-[10px] text-amber-600 font-bold mt-0.5">
                                        楽天まち / ホームズ / 健美家 / アットホーム / CBiz
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Target URL</label>
                                <Input
                                    placeholder="https://www.rakumachi.jp/..."
                                    value={importUrl}
                                    onChange={(e) => setImportUrl(e.target.value)}
                                    className="h-12 bg-slate-50/50 border-slate-100 focus:ring-2 focus:ring-blue-100 rounded-xl font-medium"
                                />
                            </div>
                        </div>

                        <div className="p-8 pt-0 flex gap-3">
                            <Button variant="ghost" className="flex-1 h-11 font-black text-slate-400" onClick={() => setIsImportModalOpen(false)}>
                                キャンセル
                            </Button>
                            <Button 
                                className="flex-1 h-11 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-lg shadow-blue-100"
                                onClick={handleImport}
                            >
                                インポート実行
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}

            {isV2 && (
                <>
                    <ExternalSearchDrawer
                        open={externalDrawerOpen}
                        onOpenChange={setExternalDrawerOpen}
                    />

                    <LoadingModal open={isExternalLoading} />
                    <ResultModal
                        open={isExternalResultModalOpen}
                        onOpenChange={setIsExternalResultModalOpen}
                        results={externalResults}
                        onInsert={handleInsertFromExternalResult}
                    />
                </>
            )}
            <DocumentViewerModal
                prop={documentTargetProp}
                open={isDocumentModalOpen}
                onOpenChange={setIsDocumentModalOpen}
            />
        </div>
    )
}

function DocumentViewerModal({
    prop,
    open,
    onOpenChange
}: {
    prop: Property | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    if (!prop) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader className="mb-4">
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        取得済み資料: {prop.name}
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <p className="text-sm text-slate-600 font-medium">
                        Adminからアップロードされた取得済み資料一覧です。
                    </p>
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-sm">マイソク（募集図面）.pdf</p>
                                <p className="text-xs text-slate-500">2.4 MB • 2024-03-22 更新</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-100 font-bold" onClick={() => toast.success('ダウンロードを開始しました')}>
                            DL
                        </Button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-sm">レントロール.xlsx</p>
                                <p className="text-xs text-slate-500">45 KB • 2024-03-22 更新</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-100 font-bold" onClick={() => toast.success('ダウンロードを開始しました')}>
                            DL
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
