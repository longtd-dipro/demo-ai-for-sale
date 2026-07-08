'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Search,
    MoreHorizontal,
    Plus,
    ArrowUpRight,
    Trash2,
    ChevronRight,
    ExternalLink,
    RefreshCw,
    Info,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Download,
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { toast } from 'sonner'

// Types
type MemberType = 'IVP会員' | 'VAS会員' | '非会員'
type RegistrationRole = '主登録' | '副登録'
type Status = '決済済' | '申込済' | '未決済' | 'キャンセル' | 'ー'
type Classification = 'VOC' | 'アドバイザー' | '申込予定' | 'プレー'

interface Customer {
    id: string
    name: string
    email: string
    registrationRole: RegistrationRole
    memberType: MemberType
    ivpMemberId: string | null
    classifications?: Record<Classification, boolean>
    updatedAt: string
    parentId?: string | null
    parentName?: string | null
    entryStatus?: Status
    consultationStatus?: Status
    advisoryStatus?: Status
}

// Mock Data
const initialCustomers: Customer[] = [
    {
        id: '102456',
        name: '山田 太郎',
        email: 'taro.yamada@example.com',
        registrationRole: '主登録',
        memberType: 'IVP会員',
        ivpMemberId: '882193',
        entryStatus: '決済済',
        consultationStatus: '決済済',
        advisoryStatus: 'ー',
        classifications: { 'VOC': true, 'アドバイザー': false, '申込予定': false, 'プレー': false },
        updatedAt: '2024/02/03 14:00',
        parentId: null
    },
    {
        id: '102457',
        name: '佐藤 佳代',
        email: 'kayo.sato@example.com',
        registrationRole: '副登録',
        memberType: 'IVP会員',
        ivpMemberId: '882193', // Inherited
        entryStatus: '決済済',
        consultationStatus: 'ー',
        advisoryStatus: 'ー',
        classifications: { 'VOC': false, 'アドバイザー': true, '申込予定': false, 'プレー': false },
        updatedAt: '2024/02/03 10:30',
        parentId: '102456',
        parentName: '山田 太郎'
    },
    {
        id: '102458',
        name: '鈴木 一郎',
        email: 'ichiro.s@example.com',
        registrationRole: '主登録',
        memberType: '非会員',
        ivpMemberId: null,
        updatedAt: '2024/02/02 16:45',
        parentId: null
    },
    {
        id: '102459',
        name: '田中 美咲',
        email: 'm.tanaka@example.com',
        registrationRole: '主登録',
        memberType: 'IVP会員',
        ivpMemberId: '442109',
        updatedAt: '2024/02/02 09:15',
        parentId: null
    },
    {
        id: '102460',
        name: '伊藤 英明',
        email: 'ito.h@example.com',
        registrationRole: '副登録',
        memberType: 'VAS会員',
        ivpMemberId: null,
        updatedAt: '2024/02/01 11:00',
        parentId: '102459', // Linked to Tanaka Misaki (IVP)
        parentName: '田中 美咲'
    },
    {
        id: '102461',
        name: '渡辺 健',
        email: 'ken.w@example.com',
        registrationRole: '主登録',
        memberType: 'VAS会員',
        ivpMemberId: null,
        updatedAt: '2024/01/31 15:20',
        parentId: null
    },
    {
        id: '102462',
        name: '中村 優子',
        email: 'yuko.n@example.com',
        registrationRole: '主登録',
        memberType: 'IVP会員',
        ivpMemberId: '221094',
        updatedAt: '2024/01/30 14:20',
        parentId: null
    },
    {
        id: '102463',
        name: '小林 誠',
        email: 'm.kobayashi@example.com',
        registrationRole: '副登録',
        memberType: '非会員',
        ivpMemberId: null,
        updatedAt: '2024/01/29 11:45',
        parentId: '102461', // Linked to Watanabe Ken
        parentName: '渡辺 健'
    },
    {
        id: '102464',
        name: '加藤 恵',
        email: 'megumi.k@example.com',
        registrationRole: '主登録',
        memberType: 'VAS会員',
        ivpMemberId: null,
        updatedAt: '2024/01/28 09:10',
        parentId: null
    },
    {
        id: '102465',
        name: '木村 拓也',
        email: 't.kimura@example.com',
        registrationRole: '主登録',
        memberType: 'IVP会員',
        ivpMemberId: '992831',
        updatedAt: '2024/01/27 21:30',
        parentId: null
    }
]

