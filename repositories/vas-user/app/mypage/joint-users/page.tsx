'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { AlertCircle, CheckCircle2, Info, MoreHorizontal, UserPlus, ChevronLeft, Trash2, Edit, ExternalLink } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

// Mock Data: 10 sample records
const initialUsers = [
    { id: 1, name: '山田 花子', email: 'hanako.yamada@example.com', paymentType: '一緒に支払う', startDate: '2023/12/01', period: '2023/12/01 〜 2026/11/30', updatedAt: '2024/02/02 10:00', status: '有効', expiringSoon: true },
    { id: 2, name: '佐藤 健一', email: 'kenichi.sato@example.com', paymentType: '別々に支払う', startDate: '-', period: '-', updatedAt: '2024/02/01 09:30', status: '招待中' },
    { id: 3, name: '田中 美咲', email: 'misaki.t@example.com', paymentType: '一緒に支払う', startDate: '2023/11/15', period: '2023/11/15 〜 2024/11/14', updatedAt: '2024/01/20 15:45', status: '有効', expiringSoon: false },
    { id: 4, name: '鈴木 一郎', email: 'suzuki.i@example.com', paymentType: '別々に支払う', startDate: '2023/10/01', period: '2023/10/01 〜 2025/09/30', updatedAt: '2024/01/10 11:20', status: '無効' },
    { id: 5, name: '高橋 順子', email: 'junko.t@example.com', paymentType: '一緒に支払う', startDate: '-', period: '-', updatedAt: '2024/01/28 16:00', status: '招待中' },
    { id: 6, name: '伊藤 裕二', email: 'yuji.ito@example.com', paymentType: '別々に支払う', startDate: '2024/01/05', period: '2024/01/05 〜 2027/01/04', updatedAt: '2024/01/05 10:00', status: '有効' },
    { id: 7, name: '渡辺 真奈', email: 'mana.w@example.com', paymentType: '一緒に支払う', startDate: '2023/09/20', period: '2023/09/20 〜 2024/09/19', updatedAt: '2024/01/15 13:10', status: '無効' },
    { id: 8, name: '小林 誠', email: 'kobayashi.m@example.com', paymentType: '別々に支払う', startDate: '-', period: '-', updatedAt: '2024/02/02 11:00', status: '招待中' },
    { id: 9, name: '加藤 あゆみ', email: 'ayumi.k@example.com', paymentType: '一緒に支払う', startDate: '2024/01/12', period: '2024/01/12 〜 2026/01/11', updatedAt: '2024/01/12 09:00', status: '有効' },
    { id: 10, name: '吉田 慎太郎', email: 'yoshida.s@example.com', paymentType: '別々に支払う', startDate: '2023/08/10', period: '2023/08/10 〜 2024/08/09', updatedAt: '2024/01/25 17:30', status: '無効' },
]

type JointUser = (typeof initialUsers)[number]

