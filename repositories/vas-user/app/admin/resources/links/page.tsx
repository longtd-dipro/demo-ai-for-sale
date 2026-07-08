'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Search,
    Plus,
    Edit,
    Trash2,
    RefreshCw,
    ArrowLeft,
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
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import Image from 'next/image'

// Mock Data
const initialLinks = [
    {
        id: 11,
        no: 1,
        image: '/placeholder-jreast.png',
        imageAlt: 'JR東日本',
        url: 'https://www.jreast.co.jp/passenger/...',
        title: '駅周辺（JR）',
        description: '',
        publishDate: '2025-01-15',
        status: '表示',
    },
    {
        id: 12,
        no: 2,
        image: '/placeholder-shutoken.png',
        imageAlt: '出版戦略会議',
        url: 'https://storestrategy.jp/...',
        title: '売場業数',
        description: '',
        publishDate: '2025-01-14',
        status: '表示',
    },
    {
        id: 13,
        no: 3,
        image: '/placeholder-toushi.png',
        imageAlt: '賃貸経営',
        url: 'https://toushi.homes.co.jp/owner/...',
        title: 'HOMES（空室率）',
        description: '',
        publishDate: '2025-01-13',
        status: '表示',
    },
    {
        id: 14,
        no: 4,
        image: '/placeholder-google.png',
        imageAlt: 'Google Map',
        url: 'https://www.google.co.jp/maps/...',
        title: 'Google Map（グーグルマップ）',
        description: '',
        publishDate: '2025-01-12',
        status: '表示',
    },
    {
        id: 15,
        no: 5,
        image: '/placeholder-earth.png',
        imageAlt: 'Google Earth',
        url: 'https://earth.google.com/web/...',
        title: 'Google Earth（グーグルアース）',
        description: '',
        publishDate: '2025-01-11',
        status: '表示',
    },
    {
        id: 16,
        no: 6,
        image: '/placeholder-mlit.png',
        imageAlt: '国土交通省',
        url: 'https://www.land.mlit.go.jp/landP...',
        title: '国土交通省（地図公示）',
        description: '',
        publishDate: '2025-01-10',
        status: '表示',
    },
]

export default function LinksListPage() {
    const [links, setLinks] = useState(initialLinks)
    const [activeTab, setActiveTab] = useState('property')

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-8">
            {/* Back Button */}
            <div className="mb-6">
                <Link 
                    href="/mypage" 
                    className="inline-flex items-center text-sm text-slate-500 hover:text-[#1A4B8E] transition-colors font-medium"
                >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    メニューに戻る
                </Link>
            </div>

            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-[#0F1A2B]">リンク集</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button asChild className="h-11 gap-2 bg-[#1A4B8E] text-white hover:bg-[#153a6e] shadow-md rounded-xl px-6 font-bold">
                            <Link href="/admin/resources/links/new">
                                <Plus className="h-4 w-4" /> 新規登録
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="bg-white border-b border-slate-200 rounded-none h-auto p-0 w-full justify-start">
                        <TabsTrigger 
                            value="property" 
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1A4B8E] data-[state=active]:bg-transparent px-6 py-3 font-bold"
                        >
                            物件調査
                        </TabsTrigger>
                        <TabsTrigger 
                            value="search" 
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1A4B8E] data-[state=active]:bg-transparent px-6 py-3 font-bold"
                        >
                            物件検索
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab} className="mt-6">
                        {/* Table */}
                        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-slate-50/50">
                                        <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">ID</TableHead>
                                        <TableHead className="w-[80px] font-bold text-[11px] uppercase tracking-wider text-slate-500">No</TableHead>
                                        <TableHead className="w-[140px] font-bold text-[11px] uppercase tracking-wider text-slate-500">リンク画像</TableHead>
                                        <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">URL</TableHead>
                                        <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">タイトル</TableHead>
                                        <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">概要</TableHead>
                                        <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">公開日</TableHead>
                                        <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500">ステータス</TableHead>
                                        <TableHead className="text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 pr-6">アクション</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {links.map((link) => (
                                        <TableRow key={link.id} className="hover:bg-slate-50/30">
                                            <TableCell className="font-mono text-xs text-slate-400">{link.id}</TableCell>
                                            <TableCell className="font-mono text-xs text-slate-600">{link.no}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col items-center gap-1">
                                                    <div className="w-16 h-16 rounded border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                                                        <span className="text-2xl">🔗</span>
                                                    </div>
                                                    <span className="text-[9px] text-slate-400 text-center">{link.imageAlt}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Link href={link.url} target="_blank" className="text-xs text-blue-600 hover:underline truncate max-w-[200px] block">
                                                    {link.url}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-sm font-medium text-slate-900">{link.title}</TableCell>
                                            <TableCell className="text-xs text-slate-500">{link.description || '-'}</TableCell>
                                            <TableCell className="text-xs text-slate-500">{link.publishDate}</TableCell>
                                            <TableCell>
                                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 font-bold text-[10px]">
                                                    {link.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right pr-6">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-green-600 hover:bg-green-50">
                                                        <RefreshCw className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
