'use client'

import React, { useState, use } from 'react'
import Link from 'next/link'
import {
    ChevronLeft,
    User,
    Mail,
    Phone,
    Shield,
    History,
    Settings,
    UserPlus,
    Tags,
    CreditCard,
    Calendar,
    Edit2,
    CheckCircle2,
    AlertCircle,
    Info,
    Save,
    X,
    MapPin,
    MessageCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'

type MemberType = 'IVP生' | 'VAS会員' | '非会員'

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)

    // Mock customer data
    const [customer, setCustomer] = useState({
        id: id,
        name: '山田 太郎',
        email: 'taro.yamada@example.com',
        phoneNumber: '090-1234-5678',
        lineId: 'taro.line',
        zipCode: '100-0005',
        prefecture: '東京都',
        city: '千代田区',
        address1: '丸の内1-1-1',
        gender: '男性',
        age: '42歳',
        memberType: 'IVP生' as MemberType,
        ivpMemberId: '882193',
        isScreened: true,
        contractStartDate: '2024/02/01',
        contractEndDate: '2025/01/31',
        staffName: '佐藤 担当',
        origin: '招待',
        inviterId: 'CUST-0899',
        registrationType: id === '102457' ? '副登録' : '主登録',
        mainRegistrationName: id === '102457' ? '鈴木 花子' : undefined,
        mainRegistrationEmail: id === '102457' ? 'hanako.suzuki@example.com' : undefined,
        classifications: {
            voc: true,
            advisor: false,
            prospect: false,
            preStudent: false
        }
    })

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false)
    const [editForm, setEditForm] = useState(customer)

    const [isStaffEditDialogOpen, setIsStaffEditDialogOpen] = useState(false)
    const [selectedStaff, setSelectedStaff] = useState(customer.staffName)

    // Handle Edit Mode Toggle
    const handleEditClick = () => {
        setEditForm(customer)
        setIsEditing(true)
    }

    const handleCancelEdit = () => {
        setIsEditing(false)
        setEditForm(customer)
    }

    const handleSaveEdit = () => {
        // Validation
        if (!editForm.name) {
            toast.error('エラー', { description: '氏名は必須です' })
            return
        }
        if (!editForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
            toast.error('エラー', { description: '正しいメールアドレスを入力してください' })
            return
        }
        if (editForm.memberType === 'IVP生' && !editForm.phoneNumber) {
            toast.error('エラー', { description: 'IVP生の場合は電話番号が必須です' })
            return
        }

        // Save
        setCustomer(editForm)
        setIsEditing(false)
        toast.success('基本情報を更新しました')
    }

    const handleSaveStaff = () => {
        setCustomer(prev => ({ ...prev, staffName: selectedStaff }))
        setIsStaffEditDialogOpen(false)
        toast.success('担当スタッフを更新しました')
    }

    return (
        <div className="space-y-6 pb-20 font-jakarta">
            {/* Navigation */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" asChild className="-ml-2 text-slate-500 hover:text-slate-900">
                    <Link href="/admin/customers">
                        <ChevronLeft className="h-4 w-4" /> 顧客一覧に戻る
                    </Link>
                </Button>
            </div>

            {/* Header Section with Actions */}
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        {isEditing ? (
                            <div className="flex items-center gap-2">
                                <Input
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="text-2xl font-bold h-10 w-64 border-indigo-200 focus-visible:ring-indigo-500"
                                />
                            </div>
                        ) : (
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{customer.name}</h1>
                        )}
                        <Badge variant="outline" className="font-mono text-[11px] text-slate-400 border-slate-200">{customer.id}</Badge>
                        <Badge className={cn(
                            "ml-2 font-bold",
                            customer.memberType === 'IVP生' ? "bg-indigo-600 hover:bg-indigo-700" : "bg-amber-500 hover:bg-amber-600"
                        )}>
                            {customer.memberType}
                        </Badge>
                        {isEditing && <Badge variant="outline" className="ml-2 border-amber-500 text-amber-600 bg-amber-50 font-bold animate-pulse">編集中</Badge>}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {customer.email}</span>
                        {customer.phoneNumber && (
                            <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {customer.phoneNumber}</span>
                        )}
                    </div>
                </div>

                {/* Edit Controls */}
                <div className="flex gap-2">
                    {isEditing ? (
                        <>
                            <Button variant="ghost" onClick={handleCancelEdit} className="gap-2 text-slate-600 hover:bg-slate-100 font-bold">
                                <X className="h-4 w-4" /> キャンセル
                            </Button>
                            <Button onClick={handleSaveEdit} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shadow-indigo-100">
                                <Save className="h-4 w-4" /> 保存
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" className="gap-2 border-slate-200 font-bold text-slate-600">
                                <History className="h-4 w-4" /> 変更履歴
                            </Button>
                            <Button onClick={handleEditClick} className="gap-2 bg-slate-900 text-white hover:bg-slate-800 font-bold shadow-md shadow-slate-100">
                                <Settings className="h-4 w-4" /> 基本情報を編集
                            </Button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* LEFT CONTENT: Main Info */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Member Status & System Judgement (Read Only in Edit Mode) */}
                    <TooltipProvider>
                        <Card className={cn("border-slate-200 shadow-sm overflow-hidden transition-opacity", isEditing && "opacity-80")}>
                            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
                                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-800">
                                    <Shield className="h-4 w-4 text-indigo-500" />
                                    会員種別・ステータス
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 relative">
                                {isEditing && (
                                    <div className="absolute top-4 right-4">
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Badge variant="outline" className="bg-slate-100 text-slate-500 border-slate-200 font-medium cursor-help">編集不可</Badge>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>この項目は編集できません</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div className="space-y-1">
                                            <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">会員種別</Label>
                                            <div className="flex items-center gap-3">
                                                <span className="text-lg font-bold text-slate-900">{customer.memberType}</span>
                                                {customer.memberType === 'IVP生' && customer.isScreened && (
                                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-100 font-bold flex items-center gap-1">
                                                        <CheckCircle2 className="h-3 w-3" /> 審査済
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {customer.memberType === 'IVP生' && (
                                            <div className="space-y-1">
                                                <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">IVP会員ID</Label>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl font-mono font-bold text-slate-900 tracking-tight">
                                                        {customer.ivpMemberId}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TooltipProvider>

                    {/* Contract Information (Read Only) */}
                    <Card className={cn("border-slate-200 shadow-sm overflow-hidden transition-opacity", isEditing && "opacity-80")}>
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
                            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-800">
                                <CreditCard className="h-4 w-4 text-blue-500" />
                                契約情報
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 relative">
                            {isEditing && (
                                <Badge variant="outline" className="absolute top-4 right-4 bg-slate-100 text-slate-500 border-slate-200 font-medium">編集不可</Badge>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">契約期間</Label>
                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                        <Calendar className="h-4 w-4 text-slate-400" />
                                        {customer.contractStartDate} 〜 {customer.contractEndDate}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Staff Information (Read Only in Basic Edit) */}
                    <Card className={cn("border-slate-200 shadow-sm overflow-hidden transition-opacity", isEditing && "opacity-80")}>
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
                            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-800">
                                <User className="h-4 w-4 text-slate-500" />
                                担当スタッフ
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between group">
                                <div className="space-y-1">
                                    <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">現在の担当者</Label>
                                    <div className="text-lg font-bold text-slate-900">{customer.staffName}</div>
                                </div>
                                {!isEditing && (
                                    <Dialog open={isStaffEditDialogOpen} onOpenChange={setIsStaffEditDialogOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 gap-1 hover:text-blue-700 hover:bg-blue-50">
                                                <Edit2 className="h-3.5 w-3.5" /> 編集
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>担当スタッフの変更</DialogTitle>
                                                <DialogDescription>
                                                    新しい担当スタッフを選択してください。
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="py-4">
                                                <Label className="mb-2 block text-sm font-bold">スタッフ</Label>
                                                <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="スタッフを選択" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="佐藤 担当">佐藤 担当</SelectItem>
                                                        <SelectItem value="鈴木 運営">鈴木 運営</SelectItem>
                                                        <SelectItem value="田中 マネージャー">田中 マネージャー</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setIsStaffEditDialogOpen(false)}>キャンセル</Button>
                                                <Button onClick={handleSaveStaff}>保存する</Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Registration Info (Editable) */}
                    <Card className={cn("border-slate-200 shadow-sm overflow-hidden transition-all duration-300", isEditing && "ring-2 ring-indigo-500 shadow-md transform scale-[1.01]")}>
                        <CardHeader className={cn("bg-slate-50/50 border-b border-slate-100 py-4 transition-colors", isEditing && "bg-indigo-50/50 border-indigo-100")}>
                            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-800">
                                <Info className={cn("h-4 w-4 text-slate-500", isEditing && "text-indigo-600")} />
                                登録情報
                                {isEditing && <Badge className="ml-2 bg-indigo-100 text-indigo-700 border-indigo-200 pointer-events-none">編集可能エリア</Badge>}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="grid grid-cols-1 gap-6">
                                {/* Customer ID */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                    <Label className="text-sm font-medium text-slate-500">顧客ID</Label>
                                    <div className="md:col-span-2">
                                        <span className="text-sm font-bold text-slate-900 font-mono">{customer.id}</span>
                                    </div>
                                </div>

                                {/* Name */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                    <Label className="text-sm font-medium text-slate-500">氏名 <span className="text-red-500">*</span></Label>
                                    <div className="md:col-span-2">
                                        {isEditing ? (
                                            <Input
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                className="font-bold text-slate-900 border-slate-300 focus-visible:ring-indigo-500"
                                            />
                                        ) : (
                                            <span className="text-sm font-bold text-slate-900">{customer.name}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                    <Label className="text-sm font-medium text-slate-500">メールアドレス <span className="text-red-500">*</span></Label>
                                    <div className="md:col-span-2">
                                        {isEditing ? (
                                            <Input
                                                value={editForm.email}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                                className="font-bold text-slate-900 border-slate-300 focus-visible:ring-indigo-500"
                                            />
                                        ) : (
                                            <span className="text-sm font-bold text-slate-900">{customer.email}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                    <Label className="text-sm font-medium text-slate-500">
                                        電話番号
                                        {customer.memberType === 'IVP生' && <span className="text-red-500 ml-1">*</span>}
                                    </Label>
                                    <div className="md:col-span-2">
                                        {isEditing ? (
                                            <Input
                                                value={editForm.phoneNumber}
                                                onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                                                className="font-bold text-slate-900 border-slate-300 focus-visible:ring-indigo-500"
                                            />
                                        ) : (
                                            <span className="text-sm font-bold text-slate-900">{customer.phoneNumber || '-'}</span>
                                        )}
                                    </div>
                                </div>

                                {/* LINE ID */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                    <Label className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                        <MessageCircle className="w-3.5 h-3.5" /> LINE ID
                                    </Label>
                                    <div className="md:col-span-2">
                                        {isEditing ? (
                                            <Input
                                                value={editForm.lineId}
                                                onChange={(e) => setEditForm({ ...editForm, lineId: e.target.value })}
                                                className="font-bold text-slate-900 border-slate-300 focus-visible:ring-indigo-500"
                                                placeholder="LINE IDを入力"
                                            />
                                        ) : (
                                            <span className="text-sm font-bold text-slate-900">{customer.lineId || '-'}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Main Registration Name (for 副登録 only) */}
                                {customer.registrationType === '副登録' && customer.mainRegistrationName && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                        <Label className="text-sm font-medium text-slate-500">主登録の氏名</Label>
                                        <div className="md:col-span-2">
                                            <span className="text-sm font-bold text-slate-900">{customer.mainRegistrationName}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Main Registration Email (for 副登録 only) */}
                                {customer.registrationType === '副登録' && customer.mainRegistrationEmail && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0 items-center">
                                        <Label className="text-sm font-medium text-slate-500">主登録のメールアドレス</Label>
                                        <div className="md:col-span-2">
                                            <span className="text-sm font-bold text-slate-900">{customer.mainRegistrationEmail}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Address */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-2 items-start">
                                    <Label className="text-sm font-medium text-slate-500 flex items-center gap-2 mt-3">
                                        <MapPin className="w-3.5 h-3.5" /> 住所
                                    </Label>
                                    <div className="md:col-span-2 space-y-3">
                                        {isEditing ? (
                                            <>
                                                <div className="flex gap-2">
                                                    <span className="flex items-center text-xs text-slate-500 whitespace-nowrap">〒</span>
                                                    <Input
                                                        value={editForm.zipCode}
                                                        onChange={(e) => setEditForm({ ...editForm, zipCode: e.target.value })}
                                                        className="w-32 font-medium border-slate-300"
                                                        placeholder="000-0000"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <Input
                                                        value={editForm.prefecture}
                                                        onChange={(e) => setEditForm({ ...editForm, prefecture: e.target.value })}
                                                        className="w-32 font-medium border-slate-300"
                                                        placeholder="都道府県"
                                                    />
                                                    <Input
                                                        value={editForm.city}
                                                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                                                        className="flex-1 font-medium border-slate-300"
                                                        placeholder="市区町村"
                                                    />
                                                </div>
                                                <Input
                                                    value={editForm.address1}
                                                    onChange={(e) => setEditForm({ ...editForm, address1: e.target.value })}
                                                    className="w-full font-medium border-slate-300"
                                                    placeholder="番地・建物名"
                                                />
                                            </>
                                        ) : (
                                            <div className="text-sm font-bold text-slate-900 leading-relaxed">
                                                {customer.zipCode && <span>〒{customer.zipCode}</span>}
                                                <br />
                                                {customer.prefecture} {customer.city} {customer.address1}
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </CardContent>
                    </Card>

                </div>

                {/* RIGHT CONTENT: Admin Side Panel (Preserved) */}
                <div className="space-y-6">
                    <Card className={cn("border-slate-200 shadow-sm overflow-hidden transition-opacity", isEditing && "opacity-80")}>
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-4">
                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Tags className="h-4 w-4 text-slate-500" />
                                業務分類（管理者設定）
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 space-y-4">
                            <p className="text-xs text-slate-400 mb-2">※本項目は管理者による手動設定です</p>
                            {isEditing && (
                                <div className="rounded-md bg-amber-50 p-2 text-xs text-amber-700 font-medium mb-3">
                                    基本情報の編集中はこの項目を操作できません
                                </div>
                            )}

                            <div className={cn(isEditing && "pointer-events-none opacity-60")}>
                                <ClassificationToggle label="VOCメンバー" initialActive={customer.classifications.voc} />
                                <ClassificationToggle label="IVPアドバイザー" initialActive={customer.classifications.advisor} />
                                <ClassificationToggle label="IVP新規申込予定者" initialActive={customer.classifications.prospect} />
                                <ClassificationToggle label="IVPプレ受講生" initialActive={customer.classifications.preStudent} />


                                <Separator className="bg-slate-100 my-4" />

                                <div className="space-y-2">
                                    <Label className="text-xs text-slate-500">管理者メモ</Label>
                                    <Input placeholder="補足情報を入力..." className="text-sm border-slate-200" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200 shadow-sm overflow-hidden">
                        <CardHeader className="bg-slate-50/50 p-4">
                            <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                システム情報
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 space-y-3">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">作成日時</span>
                                <span className="text-slate-600 font-medium">2023/12/01 10:20</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">最終更新</span>
                                <span className="text-slate-600 font-medium whitespace-nowrap">2024/02/02 14:00</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">更新ユーザー</span>
                                <span className="text-slate-600 font-medium">sato.admin</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
                
                .font-jakarta {
                    font-family: 'Plus Jakarta Sans', sans-serif;
                }
            `}</style>
        </div>
    )
}

function ClassificationToggle({ label, initialActive }: { label: string, initialActive: boolean }) {
    const [active, setActive] = useState(initialActive)
    return (
        <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-3 hover:bg-slate-50 transition-colors">
            <Label className="text-sm font-medium text-slate-700 cursor-pointer">{label}</Label>
            <Switch
                checked={active}
                onCheckedChange={setActive}
                className="data-[state=checked]:bg-slate-900"
            />
        </div>
    )
}
