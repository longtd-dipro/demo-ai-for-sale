'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

export default function LinkNewPage() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [publishStatus, setPublishStatus] = useState('public')

    const handleSubmit = async () => {
        setIsSubmitting(true)
        await new Promise(resolve => setTimeout(resolve, 1000))
        setIsSubmitting(false)
        toast.success('リンクを登録しました')
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#0F1A2B] mb-2">リンク集新規登録</h1>
                    <p className="text-sm text-slate-500">新しいリンク情報を登録します</p>
                </div>

                {/* Form */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-8">
                    {/* 物件タイトル */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            物件タイトル <span className="text-red-500">*</span>
                        </Label>
                        <Input 
                            placeholder="例：JR東日本" 
                            className="border-slate-200 focus-visible:ring-[#1A4B8E]"
                        />
                    </div>

                    {/* 物件リンク */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            物件リンク <span className="text-red-500">*</span>
                        </Label>
                        <Input 
                            type="url"
                            placeholder="例：https://www.example.com" 
                            className="border-slate-200 focus-visible:ring-[#1A4B8E]"
                        />
                    </div>

                    {/* リンク画像 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            リンク画像 <span className="text-red-500">*</span>
                        </Label>
                        <p className="text-xs text-slate-500">（GIFのみ）</p>
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-[#1A4B8E] transition-colors cursor-pointer">
                            <div className="flex flex-col items-center gap-2">
                                <Upload className="h-8 w-8 text-slate-400" />
                                <div className="text-sm">
                                    <span className="text-slate-600">ファイルをドラッグ&ドロップするか</span>
                                    <br />
                                    <span className="text-blue-600 hover:underline cursor-pointer font-medium">ここをクリック</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ファイルコンテンツの概要 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">ファイルコンテンツの概要</Label>
                        <Textarea 
                            placeholder="例：このリンクは駅周辺の情報を確認するのに便利です"
                            rows={4}
                            className="resize-none border-slate-200 focus-visible:ring-[#1A4B8E]"
                        />
                    </div>

                    {/* 公開開始日 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            公開開始日 <span className="text-red-500">*</span>
                        </Label>
                        <Input 
                            type="date"
                            className="border-slate-200 focus-visible:ring-[#1A4B8E]"
                        />
                    </div>

                    {/* 公開終了日 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            公開終了日 <span className="text-red-500">*</span>
                        </Label>
                        <Input 
                            type="date"
                            className="border-slate-200 focus-visible:ring-[#1A4B8E]"
                        />
                    </div>

                    {/* 公開ステータス */}
                    <div className="space-y-2">
                        <Label className="text-sm font-bold text-slate-900">
                            公開ステータス <span className="text-red-500">*</span>
                        </Label>
                        <Select value={publishStatus} onValueChange={setPublishStatus}>
                            <SelectTrigger className="border-slate-200 focus:ring-[#1A4B8E]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="public">公開</SelectItem>
                                <SelectItem value="private">非公開</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 通知方法 */}
                    <div className="space-y-3">
                        <Label className="text-sm font-bold text-slate-900">通知方法</Label>
                        <div className="space-y-3 pl-1">
                            <div className="flex items-center space-x-3">
                                <Checkbox id="ivp-email" className="border-slate-300" />
                                <Label htmlFor="ivp-email" className="text-sm font-normal cursor-pointer">
                                    IVP会員のメールアドレスに通知
                                </Label>
                            </div>
                            <div className="flex items-center space-x-3">
                                <Checkbox id="line" className="border-slate-300" />
                                <Label htmlFor="line" className="text-sm font-normal cursor-pointer">
                                    LINEに通知
                                </Label>
                            </div>
                            <div className="flex items-center space-x-3">
                                <Checkbox id="site" className="border-slate-300" />
                                <Label htmlFor="site" className="text-sm font-normal cursor-pointer">
                                    サイト内通知
                                </Label>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-between pt-6 border-t border-slate-100">
                        <Button 
                            variant="outline" 
                            asChild
                            className="px-8 h-12 font-bold"
                        >
                            <Link href="/admin/resources/links">
                                キャンセル
                            </Link>
                        </Button>
                        <Button 
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="px-12 h-12 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold shadow-md"
                        >
                            {isSubmitting ? '登録中...' : '登録'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
