'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ChevronLeft, CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function CustomerRegistrationPage() {
    const router = useRouter()
    const [date, setDate] = useState<Date>()
    const [memberType, setMemberType] = useState<string>('')
    const [phone, setPhone] = useState<string>('')

    const handleRegister = () => {
        // Validation Logic
        if (!memberType) {
            toast.error('エラー', { description: '会員区分を選択してください。' })
            return
        }

        if (memberType === 'ivp' && !phone) {
            toast.error('エラー', { description: 'IVP生の場合は電話番号が必須です。' })
            return
        }

        toast.success('顧客登録', {
            description: '新しい顧客情報を登録しました。',
        })
        router.push('/admin/customers')
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-jakarta">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/admin/customers" className="inline-flex items-center text-sm text-slate-500 hover:text-[#1A4B8E] transition-colors font-medium">
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    顧客一覧に戻る
                </Link>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-[#0F1A2B] mb-2">顧客登録</h1>
                    <p className="text-sm text-slate-500">新しい顧客情報を入力してください</p>
                </div>

                <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-slate-100/50 p-1 rounded-xl">
                        <TabsTrigger value="basic" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">基本情報</TabsTrigger>
                        <TabsTrigger value="current" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">現状個人</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-8 animate-in fade-in duration-300">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-[#0F1A2B]">会員区分 <span className="text-red-500">*</span></Label>
                                <Select value={memberType} onValueChange={setMemberType}>
                                    <SelectTrigger className="h-11 border-slate-200 focus:ring-[#1A4B8E]">
                                        <SelectValue placeholder="選択してください" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ivp">IVP生</SelectItem>
                                        <SelectItem value="vas">VAS会員</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">姓 <span className="text-red-500">*</span></Label>
                                    <Input placeholder="例：山田" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">名 <span className="text-red-500">*</span></Label>
                                    <Input placeholder="例：太郎" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">セイ <span className="text-red-500">*</span></Label>
                                    <Input placeholder="例：ヤマダ" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">メイ <span className="text-red-500">*</span></Label>
                                    <Input placeholder="例：タロウ" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">性別</Label>
                                    <Select>
                                        <SelectTrigger className="h-11 border-slate-200 focus:ring-[#1A4B8E]">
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
                                    <Label className="text-sm font-bold text-[#0F1A2B]">生年月日</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={`h-11 w-full justify-start text-left font-normal border-slate-200 ${!date && "text-slate-400"}`}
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
                                <Label className="text-sm font-bold text-[#0F1A2B]">LINE ID</Label>
                                <Input placeholder="LINE IDを入力" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">
                                        電話番号
                                        {memberType === 'ivp' && <span className="text-red-500 ml-1">*</span>}
                                    </Label>
                                    <Input
                                        placeholder="090-0000-0000"
                                        className="h-11 border-slate-200 focus:ring-[#1A4B8E]"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                    {memberType === 'ivp' && <p className="text-[10px] text-slate-400">※IVP生は必須です</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">メールアドレス <span className="text-red-500">*</span></Label>
                                    <Input placeholder="example@mail.com" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-[#0F1A2B]">郵便番号</Label>
                                <div className="flex gap-2">
                                    <Input placeholder="000-0000" className="h-11 flex-1 border-slate-200 focus:ring-[#1A4B8E]" />
                                    <Button variant="outline" className="h-11 px-6 border-slate-200 hover:bg-slate-50">住所検索</Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">都道府県</Label>
                                    <Select>
                                        <SelectTrigger className="h-11 border-slate-200 focus:ring-[#1A4B8E]">
                                            <SelectValue placeholder="選択してください" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="tokyo">東京都</SelectItem>
                                            <SelectItem value="osaka">大阪府</SelectItem>
                                            <SelectItem value="kanagawa">神奈川県</SelectItem>
                                            {/* Other prefectures */}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">市区町村</Label>
                                    <Input placeholder="例：千代田区" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-bold text-[#0F1A2B]">町名番地</Label>
                                <Input placeholder="例：丸の内 1-1-1" className="h-11 border-slate-200 focus:ring-[#1A4B8E]" />
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="current" className="space-y-10 animate-in fade-in duration-300">
                        {/* Family Structure */}
                        <div className="space-y-6">
                            <h3 className="font-bold text-lg text-[#0F1A2B] border-l-4 border-[#1A4B8E] pl-3">家族構成</h3>

                            <div className="space-y-3">
                                <Label className="text-sm font-bold text-[#0F1A2B]">配偶者（年齢・勤務先など）</Label>
                                <Textarea placeholder="配偶者の情報を入力してください" className="resize-none border-slate-200 focus:ring-[#1A4B8E]" rows={3} />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-bold text-[#0F1A2B]">子供（年齢など）</Label>
                                <Textarea placeholder="子供の情報を入力してください" className="resize-none border-slate-200 focus:ring-[#1A4B8E]" rows={3} />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-sm font-bold text-[#0F1A2B]">親（年齢・勤務先など）</Label>
                                <Textarea placeholder="親の情報を入力してください" className="resize-none border-slate-200 focus:ring-[#1A4B8E]" rows={3} />
                            </div>
                        </div>

                        {/* Income */}
                        <div className="space-y-6 p-6 rounded-2xl bg-slate-50 border border-slate-100">
                            <h3 className="font-bold text-lg text-[#0F1A2B]">年収（円）</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">本人</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">配偶者</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">親</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">合算</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200 bg-white" />
                                </div>
                            </div>
                        </div>

                        {/* Self Funding */}
                        <div className="space-y-6 p-6 rounded-2xl bg-slate-50 border border-slate-100">
                            <h3 className="font-bold text-lg text-[#0F1A2B]">自己資金（円）</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">本人</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">配偶者</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">親</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold text-[#0F1A2B]">合算</Label>
                                    <Input type="number" placeholder="0" className="h-11 border-slate-200 bg-white" />
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-4 mt-12 pt-8 border-t border-slate-100">
                    <Button variant="ghost" asChild className="h-12 px-8 font-bold text-slate-500 hover:bg-slate-50">
                        <Link href="/admin/customers">戻る</Link>
                    </Button>
                    <Button onClick={handleRegister} className="h-12 px-12 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all duration-300">
                        登録
                    </Button>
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
