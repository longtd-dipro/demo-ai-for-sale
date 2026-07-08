'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Search,
    Mail,
    User,
    RefreshCw,
    XCircle,
    Copy,
    ExternalLink,
    Filter,
    Calendar,
    ArrowRight,
    UserPlus,
    Send,
    Edit3,
    AlertTriangle,
    Info,
    CheckCircle,
    Loader2
} from 'lucide-react'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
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
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// Mock Data for Invitations
const initialInvitations = [
    {
        id: 'INV-1001',
        sender: '山田 太郎',
        senderId: 'CUST-0001',
        receiverName: '鈴木 二郎',
        receiverEmail: 'suzuki@example.com',
        type: 'VAS招待',
        status: '有効',
        sentAt: '2024/01/15',
        expiresAt: '2024/02/15',
        paymentType: '一緒に支払う',
        hasChangeRequest: true,
    },
    {
        id: 'INV-1002',
        sender: '佐藤 佳代',
        senderId: 'CUST-0002',
        receiverName: '田中 幸子',
        receiverEmail: 'm.tanaka@example.com',
        type: 'IVP招待',
        status: '有効',
        sentAt: '2024/02/01',
        expiresAt: '2024/03/01',
        paymentType: '別々支払う',
        hasChangeRequest: false,
    },
    {
        id: 'INV-1003',
        sender: 'Admin (System)',
        senderId: 'ADMIN',
        receiverName: '-',
        receiverEmail: 'recruit@newmember.com',
        type: 'VAS招待',
        status: '期限切れ',
        sentAt: '2023/12/20',
        expiresAt: '2024/01/20',
        paymentType: '一緒に支払う',
        hasChangeRequest: false,
    },
    {
        id: 'INV-1004',
        sender: '渡辺 健',
        senderId: 'CUST-0022',
        receiverName: '高橋 健一',
        receiverEmail: 'work-friend@company.jp',
        type: 'IVP招待',
        status: '有効',
        sentAt: '2024/02/02',
        expiresAt: '2024/03/02',
        paymentType: '別々支払う',
        hasChangeRequest: true,
    },
    {
        id: 'INV-1005',
        sender: '主登録ユーザー (テスト)',
        senderId: 'CUST-9999',
        receiverName: '副登録ユーザー (未登録)',
        receiverEmail: 'sub-user@example.com',
        type: 'IVP招待',
        status: '管理者確認中',
        sentAt: '2024/02/03',
        expiresAt: '-',
        paymentType: '別々支払う',
        hasChangeRequest: false,
    }
]

