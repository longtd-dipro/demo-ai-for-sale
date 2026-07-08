'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    ChevronLeft,
    Save,
    Eye,
    History,
    Trash2,
    Upload,
    Image as ImageIcon,
    X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter,
} from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export default function NotificationFormPage({ params }: { params?: { id?: string } }) {
    const router = useRouter()
    const isEdit = !!params?.id
    const [previewImage, setPreviewImage] = useState<string | null>(null)

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setPreviewImage(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-slate-500">
                    <Link href="/admin/notifications">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {isEdit ? 'お知らせ編集' : 'お知らせ作成'}
                    </h1>
                    <p className="text-slate-500">
                        {isEdit ? `お知らせを編集しています: ${params?.id}` : 'プラットフォームの新しいお知らせを作成します。'}
                    </p>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    {isEdit && (
                        <Button variant="outline" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100">
                            <Trash2 className="mr-2 h-4 w-4" />
                            削除
                        </Button>
                    )}
                    <Button variant="outline" size="sm" className="gap-2">
                        <Eye className="h-4 w-4" />
                        プレビュー
                    </Button>
                    <Button size="sm" className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                        <Save className="h-4 w-4" />
                        {isEdit ? '変更を保存' : 'お知らせを公開'}
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Section 1: Basic Information */}
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-lg">① 基本情報</CardTitle>
                            <CardDescription>お知らせの名称と分類を設定します。</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">お知らせ名</Label>
                                <Input id="title" placeholder="例：【重要】システムメンテナンスのお知らせ" className="focus-visible:ring-slate-400" />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="label">お知らせラベル</Label>
                                <Select defaultValue="system">
                                    <SelectTrigger id="label">
                                        <SelectValue placeholder="ラベルを選択してください" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="system">システム</SelectItem>
                                        <SelectItem value="event">新規イベント</SelectItem>
                                        <SelectItem value="seminar">新規セミナー</SelectItem>
                                        <SelectItem value="maintenance">メインテナンス</SelectItem>
                                        <SelectItem value="policy">決済ポリシー変更</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="content">本文</Label>
                                <Textarea
                                    id="content"
                                    placeholder="お知らせの詳細内容を入力してください..."
                                    className="min-h-[200px] focus-visible:ring-slate-400"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 2: Image Upload */}
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-lg">② お知らせ画像</CardTitle>
                            <CardDescription>お知らせに表示する画像をアップロードします。</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div
                                    className={cn(
                                        "relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-10 transition-colors hover:bg-slate-50",
                                        previewImage && "border-solid border-slate-300 py-4"
                                    )}
                                    onClick={() => document.getElementById('image-upload')?.click()}
                                >
                                    <input
                                        id="image-upload"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                    />
                                    {previewImage ? (
                                        <div className="relative group">
                                            <img
                                                src={previewImage}
                                                alt="Preview"
                                                className="max-h-[300px] rounded-md object-contain shadow-sm"
                                            />
                                            <div
                                                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPreviewImage(null);
                                                }}
                                            >
                                                <X className="h-4 w-4" />
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="rounded-full bg-slate-100 p-4">
                                                <Upload className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <div className="mt-4 text-center">
                                                <p className="text-sm font-medium text-slate-700">クリックして画像をアップロード</p>
                                                <p className="mt-1 text-xs text-slate-500">ドラッグ＆ドロップも可能です</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                                {previewImage && (
                                    <p className="text-center text-xs text-slate-400">
                                        画像をクリックすると変更できます
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 4: Targets */}
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-lg">④ 通知対象</CardTitle>
                            <CardDescription>お知らせを通知する対象ユーザーを選択します。</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="flex items-center space-x-2 rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                                        <Checkbox id="target-all" defaultChecked />
                                        <Label htmlFor="target-all" className="cursor-pointer font-medium">全てのユーザー</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                                        <Checkbox id="target-vas" />
                                        <Label htmlFor="target-vas" className="cursor-pointer font-medium">VAS会員のみ</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                                        <Checkbox id="target-ivp" />
                                        <Label htmlFor="target-ivp" className="cursor-pointer font-medium">IVP会員のみ</Label>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-slate-500 text-xs font-bold uppercase tracking-wider">属性絞り込み</Label>
                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label className="text-sm text-slate-700">性別</Label>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox id="gender-male" />
                                                    <Label htmlFor="gender-male" className="cursor-pointer">男性</Label>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox id="gender-female" />
                                                    <Label htmlFor="gender-female" className="cursor-pointer">女性</Label>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-sm text-slate-700">年齢</Label>
                                            <Select defaultValue="all">
                                                <SelectTrigger className="h-9">
                                                    <SelectValue placeholder="年齢層を選択" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">全年代</SelectItem>
                                                    <SelectItem value="20s">20〜29歳</SelectItem>
                                                    <SelectItem value="30s">30〜39歳</SelectItem>
                                                    <SelectItem value="40s">40〜49歳</SelectItem>
                                                    <SelectItem value="50s">50〜59歳</SelectItem>
                                                    <SelectItem value="60s">60歳以上</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Section 3: Publishing Period */}
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-lg">③ 公開期間</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="publish-start">公開開始日</Label>
                                <Input id="publish-start" type="datetime-local" className="focus-visible:ring-slate-400" />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="publish-end">公開終了日</Label>
                                <Input id="publish-end" type="datetime-local" className="focus-visible:ring-slate-400" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Section 5: Methods */}
                    <Card className="border-slate-200">
                        <CardHeader>
                            <CardTitle className="text-lg">⑤ 通知方法</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center space-x-3 rounded-md border border-slate-100 p-2 text-sm">
                                <Checkbox id="method-email" />
                                <Label htmlFor="method-email" className="flex-1 cursor-pointer">メール通知</Label>
                            </div>
                            <div className="flex items-center space-x-3 rounded-md border border-slate-100 p-2 text-sm">
                                <Checkbox id="method-line" />
                                <Label htmlFor="method-line" className="flex-1 cursor-pointer">LINE通知</Label>
                            </div>
                            <div className="flex items-center space-x-3 rounded-md border border-slate-100 p-2 text-sm">
                                <Checkbox id="method-app" defaultChecked />
                                <Label htmlFor="method-app" className="flex-1 cursor-pointer">サイト内通知</Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Status & Actions Summary */}
                    <Card className="border-slate-200 bg-slate-50/30">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold text-slate-500 uppercase">公開ステータス</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Select defaultValue="draft">
                                <SelectTrigger className="bg-white">
                                    <SelectValue placeholder="ステータスを選択" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">下書き</SelectItem>
                                    <SelectItem value="published">今すぐ公開</SelectItem>
                                    <SelectItem value="scheduled">公開予約</SelectItem>
                                    <SelectItem value="private">非公開</SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="space-y-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <History className="h-3.5 w-3.5" />
                                    <span>最終保存: 2026-02-02 10:15</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Save className="h-3.5 w-3.5" />
                                    <span>更新担当: システム管理者</span>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-0">
                            <Button className="w-full bg-slate-900 text-white hover:bg-slate-800">
                                {isEdit ? '変更を保存する' : 'お知らせを公開する'}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}