export default function JointUsersPage() {
    const [users, setUsers] = useState(initialUsers)
    const [showInviteModal, setShowInviteModal] = useState(false)
    const [showResultModal, setShowResultModal] = useState<'not-registered' | 'registered' | null>(null)
    const [selectedUser, setSelectedUser] = useState<JointUser | null>(null)
    const [editingUser, setEditingUser] = useState<JointUser | null>(null)
    const [editPaymentType, setEditPaymentType] = useState<string>('')
    const [showRequestConfirm, setShowRequestConfirm] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)

    const handleInviteSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setShowInviteModal(false)
        // Randomly switch between two cases for demo
        const result = Math.random() > 0.5 ? 'registered' : 'not-registered'
        setShowResultModal(result)
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
            <div className="mx-auto max-w-7xl">
                {/* Navigation */}
                <div className="mb-6">
                    <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2 text-slate-500 hover:text-slate-900">
                        <Link href="/mypage" className="flex items-center gap-1">
                            <ChevronLeft className="h-4 w-4" />
                            マイページへ戻る
                        </Link>
                    </Button>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">共同利用者</h1>
                        <Button
                            onClick={() => setShowInviteModal(true)}
                            className="gap-2 bg-slate-900 text-white hover:bg-slate-800"
                        >
                            <UserPlus className="h-4 w-4" />
                            共同利用者を招待する
                        </Button>
                    </div>
                </div>

                {/* Explanation Text */}
                <Card className="mb-8 border-slate-200 bg-white/80 backdrop-blur-sm">
                    <CardContent className="flex items-start gap-3 p-4">
                        <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-slate-700">
                                IVPを一緒に受講・利用する方を招待できます。
                            </p>
                            <p className="text-sm text-slate-500">
                                招待された方は、同じIVP IDのもとでサービスをご利用いただけます。
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* User Table */}
                <Card className="overflow-hidden border-slate-200 shadow-sm">
                    <CardHeader className="bg-white border-b border-slate-100 py-4">
                        <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">共同利用者一覧</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                                        <TableHead className="w-[60px] text-center">No</TableHead>
                                        <TableHead className="min-w-[150px]">氏名</TableHead>
                                        <TableHead className="min-w-[200px]">メールアドレス</TableHead>
                                        <TableHead>決済区分</TableHead>
                                        <TableHead className="min-w-[120px]">共同利用開始日</TableHead>
                                        <TableHead>契約期間</TableHead>
                                        <TableHead className="min-w-[150px]">更新日時</TableHead>
                                        <TableHead>ステータス</TableHead>
                                        <TableHead className="text-right">操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.map((user, index) => (
                                        <TableRow key={user.id} className="group hover:bg-slate-50/50">
                                            <TableCell className="text-center text-xs text-slate-400 font-mono">
                                                {String(index + 1).padStart(2, '0')}
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn("font-medium", user.status === '招待中' ? "text-slate-400" : "text-slate-900")}>
                                                    {user.name}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-sm text-slate-600">{user.email}</TableCell>
                                            <TableCell className="text-sm text-slate-600">{user.paymentType}</TableCell>
                                            <TableCell className="text-sm text-slate-600">{user.startDate}</TableCell>
                                            <TableCell className="text-sm text-slate-600">{user.period}</TableCell>
                                            <TableCell className="text-xs text-slate-400">{user.updatedAt}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="secondary"
                                                    className={cn(
                                                        "font-bold px-2 py-0.5 border-none",
                                                        user.status === '有効' && "bg-green-50 text-green-600",
                                                        user.status === '招待中' && "bg-orange-50 text-orange-600",
                                                        user.status === '無効' && "bg-slate-100 text-slate-500"
                                                    )}
                                                >
                                                    {user.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1.5">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 group-hover:text-slate-900 transition-colors">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-48">
                                                            <DropdownMenuLabel className="text-[10px] font-bold text-slate-400 uppercase">メニュー</DropdownMenuLabel>
                                                            <DropdownMenuItem className="gap-2" onClick={() => setSelectedUser(user)}>
                                                                <ExternalLink className="h-3.5 w-3.5" /> 詳細
                                                            </DropdownMenuItem>
                                                            {user.status === '有効' && (
                                                                <DropdownMenuItem className="gap-2 text-red-600 focus:text-red-700 focus:bg-red-50">
                                                                    <Trash2 className="h-3.5 w-3.5" /> 連携を解除
                                                                </DropdownMenuItem>
                                                            )}
                                                            {user.status === '招待中' && (
                                                                <DropdownMenuItem
                                                                    className="gap-2"
                                                                    onClick={() => {
                                                                        setEditingUser(user)
                                                                        setEditPaymentType(user.paymentType)
                                                                    }}
                                                                >
                                                                    <Edit className="h-3.5 w-3.5" /> 変更
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Invite Modal */}
            <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
                <DialogContent className="sm:max-w-[540px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">共同利用者を招待する</DialogTitle>
                        <DialogDescription className="text-slate-500">
                            新しく参加する方を招待します。
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleInviteSubmit} className="space-y-8 py-4">
                        {/* Step 1: Email */}
                        <div className="space-y-3">
                            <Label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px]">①</span>
                                メールアドレス入力
                            </Label>
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-slate-500">招待する方のメールアドレス</p>
                                <Input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    className="bg-slate-50 focus-visible:ring-slate-400"
                                />
                                <div className="rounded-md bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 border border-slate-100">
                                    <p>※すでにIVPエントリー済みのメールアドレスをご入力ください。</p>
                                    <p>※未エントリーの場合は、登録案内メールが送信されます。</p>
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Payment Method */}
                        <div className="space-y-4">
                            <Label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px]">②</span>
                                決済方法選択
                            </Label>
                            <RadioGroup defaultValue="together" className="grid gap-3 sm:grid-cols-2">
                                <div className="relative">
                                    <RadioGroupItem value="together" id="together" className="peer sr-only" />
                                    <Label
                                        htmlFor="together"
                                        className="flex flex-col items-center justify-between rounded-md border-2 border-slate-100 bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-slate-900 peer-data-[state=checked]:bg-slate-50 [&:has([data-state=checked])]:border-slate-900 transition-all cursor-pointer"
                                    >
                                        <span className="text-sm font-bold">一緒に支払う</span>
                                    </Label>
                                </div>
                                <div className="relative">
                                    <RadioGroupItem value="separate" id="separate" className="peer sr-only" />
                                    <Label
                                        htmlFor="separate"
                                        className="flex flex-col items-center justify-between rounded-md border-2 border-slate-100 bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-slate-900 peer-data-[state=checked]:bg-slate-50 [&:has([data-state=checked])]:border-slate-900 transition-all cursor-pointer"
                                    >
                                        <span className="text-sm font-bold">別々に支払う</span>
                                    </Label>
                                </div>
                            </RadioGroup>
                            <div className="flex gap-2.5 rounded-md bg-blue-50/50 p-3 text-xs text-blue-800 border border-blue-100">
                                <Info className="h-4 w-4 shrink-0 text-blue-500" />
                                <p>「一緒に支払う」は、ご家族（配偶者など）での利用を想定しています。</p>
                            </div>
                        </div>

                        <DialogFooter className="flex-row gap-3 sm:justify-center">
                            <Button type="button" variant="outline" onClick={() => setShowInviteModal(false)} className="flex-1 sm:flex-none sm:w-32">
                                キャンセル
                            </Button>
                            <Button type="submit" className="flex-1 sm:flex-none bg-slate-900 text-white hover:bg-slate-800">
                                招待メールを送信する
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Result Modals */}
            <Dialog open={showResultModal === 'not-registered'} onOpenChange={() => setShowResultModal(null)}>
                <DialogContent className="sm:max-w-[420px] text-center">
                    <div className="mx-auto my-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                        <AlertCircle className="h-6 w-6" />
                    </div>
                    <DialogHeader>
                        <DialogTitle className="text-center text-xl font-bold">IVPエントリー未登録</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            この方はまだIVPエントリーが完了していません。<br />
                            招待メールに記載されたリンクより、IVPエントリーを完了後、スタッフ確認をもって共同利用が有効となります。
                        </p>
                    </div>
                    <DialogFooter className="flex-col gap-2 sm:flex-col sm:justify-center">
                        <Button onClick={() => setShowResultModal(null)} className="w-full bg-slate-900 text-white hover:bg-slate-800">
                            確認しました
                        </Button>
                        <Button variant="ghost" onClick={() => setShowResultModal(null)} className="w-full text-slate-500">
                            キャンセル
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showResultModal === 'registered'} onOpenChange={() => setShowResultModal(null)}>
                <DialogContent className="sm:max-w-[420px] text-center">
                    <div className="mx-auto my-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-500">
                        <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <DialogHeader>
                        <DialogTitle className="text-center text-xl font-bold">IVPエントリー済み</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            この方はすでにIVPエントリー済みです。<br />
                            招待メールを送信後、承認され次第、共同利用者として追加されます。
                        </p>
                    </div>
                    <DialogFooter className="flex-col gap-2 sm:flex-col sm:justify-center">
                        <Button onClick={() => setShowResultModal(null)} className="w-full bg-slate-900 text-white hover:bg-slate-800">
                            確認しました
                        </Button>
                        <Button variant="ghost" onClick={() => setShowResultModal(null)} className="w-full text-slate-500">
                            キャンセル
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Detail Modal (Read-only for Active status) */}
            <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">共同利用者 詳細</DialogTitle>
                        <DialogDescription>登録情報の確認</DialogDescription>
                    </DialogHeader>

                    {selectedUser && (
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">氏名</Label>
                                    <Input value={selectedUser.name} disabled className="bg-slate-50 text-slate-600 border-slate-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">メールアドレス</Label>
                                    <Input value={selectedUser.email} disabled className="bg-slate-50 text-slate-600 border-slate-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">共同利用開始日</Label>
                                    <Input value={selectedUser.startDate} disabled className="bg-slate-50 text-slate-600 border-slate-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">契約期間</Label>
                                    <Input value={selectedUser.period} disabled className="bg-slate-50 text-slate-600 border-slate-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">更新日時</Label>
                                    <Input value={selectedUser.updatedAt} disabled className="bg-slate-50 text-slate-600 border-slate-100" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">ステータス</Label>
                                    <div className="flex h-10 items-center px-3 rounded-md bg-slate-50 text-slate-600 border border-slate-100 text-sm">
                                        {selectedUser.status}
                                    </div>
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label className="text-xs text-slate-500">決済区分</Label>
                                    <div className="flex h-10 items-center px-3 rounded-md bg-slate-50 text-slate-600 border border-slate-100 text-sm">
                                        {selectedUser.paymentType}
                                    </div>
                                </div>
                            </div>

                            {selectedUser.status === '有効' && (
                                <div className="space-y-4 pt-2">
                                    <div className="flex gap-2.5 rounded-lg bg-amber-50 p-4 text-xs text-amber-800 border border-amber-100">
                                        <Info className="h-4 w-4 shrink-0 text-amber-500" />
                                        <p className="leading-relaxed">
                                            ※現在「有効」ステータスの共同利用者は、<br />
                                            決済区分をユーザー側で変更することはできません。
                                        </p>
                                    </div>
                                    <div className="flex justify-center border-t border-slate-100 pt-6">
                                        <Button
                                            variant="outline"
                                            onClick={() => setShowRequestConfirm(true)}
                                            className="border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
                                        >
                                            決済区分の変更を依頼する
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter className="sm:justify-center">
                        <Button variant="ghost" onClick={() => setSelectedUser(null)} className="text-slate-500">
                            閉じる
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Modal (招待中 only): only 決済区分 editable */}
            <Dialog
                open={!!editingUser}
                onOpenChange={(open) => {
                    if (!open) setEditingUser(null)
                }}
            >
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">共同利用者 編集</DialogTitle>
                        <DialogDescription>招待中の共同利用者情報を変更します。（決済区分のみ編集可能）</DialogDescription>
                    </DialogHeader>

                    {editingUser && (
                        <div className="space-y-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">氏名</Label>
                                    <Input value={editingUser.name} disabled className="bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">メールアドレス</Label>
                                    <Input value={editingUser.email} disabled className="bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">共同利用開始日</Label>
                                    <Input value={editingUser.startDate} disabled className="bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">契約期間</Label>
                                    <Input value={editingUser.period} disabled className="bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">更新日時</Label>
                                    <Input value={editingUser.updatedAt} disabled className="bg-slate-50 text-slate-500 border-slate-100 cursor-not-allowed" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">ステータス</Label>
                                    <div className="flex h-10 items-center px-3 rounded-md bg-slate-50 text-slate-500 border border-slate-100 text-sm">
                                        {editingUser.status}
                                    </div>
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label className="text-xs text-slate-500">決済区分 <span className="text-slate-400 font-normal">（編集可能）</span></Label>
                                    <RadioGroup
                                        value={editPaymentType}
                                        onValueChange={setEditPaymentType}
                                        className="grid gap-3 sm:grid-cols-2"
                                    >
                                        <div className="relative">
                                            <RadioGroupItem value="一緒に支払う" id="edit-together" className="peer sr-only" />
                                            <Label
                                                htmlFor="edit-together"
                                                className="flex flex-col items-center justify-between rounded-md border-2 border-slate-100 bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-slate-900 peer-data-[state=checked]:bg-slate-50 transition-all cursor-pointer"
                                            >
                                                <span className="text-sm font-bold">一緒に支払う</span>
                                            </Label>
                                        </div>
                                        <div className="relative">
                                            <RadioGroupItem value="別々に支払う" id="edit-separate" className="peer sr-only" />
                                            <Label
                                                htmlFor="edit-separate"
                                                className="flex flex-col items-center justify-between rounded-md border-2 border-slate-100 bg-white p-4 hover:bg-slate-50 peer-data-[state=checked]:border-slate-900 peer-data-[state=checked]:bg-slate-50 transition-all cursor-pointer"
                                            >
                                                <span className="text-sm font-bold">別々に支払う</span>
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter className="flex-row gap-3 sm:justify-end">
                        <Button variant="outline" onClick={() => setEditingUser(null)} className="flex-1 sm:flex-none">
                            キャンセル
                        </Button>
                        <Button
                            className="flex-1 sm:flex-none bg-slate-900 text-white hover:bg-slate-800"
                            onClick={() => {
                                if (editingUser) {
                                    setUsers((prev) =>
                                        prev.map((u) => (u.id === editingUser.id ? { ...u, paymentType: editPaymentType } : u))
                                    )
                                    setEditingUser(null)
                                }
                            }}
                        >
                            保存する
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Admin Change Request Confirmation */}
            <Dialog open={showRequestConfirm} onOpenChange={setShowRequestConfirm}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold">決済区分変更の依頼</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-sm text-slate-600 leading-relaxed">
                            管理者へ決済区分の変更依頼を送信します。<br />
                            依頼後、管理者の対応をお待ちください。
                        </p>
                    </div>
                    <DialogFooter className="flex-row gap-3 sm:justify-center">
                        <Button variant="outline" onClick={() => setShowRequestConfirm(false)} className="flex-1">
                            キャンセル
                        </Button>
                        <Button
                            className="flex-1 bg-slate-900 text-white hover:bg-slate-800"
                            onClick={() => {
                                setShowRequestConfirm(false)
                                setSelectedUser(null)
                                setShowSuccess(true)
                            }}
                        >
                            依頼を送信する
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Success Notification */}
            <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
                <DialogContent className="sm:max-w-[400px] text-center">
                    <DialogHeader>
                        <DialogTitle className="sr-only">送信完了</DialogTitle>
                    </DialogHeader>
                    <div className="mx-auto my-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-500">
                        <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-900 mb-6">管理者へ変更依頼を送信しました。</p>
                    <Button onClick={() => setShowSuccess(false)} className="w-full bg-slate-900 text-white hover:bg-slate-800">
                        OK
                    </Button>
                </DialogContent>
            </Dialog>
        </div>
    )
}
