'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Search,
    MoreHorizontal,
    ExternalLink,
    History,
    CheckCircle2,
    IdCard,
    Filter,
    ArrowUpDown,
    ShieldCheck,
    Info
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
    DropdownMenuLabel,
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// Mock Data for IVP Members
const initialIvpMembers = [
    {
        id: 'CUST-0001',
        name: '山田 太郎',
        email: 'taro.yamada@example.com',
        memberType: 'IVP会員',
        ivpStatus: '条件達成',
        ivpMemberId: 'IVP-8821',
        updatedAt: '2024/02/02 14:00',
        classifications: {
            voc: true,
            advisor: false,
            prospect: false,
            preStudent: false
        }
    },
    {
        id: 'CUST-0004',
        name: '田中 美咲',
        email: 'm.tanaka@example.com',
        memberType: 'VAS会員',
        ivpStatus: '条件達成',
        ivpMemberId: null, // Eligible
        updatedAt: '2024/02/02 09:15',
        classifications: {
            voc: true,
            advisor: true,
            prospect: false,
            preStudent: false
        }
    },
    {
        id: 'CUST-0012',
        name: '佐藤 拓也',
        email: 't.sato@example.com',
        memberType: 'IVP会員',
        ivpStatus: '条件達成',
        ivpMemberId: 'IVP-9011',
        updatedAt: '2024/01/25 11:30',
        classifications: {
            voc: false,
            advisor: true,
            prospect: false,
            preStudent: false
        }
    },
    {
        id: 'CUST-0015',
        name: '伊藤 直子',
        email: 'n.ito@example.com',
        memberType: 'VAS会員',
        ivpStatus: '審査中',
        ivpMemberId: null,
        updatedAt: '2024/02/01 16:20',
        classifications: {
            voc: false,
            advisor: false,
            prospect: false,
            preStudent: true
        }
    },
    {
        id: 'CUST-0022',
        name: '渡辺 健',
        email: 'ken.w@example.com',
        memberType: 'VAS会員',
        ivpStatus: 'エントリー済み',
        ivpMemberId: null,
        updatedAt: '2024/01/20 10:00',
        classifications: {
            voc: false,
            advisor: false,
            prospect: true,
            preStudent: false
        }
    }
]

