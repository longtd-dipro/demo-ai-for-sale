'use client'

import { useState } from 'react'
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
import { ArrowLeft, CalendarIcon, Search } from 'lucide-react'
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'

export default function ProfilePage() {
    const [date, setDate] = useState<Date>()

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/mypage" className="inline-flex items-center text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    マイページに戻る
                </Link>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border p-6 md:p-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">会員情報</h1>
                        <p className="text-sm text-muted-foreground">基本情報と現状個人情報を入力してください</p>
                    </div>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                        プロフィール編集
                    </Button>
                </div>

                <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
                        <TabsTrigger value="basic">基本情報</TabsTrigger>
                        <TabsTrigger value="current">現状個人</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-8">
                        {/* Avatar Section */}
                        <div className="flex flex-col items-center justify-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                            <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center mb-4 overflow-hidden relative group cursor-pointer">
                                {/* Placeholder Avatar */}
                                <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center text-white text-xs">
                                    変更
                                </div>
                            </div>
                            <Button variant="outline" size="sm">画像をアップロード</Button>
                            <p className="text-xs text-muted-foreground mt-2">推奨サイズ: 400x400px</p>
                        </div>

                        {/* Basic Info Section */}

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>顧客クラス</Label>
                                <Input value="IVP会員" disabled className="bg-slate-50 border-slate-200 text-slate-500" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>姓（※お客様側編集不可）</Label>
                                    <Input value="あや" readOnly className="bg-slate-50 border-slate-200" />
                                </div>
                                <div className="space-y-2">
                                    <Label>名（※お客様側編集不可）</Label>
                                    <Input value="太陽" readOnly className="bg-slate-50 border-slate-200" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>セイ（※）</Label>
                                    <Input placeholder="カタカナ" />
                                </div>
                                <div className="space-y-2">
                                    <Label>メイ（※）</Label>
                                    <Input placeholder="カタカナ" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>性別（※）</Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="選択" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="male">男性</SelectItem>
                                            <SelectItem value="female">女性</SelectItem>
                                            <SelectItem value="other">その他</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>生年月日（※）</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={`w-full justify-start text-left font-normal ${!date && "text-muted-foreground"}`}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {date ? format(date, "yyyy/MM/dd", { locale: ja }) : <span>dd/mm/yyyy</span>}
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
                                <Input placeholder="LINE IDを入力" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>メールアドレス1（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>メールアドレス2（※）</Label>
                                    <Input />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>郵便番号（※）</Label>
                                <div className="flex gap-2">
                                    <Input placeholder="000-0000" className="flex-1" />
                                    <Button variant="outline">検索</Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>都道府県（※）</Label>
                                    <Select>
                                        <SelectTrigger>
                                            <SelectValue placeholder="選択" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="tokyo">東京都</SelectItem>
                                            <SelectItem value="osaka">大阪府</SelectItem>
                                            {/* Add more prefectures as needed */}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>市区町村（※）</Label>
                                    <Input />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>町名番地（※）</Label>
                                <Input />
                            </div>
                        </div>

                    </TabsContent>

                    <TabsContent value="current" className="space-y-12">
                        {/* Family Structure */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg border-b pb-2">家族構成</h3>

                            <div className="space-y-2">
                                <Label>配偶者（年齢・勤務先など）（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>

                            <div className="space-y-2">
                                <Label>子供（年齢など）（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>

                            <div className="space-y-2">
                                <Label>親（年齢・勤務先など）（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>
                        </div>

                        {/* Income */}
                        <div className="space-y-4 bg-slate-50/50 p-6 rounded-lg">
                            <h3 className="font-bold text-lg border-b pb-2">年収</h3>

                            <div className="space-y-2">
                                <Label>（旧）年収（円）</Label>
                                <Input value="0" disabled className="bg-slate-100" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>本人（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>配偶者（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>親（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>合算（円）（※）</Label>
                                    <Input className="bg-slate-50" />
                                </div>
                            </div>
                        </div>

                        {/* Self Funding */}
                        <div className="space-y-4 bg-slate-50/50 p-6 rounded-lg">
                            <h3 className="font-bold text-lg border-b pb-2">自己資金</h3>

                            <div className="space-y-2">
                                <Label>（旧）自己資金（円）</Label>
                                <Input value="0" disabled className="bg-slate-100" />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>本人（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>配偶者（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>親（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>合算（円）（※）</Label>
                                    <Input className="bg-slate-50" />
                                </div>
                            </div>
                        </div>

                        {/* Assets */}
                        <div className="space-y-4 bg-slate-50/50 p-6 rounded-lg">
                            <h3 className="font-bold text-lg border-b pb-2">資産</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>現預金（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>株式・投資信託（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>保険（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>不動産（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>外貨（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>貴金属（円）（※）</Label>
                                    <Input />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>その他保証金（円）（※）</Label>
                                <Input />
                            </div>
                        </div>

                        {/* Liabilities */}
                        <div className="space-y-4 bg-slate-50/50 p-6 rounded-lg">
                            <h3 className="font-bold text-lg border-b pb-2">負債</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>住宅ローン（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>自動車ローン（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>学資ローン（円）（※）</Label>
                                    <Input />
                                </div>
                                <div className="space-y-2">
                                    <Label>その他借入金（円）（※）</Label>
                                    <Input />
                                </div>
                            </div>
                        </div>

                        {/* Real Estate Intent */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-lg border-b pb-2">不動産賃貸業について</h3>

                            <div className="space-y-2">
                                <Label>不動産賃貸業開始のきっかけ（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>

                            <div className="space-y-2">
                                <Label>不動産賃貸業をおこなう目的（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>

                            <div className="space-y-2">
                                <Label>不動産賃貸業のビジョン（※）</Label>
                                <Textarea className="resize-none" rows={3} />
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Footer Actions */}
                <div className="flex justify-center gap-4 mt-12 pt-8 border-t">
                    <Link href="/mypage" className="w-32">
                        <Button variant="outline" className="w-full py-6">戻る</Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}