export default function InvitationManagementPage() {
    const [invitations, setInvitations] = useState(initialInvitations)

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <Send className="h-6 w-6 text-blue-500" />
                        招待管理
                    </h1>
                    <p className="text-sm text-slate-500">ユーザー間の招待関係およびコンバージョン状態を追跡します。</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2 border-slate-200">
                        CSVエクスポート
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    <div className="space-y-1.5">
                        <Label className="text-xs text-slate-500">招待種別</Label>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-9 border-slate-200">
                                <SelectValue placeholder="種別を選択" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">すべて</SelectItem>
                                <SelectItem value="vas">VAS招待</SelectItem>
                                <SelectItem value="ivp">IVP招待</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs text-slate-500">ステータス</Label>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-9 border-slate-200">
                                <SelectValue placeholder="ステータスを選択" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">すべて</SelectItem>
                                <SelectItem value="sent">送信済</SelectItem>
                                <SelectItem value="active">有効</SelectItem>
                                <SelectItem value="registered">登録完了</SelectItem>
                                <SelectItem value="expired">期限切れ</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5 lg:col-span-2">
                        <Label className="text-xs text-slate-500">検索</Label>
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input placeholder="招待元 / 招待先メールアドレスで検索..." className="h-9 pl-9 border-slate-200" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden text-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-slate-50/50">
                            <TableHead className="w-[100px] font-bold">招待ID</TableHead>
                            <TableHead className="min-w-[150px] font-bold">招待元ユーザー</TableHead>
                            <TableHead className="min-w-[180px] font-bold">招待先メールアドレス</TableHead>
                            <TableHead className="font-bold">種別</TableHead>
                            <TableHead className="font-bold">ステータス</TableHead>
                            <TableHead className="font-bold">招待送信日</TableHead>
                            <TableHead className="font-bold">有効期限</TableHead>
                            <TableHead className="text-right font-bold">操作</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invitations.map((inv) => (
                            <TableRow key={inv.id} className="hover:bg-slate-50/30">
                                <TableCell className="font-mono text-xs text-slate-400">{inv.id}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-900">{inv.sender}</span>
                                        <span className="text-[10px] text-slate-400 font-mono italic">ID: {inv.senderId}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-600 font-medium">{inv.receiverEmail}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className={cn(
                                        "border-none px-2 py-0.5 rounded text-[10px] font-bold",
                                        inv.type === 'IVP招待' ? "bg-indigo-50 text-indigo-700" : "bg-blue-50 text-blue-700"
                                    )}>
                                        {inv.type}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-1.5">
                                            <Badge className={cn(
                                                "px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap w-fit",
                                                inv.status === '有効' ? "bg-green-100 text-green-700 hover:bg-green-100" :
                                                    inv.status === '登録完了' ? "bg-blue-100 text-blue-700 hover:bg-blue-100" :
                                                        inv.status === '送信済' ? "bg-amber-100 text-amber-700 hover:bg-amber-100" :
                                                            inv.status === '管理者確認中' ? "bg-orange-100 text-orange-700 hover:bg-orange-100" :
                                                                "bg-slate-100 text-slate-500 hover:bg-slate-100"
                                            )}>
                                                {inv.status}
                                            </Badge>
                                            {inv.status === '管理者確認中' && (
                                                <TooltipProvider>
                                                    <Tooltip delayDuration={0}>
                                                        <TooltipTrigger asChild>
                                                            <div className="p-0.5 rounded-full bg-orange-50 cursor-help">
                                                                <Info className="h-3 w-3 text-orange-500" />
                                                            </div>
                                                        </TooltipTrigger>
                                                        <TooltipContent side="right" className="bg-[#0F1A2B] text-white border-none p-3 rounded-lg shadow-xl max-w-[240px]">
                                                            <p className="text-xs font-bold leading-relaxed">
                                                                副登録ユーザーがIVPエントリー申込未完了のため、管理者対応が必要です
                                                            </p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}
                                        </div>
                                        {(inv as any).hasChangeRequest && (
                                            <Badge variant="outline" className="text-[9px] border-red-200 text-red-500 bg-red-50/50 leading-tight">
                                                決済区分変更依頼あり
                                            </Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-500">{inv.sentAt}</TableCell>
                                <TableCell className={cn(
                                    "text-slate-500",
                                    inv.status === '期限切れ' && "text-red-400 strike line-through"
                                )}>
                                    {inv.expiresAt}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-1.5 items-center">
                                        {inv.status === '管理者確認中' ? (
                                            <Button
                                                asChild
                                                className="h-8 px-3 text-[11px] font-bold bg-[#1A4B8E] hover:bg-[#153a6e] text-white rounded-lg shadow-sm"
                                            >
                                                <Link 
                                                    href={`/admin/invitations/manual-invite?id=${inv.id}&sender=${encodeURIComponent(inv.sender)}&receiverName=${encodeURIComponent(inv.receiverName)}&receiverEmail=${encodeURIComponent(inv.receiverEmail)}`}
                                                >
                                                    招待リンクを手動発行
                                                </Link>
                                            </Button>
                                        ) : (
                                            <>
                                                {inv.status === '有効' && (inv as any).hasChangeRequest && (
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Dialog>
                                                                    <DialogTrigger asChild>
                                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                                                                            <Edit3 className="h-4 w-4" />
                                                                        </Button>
                                                                    </DialogTrigger>
                                                                    <EditInvitationModal invitation={inv} />
                                                                </Dialog>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p className="text-[10px]">決済区分変更依頼に対応する</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                )}
                                                {inv.status === '期限切れ' || inv.status === '送信済' ? (
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" title="再送">
                                                        <RefreshCw className="h-4 w-4" />
                                                    </Button>
                                                ) : null}
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" title="無効化">
                                                    <XCircle className="h-4 w-4" />
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

function EditInvitationModal({ invitation }: { invitation: any }) {
    return (
        <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
                <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <AlertTriangle className="h-5 w-5" />
                    <DialogTitle>招待情報の例外編集</DialogTitle>
                </div>
                <DialogDescription className="text-xs">
                    ユーザーからの依頼に基づき、決済区分の変更対応を行います。
                </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
                {/* Section 1: Read-only Registrant Info */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Badge className="bg-slate-100 text-slate-500 hover:bg-slate-100 font-bold text-[10px] px-1.5 py-0 border-none">セクション①</Badge>
                        <Label className="text-xs font-bold text-slate-900">主登録者情報</Label>
                    </div>
                    <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] text-slate-400">主登録の名前</Label>
                            <Input value={invitation.sender} disabled className="h-9 bg-white border-slate-200 text-slate-500 text-sm" />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] text-slate-400">主登録メールアドレス</Label>
                            <Input value="registrant@example.com" disabled className="h-9 bg-white border-slate-200 text-slate-500 text-sm" />
                        </div>
                        <p className="col-span-2 text-[9px] text-slate-400 italic">※ 主登録者情報は変更できません</p>
                    </div>
                </div>

                {/* Section 2: Invitation Info */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Badge className="bg-slate-100 text-slate-500 hover:bg-slate-100 font-bold text-[10px] px-1.5 py-0 border-none">セクション②</Badge>
                        <Label className="text-xs font-bold text-slate-900">招待対象者情報</Label>
                    </div>
                    <div className="grid gap-4 border border-slate-200 p-4 rounded-xl">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-[10px] text-slate-500">招待対象者氏名</Label>
                                <Input value={invitation.receiverName} disabled className="h-9 border-slate-200 text-sm bg-slate-50/30" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[10px] text-slate-500">招待種別</Label>
                                <Input value={invitation.type} disabled className="h-9 border-slate-200 text-sm bg-slate-50/30 font-bold" />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] text-slate-500">招待先メールアドレス</Label>
                            <Input value={invitation.receiverEmail} disabled className="h-9 border-slate-200 text-sm bg-slate-50/30" />
                        </div>
                    </div>
                </div>

                {/* Section 3: Admin Operations */}
                <div className="space-y-3 border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-2">
                        <div className="h-5 w-5 bg-blue-100 rounded flex items-center justify-center">
                            <Info className="h-3 w-3 text-blue-600" />
                        </div>
                        <Label className="text-xs font-bold text-slate-900">管理者操作（決済区分変更）</Label>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-sm font-bold text-slate-900">新しい決済区分</Label>
                            <Select defaultValue={invitation.paymentType}>
                                <SelectTrigger className="h-10 border-blue-200 focus:ring-blue-400">
                                    <SelectValue placeholder="区分を選択" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="一緒に支払う">一緒に支払う</SelectItem>
                                    <SelectItem value="別々支払う">別々支払う</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm font-bold text-slate-900">管理者メモ <span className="text-[10px] font-normal text-slate-400">（任意）</span></Label>
                            <Textarea placeholder="対応理由などを入力..." className="min-h-[80px] border-slate-200 text-sm focus-visible:ring-slate-400" />
                        </div>
                    </div>

                    <div className="rounded-lg bg-amber-50 border border-amber-100 p-3 flex gap-3 mt-4">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-amber-900 leading-relaxed font-medium">
                            この操作はユーザーからの依頼に基づく管理者対応です。<br />
                            変更内容は履歴として保存され、必要に応じて通知が送信されます。
                        </p>
                    </div>
                </div>
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
                <Button variant="outline" className="flex-1">キャンセル</Button>
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white gap-2">
                    <CheckCircle className="h-4 w-4" /> 変更を保存
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}
