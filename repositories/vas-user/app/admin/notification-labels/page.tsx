'use client'

import React, { useState } from 'react'
import { Plus, Search, Edit, Trash2, GripVertical, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
    DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const initialLabels = [
    { id: 1, name: 'メンテナンス', color: 'bg-orange-100 text-orange-700', border: 'border-orange-200', count: 12 },
    { id: 2, name: '機能追加', color: 'bg-green-100 text-green-700', border: 'border-green-200', count: 45 },
    { id: 3, name: '規約・重要', color: 'bg-slate-100 text-slate-700', border: 'border-slate-200', count: 8 },
    { id: 4, name: 'キャンペーン', color: 'bg-red-100 text-red-700', border: 'border-red-200', count: 23 },
    { id: 5, name: 'お知らせ', color: 'bg-blue-100 text-blue-700', border: 'border-blue-200', count: 89 },
]

export default function NotificationLabelsPage() {
    const [labels, setLabels] = useState(initialLabels)
    const [isAdding, setIsAdding] = useState(false)

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">お知らせラベル管理</h1>
                    <p className="text-slate-500">お知らせに使用されるカテゴリーラベルを管理します。</p>
                </div>
                <div className="flex items-center gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                                <Plus className="h-4 w-4" />
                                ラベルを追加
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>新規ラベル</DialogTitle>
                                <DialogDescription>お知らせ用の新しいカテゴリーラベルを作成します。</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">ラベル名</Label>
                                    <Input id="name" placeholder="例：重要" />
                                </div>
                                <div className="grid gap-2">
                                    <Label>プレビューカラー</Label>
                                    <div className="flex gap-2">
                                        {['bg-blue-100', 'bg-green-100', 'bg-orange-100', 'bg-red-100', 'bg-slate-100'].map((color) => (
                                            <div key={color} className={`h-8 w-8 cursor-pointer rounded-full border border-white transition-all hover:scale-110 ${color}`} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline">キャンセル</Button>
                                <Button className="bg-slate-900 text-white hover:bg-slate-800">ラベルを保存</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-4">
                <Card className="col-span-1 border-slate-200 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>ラベル一覧</CardTitle>
                        <CardDescription>ドラッグ＆ドロップでお知らせ作成時のラベル選択順を変更できます。</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/50">
                                    <TableHead className="w-[50px]"></TableHead>
                                    <TableHead>ラベル名</TableHead>
                                    <TableHead>表示スタイル</TableHead>
                                    <TableHead>使用件数</TableHead>
                                    <TableHead className="text-right">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {labels.map((label) => (
                                    <TableRow key={label.id} className="group">
                                        <TableCell>
                                            <GripVertical className="h-4 w-4 text-slate-300 group-hover:text-slate-500" />
                                        </TableCell>
                                        <TableCell className="font-medium">{label.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className={`${label.color} ${label.border} border font-normal`}>
                                                {label.name} プレビュー
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-slate-500">{label.count} 件</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card className="col-span-1 border-slate-200">
                    <CardHeader>
                        <CardTitle>運用サマリー</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">ラベル総数</p>
                            <p className="text-2xl font-bold text-slate-900">{labels.length}</p>
                        </div>
                        <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">最多使用ラベル</p>
                            <p className="text-xl font-bold text-slate-900">お知らせ</p>
                            <p className="text-xs text-slate-500 mt-1">全投稿の 38% で使用</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