export default function CustomerListPage() {
    const [customers, setCustomers] = useState<Customer[]>(initialCustomers)
    const [isConvertModalOpen, setIsConvertModalOpen] = useState(false)
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
    const [isConverting, setIsConverting] = useState(false)
    const [isLinking, setIsLinking] = useState(false)
    const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false)

    const handleOpenConvertModal = (customer: Customer) => {
        setSelectedCustomer(customer)
        setHasAcceptedTerms(false)
        setIsConvertModalOpen(true)
    }

    const handleOpenLinkModal = (customer: Customer) => {
        setSelectedCustomer(customer)
        setIsLinkModalOpen(true)
    }

    const handleConvert = async () => {
        if (!selectedCustomer) return

        setIsConverting(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))

        const newIvpId = Math.floor(100000 + Math.random() * 900000).toString()
        const updatedAt = new Date().toLocaleString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '/')

        setCustomers(prev => prev.map(c => {
            // Update the selected customer (Main)
            if (c.id === selectedCustomer.id) {
                return {
                    ...c,
                    memberType: 'IVP会員',
                    ivpMemberId: newIvpId,
                    advisoryStatus: '未決済',
                    updatedAt
                }
            }
            // Update related sub-registrations
            if (c.parentId === selectedCustomer.id) {
                return {
                    ...c,
                    memberType: 'IVP会員',
                    ivpMemberId: newIvpId,
                    updatedAt
                }
            }
            return c
        }))

        setIsConverting(false)
        setIsConvertModalOpen(false)
        toast.success('IVP会員へ切り替えました', {
            description: `${selectedCustomer.name}様の会員区分および関連する副登録の情報を更新しました。`,
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
        })
    }

    const handleLinkIVP = async () => {
        if (!selectedCustomer || !selectedCustomer.parentId) return

        setIsLinking(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))

        const parentCustomer = customers.find(c => c.id === selectedCustomer.parentId)
        if (!parentCustomer || !parentCustomer.ivpMemberId) {
            setIsLinking(false)
            toast.error('連携エラー', {
                description: '主登録のIVP会員IDが見つかりませんでした。',
            })
            return
        }

        const updatedAt = new Date().toLocaleString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '/')

        setCustomers(prev => prev.map(c => {
            if (c.id === selectedCustomer.id) {
                return {
                    ...c,
                    memberType: 'IVP会員',
                    ivpMemberId: parentCustomer.ivpMemberId,
                    updatedAt
                }
            }
            return c
        }))

        setIsLinking(false)
        setIsLinkModalOpen(false)
        toast.success('主登録のIVP会員IDと連携しました', {
            description: `${selectedCustomer.name}様の会員区分を更新しました。`,
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
        })
    }

    const handleDownloadCustomerList = async () => {
        setIsDownloading(true)
        // Simulate download process
        await new Promise(resolve => setTimeout(resolve, 1500))

        // Generate CSV content
        const headers = ['顧客ID', '氏名', 'メールアドレス', '登録関係', '会員区分', 'IVP会員ID', '更新日時']
        const csvData = [
            headers.join(','),
            ...customers.map(c => [
                c.id,
                c.name,
                c.email,
                c.registrationRole,
                c.memberType,
                c.ivpMemberId || '-',
                c.updatedAt
            ].join(','))
        ].join('\n')

        // Create and download file
        const blob = new Blob(['\uFEFF' + csvData], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        const timestamp = new Date().toISOString().split('T')[0]
        link.setAttribute('href', url)
        link.setAttribute('download', `顧客一覧_${timestamp}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        setIsDownloading(false)
        toast.success('顧客一覧をダウンロードしました', {
            description: 'CSVファイルのダウンロードが完了しました。',
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
        })
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] to-[#EEF2FF] p-6 lg:p-8 font-jakarta">
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight text-[#0F1A2B]">顧客一覧</h1>
                        <p className="text-slate-500 font-medium">全ての顧客を一元管理・ステータス判定を行います。</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button 
                            variant="outline" 
                            onClick={handleDownloadCustomerList}
                            disabled={isDownloading}
                            className="h-11 gap-2 border-slate-200 bg-white hover:bg-slate-50 transition-all duration-300 shadow-sm rounded-xl text-slate-600 font-bold"
                        >
                            {isDownloading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Download className="h-4 w-4" />
                            )}
                            顧客一覧ダウンロード
                        </Button>
                        <Button variant="outline" asChild className="h-11 gap-2 border-slate-200 bg-white hover:bg-slate-50 transition-all duration-300 shadow-sm rounded-xl text-slate-600 font-bold">
                            <Link href="/admin/customers/import">
                                <ArrowUpRight className="h-4 w-4" /> CSVインポート
                            </Link>
                        </Button>
                        <Button asChild className="h-11 gap-2 bg-[#1A4B8E] text-white hover:bg-[#153a6e] transition-all duration-300 shadow-md shadow-blue-100/50 rounded-xl px-6 font-bold">
                            <Link href="/admin/customers/new">
                                <Plus className="h-4 w-4" /> 顧客を手動追加
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filter Section (Inside Original Card UI) */}
                <Card className="rounded-lg border border-slate-200 bg-white shadow-sm animate-in fade-in slide-in-from-top-6 duration-700 delay-100">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-3 items-end">
                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-[#0F1A2B] ml-1">会員区分</Label>
                                <Select defaultValue="all">
                                    <SelectTrigger className="h-11 border-slate-200 focus:ring-slate-400 focus:ring-1 bg-slate-50/30 font-medium">
                                        <SelectValue placeholder="会員区分を選択" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">すべて</SelectItem>
                                        <SelectItem value="ivp">IVP会員</SelectItem>
                                        <SelectItem value="vas">VAS会員</SelectItem>
                                        <SelectItem value="none">非会員</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 lg:col-span-1">
                                <Label className="text-[13px] font-bold text-[#0F1A2B] ml-1">キーワード検索</Label>
                                <div className="relative">
                                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                                    <Input placeholder="名前、メール、顧客IDで検索..." className="h-11 pl-10 border-slate-200 focus-visible:ring-slate-400 bg-slate-50/30 font-medium" />
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <Button className="h-11 flex-1 bg-[#0F1A2B] hover:bg-[#1a2d4a] text-white font-bold transition-all duration-300 rounded-lg px-8">
                                    検索
                                </Button>
                                <Button variant="ghost" className="h-11 px-6 text-slate-500 hover:bg-slate-50 font-medium rounded-lg">
                                    リセット
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table Section (Outside Card, Full Width) */}
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 pt-2 pb-20">
                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <Table className="w-full">
                                <TableHeader>
                                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                                        <TableHead className="w-[12%] py-5 pl-6 font-bold text-slate-500 text-[11px] uppercase tracking-wider">顧客ID</TableHead>
                                        <TableHead className="w-[25%] font-bold text-slate-500 text-[11px] uppercase tracking-wider">氏名</TableHead>
                                        <TableHead className="w-[15%] font-bold text-slate-500 text-[11px] uppercase tracking-wider">IVP会員ID</TableHead>
                                        <TableHead className="w-[13%] font-bold text-slate-500 text-[11px] uppercase tracking-wider">登録関係</TableHead>
                                        <TableHead className="w-[13%] font-bold text-slate-500 text-[11px] uppercase tracking-wider">会員区分</TableHead>

                                        <TableHead className="w-[17%] font-bold text-slate-500 text-[11px] uppercase tracking-wider">更新日時</TableHead>
                                        <TableHead className="w-[5%] text-right font-bold text-slate-500 pr-6 text-[11px] uppercase tracking-wider">操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.map((cust) => {
                                        const canConvertToIVP = cust.memberType === 'VAS会員' &&
                                            cust.entryStatus === '決済済' &&
                                            cust.consultationStatus === '決済済'

                                        return (
                                            <TableRow key={cust.id} className="group hover:bg-[#F8FAFC] transition-all duration-200 border-b border-slate-100 last:border-0 even:bg-slate-50/30">
                                                <TableCell className="py-5 pl-6 font-mono text-xs text-slate-400">{cust.id}</TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="font-bold text-[#0F1A2B] text-[14px] group-hover:text-[#3B82F6] transition-colors">{cust.name}</span>
                                                        <span className="text-[11px] text-slate-400 font-medium">{cust.email}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-mono text-[13px] font-bold text-[#0F1A2B]">
                                                            {cust.memberType === 'IVP会員' ? (cust.ivpMemberId || 'ー') : 'ー'}
                                                        </span>
                                                        {cust.registrationRole === '副登録' && cust.memberType === 'IVP会員' && (
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-[9px] text-slate-400 font-medium leading-none">
                                                                    主登録のIVP会員IDを共有
                                                                </span>
                                                                <Badge variant="outline" className="w-fit h-4 px-1 text-[8px] border-indigo-100 bg-indigo-50/50 text-indigo-500 font-bold">
                                                                    主登録連携中
                                                                </Badge>
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn(
                                                        "h-5.5 px-2.5 text-[10px] font-bold border-0 rounded-md",
                                                        cust.registrationRole === '主登録' ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
                                                    )}>
                                                        {cust.registrationRole}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn(
                                                        "h-5.5 px-2.5 text-[10px] font-bold border-0 rounded-md shadow-sm",
                                                        cust.memberType === 'IVP会員'
                                                            ? "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100/50"
                                                            : cust.memberType === 'VAS会員'
                                                                ? "bg-amber-50 text-amber-600 ring-1 ring-amber-100/50"
                                                                : "bg-slate-100 text-slate-500"
                                                    )}>
                                                        {cust.memberType}
                                                    </Badge>
                                                </TableCell>

                                                <TableCell className="text-[12px] text-slate-500 font-medium whitespace-nowrap">
                                                    {cust.updatedAt}
                                                </TableCell>
                                                <TableCell className="text-right pr-6">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-[#0F1A2B] hover:bg-slate-100 rounded-lg transition-all duration-200">
                                                                <MoreHorizontal className="h-5 w-5" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-2xl border-slate-200 bg-white animate-in fade-in slide-in-from-top-2">
                                                            {cust.memberType === 'VAS会員' && cust.registrationRole === '主登録' && (
                                                                <DropdownMenuItem
                                                                    onClick={() => handleOpenConvertModal(cust)}
                                                                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer text-indigo-600 font-bold focus:bg-indigo-50 focus:text-indigo-700"
                                                                >
                                                                    <RefreshCw className="h-4 w-4" />
                                                                    IVP会員へ切り替え
                                                                </DropdownMenuItem>
                                                            )}
                                                            {cust.registrationRole === '副登録' && cust.memberType !== 'IVP会員' && (
                                                                <div className="px-1 py-1">
                                                                    {(() => {
                                                                        const parent = customers.find(p => p.id === cust.parentId)
                                                                        const hasParentIvpId = !!parent?.ivpMemberId
                                                                        const isEligible = cust.entryStatus === '決済済'

                                                                        if (!isEligible) return null

                                                                        return (
                                                                            <TooltipProvider>
                                                                                <Tooltip delayDuration={0}>
                                                                                    <TooltipTrigger asChild>
                                                                                        <span>
                                                                                            <DropdownMenuItem
                                                                                                disabled={!hasParentIvpId}
                                                                                                onClick={() => handleOpenLinkModal(cust)}
                                                                                                className={cn(
                                                                                                    "flex flex-col items-start gap-1 px-3 py-2.5 rounded-lg cursor-pointer font-bold transition-all duration-200",
                                                                                                    hasParentIvpId
                                                                                                        ? "text-blue-600 focus:bg-blue-50 focus:text-blue-700"
                                                                                                        : "text-slate-300 cursor-not-allowed"
                                                                                                )}
                                                                                            >
                                                                                                <div className="flex items-center gap-2.5">
                                                                                                    <RefreshCw className="h-4 w-4" />
                                                                                                    IVP会員IDと連携
                                                                                                </div>
                                                                                                <span className="text-[10px] font-medium opacity-70 ml-6.5">
                                                                                                    主登録のIVP会員IDを共有します
                                                                                                </span>
                                                                                            </DropdownMenuItem>
                                                                                        </span>
                                                                                    </TooltipTrigger>
                                                                                    {!hasParentIvpId && (
                                                                                        <TooltipContent side="left" className="bg-[#0F1A2B] text-white border-none p-3 rounded-lg shadow-xl max-w-[200px]">
                                                                                            <p className="text-xs font-bold leading-relaxed">
                                                                                                主登録がIVP会員ではないため、連携できません。
                                                                                            </p>
                                                                                        </TooltipContent>
                                                                                    )}
                                                                                </Tooltip>
                                                                            </TooltipProvider>
                                                                        )
                                                                    })()}
                                                                </div>
                                                            )}
                                                            {cust.registrationRole === '副登録' && cust.memberType === 'IVP会員' && (
                                                                <DropdownMenuItem disabled className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-emerald-600 opacity-60 font-bold bg-emerald-50/50">
                                                                    <Badge variant="outline" className="h-4 px-1.5 bg-emerald-100 text-emerald-600 border-0 text-[9px] font-bold">連携済み</Badge>
                                                                    IVP会員ID連携済み
                                                                </DropdownMenuItem>
                                                            )}
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/customers/${cust.id}`} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer font-bold text-[#0F1A2B] focus:bg-slate-50">
                                                                    <ExternalLink className="h-4 w-4 text-slate-400" />
                                                                    詳細を表示
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator className="my-1.5 bg-slate-100" />
                                                            <DropdownMenuItem className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer text-[#EF4444] font-bold focus:bg-red-50 focus:text-[#EF4444]">
                                                                <Trash2 className="h-4 w-4" />
                                                                削除する
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>

            {/* IVP Conversion Modal */}
            <Dialog open={isConvertModalOpen} onOpenChange={setIsConvertModalOpen}>
                <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
                    <DialogHeader className="p-6 bg-slate-50/50 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-100 rounded-xl">
                                <Info className="h-6 w-6 text-indigo-600" />
                            </div>
                            <DialogTitle className="text-xl font-bold text-[#0F1A2B]">IVP会員へ切り替え確認</DialogTitle>
                        </div>
                    </DialogHeader>

                    <div className="p-6 space-y-6">
                        <div className="space-y-3">
                            <p className="text-[16px] font-bold text-[#0F1A2B]">本当にこの顧客をIVP会員へ切り替えますか？</p>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                この操作を行うと、以下の内容が変更されます。
                            </p>
                            <ul className="space-y-2 text-sm text-slate-600 ml-1">
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                    会員区分が「IVP会員」に更新されます
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                    IVP会員IDが自動発行されます
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                                    アドバイザリー制度が有効になります
                                </li>
                            </ul>
                            <p className="text-[13px] font-bold text-[#EF4444] flex items-center gap-1.5 pt-1">
                                <AlertCircle className="h-4 w-4" />
                                ※ 一度切り替えると元に戻すことはできません
                            </p>
                        </div>

                        {selectedCustomer && (
                            <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/30 space-y-3">
                                <div className="grid grid-cols-2 gap-y-2 text-sm">
                                    <span className="text-slate-400 font-medium">顧客ID</span>
                                    <span className="text-[#0F1A2B] font-bold font-mono text-right">{selectedCustomer.id}</span>

                                    <span className="text-slate-400 font-medium">氏名</span>
                                    <span className="text-[#0F1A2B] font-bold text-right">{selectedCustomer.name}</span>

                                    {selectedCustomer.registrationRole === '副登録' && (
                                        <>
                                            <span className="text-slate-400 font-medium">主登録アカウント</span>
                                            <span className="text-[#0F1A2B] font-bold text-right">{selectedCustomer.parentName || '未連携'}</span>
                                        </>
                                    )}

                                    <span className="text-slate-400 font-medium">現在の会員区分</span>
                                    <span className="text-right">
                                        <Badge variant="outline" className="h-5 px-2 bg-amber-50 text-amber-600 border-0 font-bold text-[10px]">VAS会員</Badge>
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center space-x-3 p-1">
                            <Checkbox
                                id="terms"
                                checked={hasAcceptedTerms}
                                onCheckedChange={(checked) => setHasAcceptedTerms(checked as boolean)}
                                className="h-5 w-5 border-slate-300 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600"
                            />
                            <Label htmlFor="terms" className="text-sm font-bold text-[#0F1A2B] cursor-pointer">
                                上記内容を理解しました
                            </Label>
                        </div>
                    </div>

                    <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 sm:justify-end">
                        <Button
                            variant="ghost"
                            onClick={() => setIsConvertModalOpen(false)}
                            disabled={isConverting}
                            className="h-11 px-6 font-bold text-slate-500 hover:bg-white hover:text-slate-700"
                        >
                            キャンセル
                        </Button>

                        <TooltipProvider>
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <div className="flex-1 sm:flex-initial">
                                        <Button
                                            onClick={handleConvert}
                                            disabled={!hasAcceptedTerms || isConverting || (selectedCustomer ? (selectedCustomer.entryStatus !== '決済済' || selectedCustomer.consultationStatus !== '決済済') : false)}
                                            className={cn(
                                                "h-11 px-8 font-bold rounded-xl transition-all duration-300 w-full sm:w-auto",
                                                hasAcceptedTerms
                                                    ? "bg-[#1A4B8E] hover:bg-[#153a6e] text-white shadow-lg shadow-blue-200"
                                                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                            )}
                                        >
                                            {isConverting ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                'IVP会員へ切り替える'
                                            )}
                                        </Button>
                                    </div>
                                </TooltipTrigger>
                                {selectedCustomer && (selectedCustomer.entryStatus !== '決済済' || selectedCustomer.consultationStatus !== '決済済') && (
                                    <TooltipContent className="bg-[#0F1A2B] text-white border-none p-3 rounded-lg shadow-xl">
                                        <p className="text-xs font-bold leading-relaxed">
                                            切り替えには以下の条件を満たす必要があります：<br />
                                            ・エントリー申込：決済済<br />
                                            ・無料個別相談：決済済
                                        </p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* IVP ID Linkage Modal (Sub-registration) */}
            <Dialog open={isLinkModalOpen} onOpenChange={setIsLinkModalOpen}>
                <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
                    <DialogHeader className="p-6 bg-slate-50/50 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-xl">
                                <RefreshCw className="h-6 w-6 text-blue-600" />
                            </div>
                            <DialogTitle className="text-xl font-bold text-[#0F1A2B]">IVP会員ID連携の確認</DialogTitle>
                        </div>
                    </DialogHeader>

                    <div className="p-6 space-y-6">
                        <div className="space-y-3">
                            <p className="text-[16px] font-bold text-[#0F1A2B]">この副登録アカウントを、主登録のIVP会員IDに連携しますか？</p>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                本操作を行うと、以下の内容が適用されます。
                            </p>
                            <ul className="space-y-2 text-sm text-slate-600 ml-1">
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                    主登録が保有するIVP会員IDを共有します
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                    本アカウントはIVP会員として扱われます
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                                    個別にIVP会員IDが発行されることはありません
                                </li>
                            </ul>
                        </div>

                        {selectedCustomer && (
                            <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/30 space-y-3">
                                {(() => {
                                    const parent = customers.find(p => p.id === selectedCustomer.parentId)
                                    return (
                                        <div className="grid grid-cols-2 gap-y-2 text-sm">
                                            <span className="text-slate-400 font-medium">副登録 顧客名</span>
                                            <span className="text-[#0F1A2B] font-bold text-right">{selectedCustomer.name}</span>

                                            <span className="text-slate-400 font-medium">主登録 顧客名</span>
                                            <span className="text-[#0F1A2B] font-bold text-right">{selectedCustomer.parentName || parent?.name || 'ー'}</span>

                                            <span className="text-slate-400 font-medium">連携されるIVP会員ID</span>
                                            <span className="text-blue-600 font-bold font-mono text-right">{parent?.ivpMemberId || 'ー'}</span>
                                        </div>
                                    )
                                })()}
                            </div>
                        )}

                        <p className="text-[12px] text-slate-400 pt-1">
                            ※ 連携後はIVP会員IDの変更は管理者のみ可能です
                        </p>
                    </div>

                    <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 sm:justify-end">
                        <Button
                            variant="ghost"
                            onClick={() => setIsLinkModalOpen(false)}
                            disabled={isLinking}
                            className="h-11 px-6 font-bold text-slate-500 hover:bg-white hover:text-slate-700"
                        >
                            キャンセル
                        </Button>
                        <Button
                            onClick={handleLinkIVP}
                            disabled={isLinking}
                            className="h-11 px-8 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all duration-300 min-w-[120px]"
                        >
                            {isLinking ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : '連携する'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
                
                .font-jakarta {
                    font-family: 'Plus Jakarta Sans', sans-serif;
                }

                /* Custom scrollbar for better look */
                ::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }
                ::-webkit-scrollbar-track {
                    background: transparent;
                }
                ::-webkit-scrollbar-thumb {
                    background: #E2E8F0;
                    border-radius: 10px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: #CBD5E1;
                }
            `}</style>
        </div>
    )
}

function StatusBadge({ status }: { status?: Status | string }) {
    const config: Record<string, { bg: string, text: string, dot: string }> = {
        '決済済': { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
        '申込済': { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
        '未決済': { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
        'キャンセル': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
        'ー': { bg: 'bg-slate-50', text: 'text-slate-400', dot: 'bg-slate-300' },
    }

    const safeStatus = status || 'ー'
    const { bg, text, dot } = config[safeStatus] || config['ー']

    return (
        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold rounded-full whitespace-nowrap", bg, text)}>
            <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
            {safeStatus}
        </span>
    )
}

function TogglePill({ label, isActive }: { label: Classification, isActive: boolean }) {
    return (
        <span className={cn(
            "px-2.5 py-0.5 rounded-full text-[9px] font-bold transition-all duration-300 border",
            isActive
                ? "bg-[#3B82F6] text-white border-[#3B82F6] shadow-sm shadow-blue-200"
                : "bg-slate-100 text-slate-400 border-slate-200"
        )}>
            {label}
        </span>
    )
}
