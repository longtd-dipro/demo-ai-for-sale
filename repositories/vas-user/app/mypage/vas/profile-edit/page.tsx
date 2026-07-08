'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ArrowLeft, CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { toast } from 'sonner'

export default function VASProfileEditPage() {
    const [date, setDate] = useState<Date>()
    const [isSaving, setIsSaving] = useState(false)

    const handleSave = async () => {
        setIsSaving(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        setIsSaving(false)
        
        toast.success('プロフィールを更新しました', {
            description: '基本情報が正常に保存されました。',
        })
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/mypage/vas" className="inline-flex items-center text-sm text-muted-foreground hover:text-amber-600 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    マイページに戻る
                </Link>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-6 md:p-10">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-2">プロフィール編集（VAS会員）</h1>
                    <p className="text-sm text-muted-foreground">基本情報を入力してください</p>
                </div>

                <div className="space-y-8">
                    {/* Avatar Section */}
                    <div className="flex flex-col items-center justify-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center mb-4 overflow-hidden relative group cursor-pointer">
                            {/* Placeholder Avatar */}
                            <svg className="w-12 h-12 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                            <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center text-white text-xs">
                                変更
                            </div>
                        </div>
                        <Button variant="outline" size="sm">画像をアップロード</Button>
                        <p className="text-xs text-muted-foreground mt-2">推奨サイズ: 400x400px</p>
                    </div>

                    {/* Basic Info Section */}
                    <div className="space-y-6">
                        <h2 className="text-lg font-bold border-b pb-2">基本情報</h2>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>会員区分</Label>
                                <Input value="VAS会員" disabled className="bg-slate-50 border-slate-200 text-slate-500" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>姓 <span className="text-xs text-muted-foreground">（※お客様側編集不可）</span></Label>
                                    <Input value="あや" readOnly className="bg-slate-50 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label>名 <span className="text-xs text-muted-foreground">（※お客様側編集不可）</span></Label>
                                    <Input value="太陽" readOnly className="bg-slate-50 border-slate-200" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>セイ <span className="text-red-500">*</span></Label>
                                    <Input placeholder="カタカナ" className="border-slate-200 focus-visible:ring-amber-500" />
                                </div>
                                <div className="space-y-2">
                                    <Label>メイ <span className="text-red-500">*</span></Label>
                                    <Input placeholder="カタカナ" className="border-slate-200 focus-visible:ring-amber-500" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>性別 <span className="text-red-500">*</span></Label>
                                    <Select>
                                        <SelectTrigger className="focus:ring-amber-500">
                                            <SelectValue placeholder="選択してください" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="male">男性</SelectItem>
                                            <SelectItem value="female">女性</SelectItem>
                                            <SelectItem value="other">その他</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>生年月日 <span className="text-red-500">*</span></Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={`w-full justify-start text-left font-normal ${!date && "text-muted-foreground"}`}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {date ? format(date, "yyyy/MM/dd", { locale: ja }) : <span>yyyy/mm/dd</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                selected={date}
                                                onSelect={setDate}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>LINE ID</Label>
                                <Input placeholder="LINE IDを入力" className="border-slate-200 focus-visible:ring-amber-500" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>メールアドレス <span className="text-red-500">*</span></Label>
                                    <Input type="email" placeholder="example@mail.com" className="border-slate-200 focus-visible:ring-amber-500" />
                                </div>
                                <div className="space-y-2">
                                    <Label>電話番号</Label>
                                    <Input placeholder="090-0000-0000" className="border-slate-200 focus-visible:ring-amber-500" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>郵便番号 <span className="text-red-500">*</span></Label>
                                <div className="flex gap-2">
                                    <Input placeholder="000-0000" className="flex-1 border-slate-200 focus-visible:ring-amber-500" />
                                    <Button variant="outline" className="hover:bg-slate-50">住所検索</Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>都道府県 <span className="text-red-500">*</span></Label>
                                    <Select>
                                        <SelectTrigger className="focus:ring-amber-500">
                                            <SelectValue placeholder="選択してください" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="tokyo">東京都</SelectItem>
                                            <SelectItem value="osaka">大阪府</SelectItem>
                                            <SelectItem value="kanagawa">神奈川県</SelectItem>
                                            <SelectItem value="aichi">愛知県</SelectItem>
                                            <SelectItem value="fukuoka">福岡県</SelectItem>
                                            {/* Add more prefectures as needed */}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>市区町村 <span className="text-red-500">*</span></Label>
                                    <Input placeholder="例：千代田区" className="border-slate-200 focus-visible:ring-amber-500" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>町名番地 <span className="text-red-500">*</span></Label>
                                <Input placeholder="例：丸の内 1-1-1" className="border-slate-200 focus-visible:ring-amber-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-center gap-4 mt-12 pt-8 border-t">
                    <Link href="/mypage/vas">
                        <Button variant="outline" className="w-32 py-6 hover:bg-slate-50">
                            キャンセル
                        </Button>
                    </Link>
                    <Button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-32 py-6 bg-amber-600 hover:bg-amber-700 text-white"
                    >
                        {isSaving ? '保存中...' : '保存'}
                    </Button>
                </div>
            </div>
        </div>
    )
}