export default function IvpMemberManagementPage() {
    const [members, setMembers] = useState(initialIvpMembers)
    const [confirmToggle, setConfirmToggle] = useState<{ custId: string, key: string, label: string } | null>(null)

    const handleToggleClassification = (custId: string, key: string, label: string) => {
        setConfirmToggle({ custId, key, label })
    }

    const executeToggle = () => {
        if (!confirmToggle) return
        const { custId, key } = confirmToggle
        setMembers(prev => prev.map(m => {
            if (m.id === custId) {
                return {
                    ...m,
                    classifications: {
                        ...m.classifications,
                        [key]: !m.classifications[key as keyof typeof m.classifications]
                    }
                }
            }
            return m
        }))
        setConfirmToggle(null)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-indigo-600" />
                        IVP会員管理
                    </h1>
                    <p className="text-sm text-slate-500">IVPステータスに基づく会員の状態管理およびID発行を行います。</p>
                </div>
                <Button className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                    <ArrowUpDown className="h-4 w-4" /> ステータス一括更新
                </Button>
            </div>

            {/* Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4 lg:grid-cols-5">
                    <div className="space-y-1.5">
                        <Label className="text-xs text-slate-500">会員区分</Label>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-9 border-slate-200 focus:ring-slate-400">
                                <SelectValue placeholder="会員区分を選択" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">すべて</SelectItem>
                                <SelectItem value="unregistered">未登録</SelectItem>
                                <SelectItem value="vas">VAS会員</SelectItem>
                                <SelectItem value="ivp">IVP会員</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs text-slate-500">IVPステータス</Label>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-9 border-slate-200 focus:ring-slate-400">
                                <SelectValue placeholder="IVPステータスを選択" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">すべて</SelectItem>
                                <SelectItem value="entered">エントリー済み</SelectItem>
                                <SelectItem value="screening">審査中</SelectItem>
                                <SelectItem value="achieved">条件達成</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs text-slate-500">業務分類</Label>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-9 border-slate-200 focus:ring-slate-400">
                                <SelectValue placeholder="業務分類を選択" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">すべて</SelectItem>
                                <SelectItem value="voc">VOCメンバー</SelectItem>
                                <SelectItem value="advisor">IVPアドバイザー</SelectItem>
                                <SelectItem value="prospect">申込予定者</SelectItem>
                                <SelectItem value="pre">プレ受講生</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5 lg:col-span-2">
                        <Label className="text-xs text-slate-500">キーワード検索</Label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input placeholder="氏名、メール、顧客ID..." className="h-9 pl-9 border-slate-200 focus-visible:ring-slate-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                            <TableHead className="w-[120px] font-bold text-slate-900">顧客ID</TableHead>
                            <TableHead className="min-w-[180px] font-bold text-slate-900">氏名</TableHead>
                            <TableHead className="font-bold text-slate-900">会員区分</TableHead>
                            <TableHead className="font-bold text-slate-900">IVPステータス</TableHead>
                            <TableHead className="font-bold text-slate-900">IVP会員ID</TableHead>
                            <TableHead className="min-w-[200px] font-bold text-slate-900">業務分類</TableHead>
                            <TableHead className="font-bold text-slate-900">更新日時</TableHead>
                            <TableHead className="text-right font-bold text-slate-900">操作</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {members.map((member) => (
                            <TableRow key={member.id} className="hover:bg-slate-50/30">
                                <TableCell className="font-mono text-xs text-slate-500">{member.id}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-900">{member.name}</span>
                                        <span className="text-xs text-slate-400">{member.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={cn(
                                        "border-none px-2 rounded-sm font-bold text-[11px]",
                                        member.memberType === 'IVP会員' ? "bg-indigo-50 text-indigo-700" :
                                            member.memberType === 'VAS会員' ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"
                                    )}>
                                        {member.memberType}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-1.5">
                                        <div className={cn(
                                            "h-2 w-2 rounded-full",
                                            member.ivpStatus === '条件達成' ? "bg-green-500" :
                                                member.ivpStatus === '審査中' ? "bg-amber-400" : "bg-blue-400"
                                        )} />
                                        <span className="text-sm font-medium">{member.ivpStatus}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {member.ivpMemberId ? (
                                        <span className="font-mono text-sm font-bold text-slate-900">{member.ivpMemberId}</span>
                                    ) : member.ivpStatus === '条件達成' ? (
                                        <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-200 bg-amber-50 font-bold">自動発行予定</Badge>
                                    ) : (
                                        <span className="text-[10px] text-slate-400 font-medium">未発行 (条件未達成)</span>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        <ToggleBadge
                                            label="VOC"
                                            active={member.classifications.voc}
                                            onClick={() => handleToggleClassification(member.id, 'voc', 'VOCメンバー')}
                                        />
                                        <ToggleBadge
                                            label="ADV"
                                            active={member.classifications.advisor}
                                            onClick={() => handleToggleClassification(member.id, 'advisor', 'IVPアドバイザー')}
                                        />
                                        <ToggleBadge
                                            label="申込予定"
                                            active={member.classifications.prospect}
                                            onClick={() => handleToggleClassification(member.id, 'prospect', 'IVP新規申込予定者')}
                                        />
                                        <ToggleBadge
                                            label="プレ"
                                            active={member.classifications.preStudent}
                                            onClick={() => handleToggleClassification(member.id, 'preStudent', 'IVPプレ受講生')}
                                        />
                                    </div>
                                </TableCell>
                                <TableCell className="text-xs text-slate-400">
                                    {member.updatedAt}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48">
                                                <DropdownMenuLabel>アクション</DropdownMenuLabel>
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/admin/customers/${member.id}`} className="gap-2 cursor-pointer">
                                                        <ExternalLink className="h-3.5 w-3.5" /> 顧客詳細を表示
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="gap-2">
                                                    <History className="h-3.5 w-3.5" /> ステータス変更履歴
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="gap-2 text-indigo-600 focus:text-indigo-600 focus:bg-indigo-50">
                                                    <ShieldCheck className="h-3.5 w-3.5" /> 審査を完了する
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* ID Issuance removed from list for automation-first approach */}

            {/* Toggle Confirm Dialog */}
            <Dialog open={!!confirmToggle} onOpenChange={() => setConfirmToggle(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-lg">業務分類の変更確認</DialogTitle>
                    </DialogHeader>
                    <div className="py-2">
                        <p className="text-sm text-slate-600">
                            <span className="font-bold text-slate-900">「{confirmToggle?.label}」</span>の設定を変更しますか？
                        </p>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setConfirmToggle(null)} className="flex-1">キャンセル</Button>
                        <Button
                            className="flex-1 bg-slate-900 text-white hover:bg-slate-800"
                            onClick={executeToggle}
                        >
                            変更を適用
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function ToggleBadge({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "h-5 px-1.5 text-[9px] font-bold rounded-sm border transition-all flex items-center gap-1",
                active
                    ? "bg-slate-800 text-white border-slate-800"
                    : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
            )}
        >
            {label}
            <span className={cn(
                "ml-0.5 opacity-50",
                active ? "text-slate-300" : "text-slate-400"
            )}>{active ? 'ON' : 'OFF'}</span>
        </button>
    )
}
