'use client'

import { useState, useMemo, useEffect } from 'react'
import { useParams } from 'next/navigation'
import {
    MapPin,
    Plus,
    Trash2,
    Building2,
    Train,
    DollarSign,
    Briefcase,
    FileText,
    CheckCircle2,
    AlertCircle,
    ChevronLeft,
    Calculator
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'

// --- Types ---

interface AccessPoint {
    id: string
    line: string
    station: string
    walkMinutes: string
    pax: string // Passengers per day
}

interface FormData {
    // Basic
    isVasRecommended: boolean
    propertyName: string

    // Access
    access: AccessPoint[]

    // Specs
    address: string
    propertyType: string
    rightsType: string
    structure: string
    yearBuilt: string
    totalUnits: string
    buildingArea: string
    landArea: string

    // Investment
    price: number // x 10000 yen
    yield: number // %

    // Income Plan
    assumedRent: number // monthly
    occupancyRate: number // %

    // Finance
    loanRate: number // %
    loanDuration: number // years

    // Memo
    memo: string
}

const INITIAL_DATA: FormData = {
    isVasRecommended: true,
    propertyName: '',
    access: [{ id: '1', line: '', station: '', walkMinutes: '', pax: '' }],
    address: '',
    propertyType: '',
    rightsType: 'ownership',
    structure: 'rc',
    yearBuilt: '',
    totalUnits: '',
    buildingArea: '',
    landArea: '',
    price: 5000,
    yield: 5.5,
    assumedRent: 0,
    occupancyRate: 95,
    loanRate: 1.8,
    loanDuration: 30,
    memo: ''
}

export default function VasFlowRegistrationPage() {
    const params = useParams()
    const id = params.id as string
    const [formData, setFormData] = useState<FormData>(INITIAL_DATA)
    const [activeSection, setActiveSection] = useState<string | null>(null)

    // --- Calculations ---
    const financialSummary = useMemo(() => {
        // Price in actual yen
        const priceYen = formData.price * 10000

        // Annual Potential Gross Income (based on Assumed Rent if filled, else Yield)
        // If user inputs yield, we can back-calculate rent or vice versa. 
        // For this demo, let's say Yield drives the "Surface Yield" display, 
        // but we might want to show calculated CF.

        // Simple CF Logic:
        // NOI = (Price * Yield) - OpsCost(approx 20% of rent for demo)
        // Loan Payment = PMT function approximation

        const annualIncome = priceYen * (formData.yield / 100)
        // const monthlyIncome = annualIncome / 12

        // Loan Calc
        const r = formData.loanRate / 100 / 12
        const n = formData.loanDuration * 12
        const loanAmount = priceYen // Assuming full loan for simple calc preview
        // PMT = P * r * (1 + r)^n / ((1 + r)^n - 1)
        const monthlyLoanPayment = (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
        const annualLoanPayment = monthlyLoanPayment * 12

        // CF
        const annualCf = annualIncome - annualLoanPayment
        const monthlyCf = annualCf / 12

        return {
            priceYen,
            annualIncome,
            monthlyCf,
            annualCf,
            monthlyLoanPayment,
            annualLoanPayment
        }
    }, [formData.price, formData.yield, formData.loanRate, formData.loanDuration])

    // --- Handlers ---

    const handleInputChange = (field: keyof FormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleAccessChange = (id: string, field: keyof AccessPoint, value: string) => {
        setFormData(prev => ({
            ...prev,
            access: prev.access.map(item => item.id === id ? { ...item, [field]: value } : item)
        }))
    }

    const addAccess = () => {
        setFormData(prev => ({
            ...prev,
            access: [...prev.access, {
                id: Math.random().toString(36).substr(2, 9),
                line: '',
                station: '',
                walkMinutes: '',
                pax: ''
            }]
        }))
    }

    const removeAccess = (id: string) => {
        if (formData.access.length <= 1) return
        setFormData(prev => ({
            ...prev,
            access: prev.access.filter(item => item.id !== id)
        }))
    }

    return (
        <div className="min-h-screen bg-slate-50/50 relative">
            {/* Read-only Overlay (Optional but effective) */}
            <div className="absolute inset-0 z-30 pointer-events-none group-active:pointer-events-auto" />
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 sticky top-0 z-40 shadow-sm">
                <div className="max-w-[1200px] mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
                            <ChevronLeft className="w-5 h-5 text-slate-500" />
                        </Button>
                        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <span className="bg-emerald-600 text-white text-xs px-2 py-1 rounded">RESULT</span>
                            計算結果の確認
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground hidden sm:inline-block">
                            最終保存: 数秒前 (自動保存)
                        </span>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            入力中
                        </Badge>
                    </div>
                </div>
            </header>

            <div className="max-w-[1200px] mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8 items-start">

                {/* --- Left Column: Form Content --- */}
                <div className="flex-1 space-y-10 w-full lg:min-w-0 pb-24">

                    {/* 01. Basic Info */}
                    <section className="space-y-4">
                        <SectionHeader number="01" icon={Building2} title="物件基本情報" description="物件の基本的な識別情報を入力します" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6 space-y-6">
                                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-lg border border-slate-100">
                                    <div className="space-y-1">
                                        <Label htmlFor="vas-rec" className="text-base font-semibold">VAS推奨物件</Label>
                                        <p className="text-xs text-muted-foreground">推奨物件としてハイライト表示されます</p>
                                    </div>
                                    <Switch
                                        id="vas-rec"
                                        checked={formData.isVasRecommended}
                                        onCheckedChange={(c) => handleInputChange('isVasRecommended', c)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-base font-semibold">
                                        物件名 <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        placeholder="例：グランドメゾン東京青山"
                                        className="h-12 text-lg"
                                        value={formData.propertyName}
                                        onChange={(e) => handleInputChange('propertyName', e.target.value)}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* 02. Access */}
                    <section className="space-y-4">
                        <SectionHeader number="02" icon={Train} title="立地・アクセス" description="最寄り駅情報を複数登録できます" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6 space-y-4">
                                {formData.access.map((acc, idx) => (
                                    <div key={acc.id} className="relative group">
                                        <div className="absolute -left-3 top-4 bottom-4 w-1 bg-slate-100 rounded-full group-hover:bg-blue-100 transition-colors" />
                                        <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-100 hover:border-blue-200 transition-colors space-y-4">
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-sm font-bold text-slate-700">アクセス {idx + 1}</h4>
                                                {formData.access.length > 1 && (
                                                    <Button variant="ghost" size="sm" onClick={() => removeAccess(acc.id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0">
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                                <div className="md:col-span-4 space-y-1.5">
                                                    <Label className="text-xs text-slate-500">沿線名</Label>
                                                    <Input
                                                        className="bg-white"
                                                        placeholder="例: JR山手線"
                                                        value={acc.line}
                                                        onChange={(e) => handleAccessChange(acc.id, 'line', e.target.value)}
                                                    />
                                                </div>
                                                <div className="md:col-span-4 space-y-1.5">
                                                    <Label className="text-xs text-slate-500">駅名</Label>
                                                    <Input
                                                        className="bg-white"
                                                        placeholder="例: 渋谷駅"
                                                        value={acc.station}
                                                        onChange={(e) => handleAccessChange(acc.id, 'station', e.target.value)}
                                                    />
                                                </div>
                                                <div className="md:col-span-2 space-y-1.5">
                                                    <Label className="text-xs text-slate-500">徒歩</Label>
                                                    <div className="relative">
                                                        <Input
                                                            className="bg-white pr-8 text-right"
                                                            placeholder="-"
                                                            value={acc.walkMinutes}
                                                            onChange={(e) => handleAccessChange(acc.id, 'walkMinutes', e.target.value)}
                                                        />
                                                        <span className="absolute right-3 top-2.5 text-xs text-slate-400">分</span>
                                                    </div>
                                                </div>
                                                <div className="md:col-span-2 space-y-1.5">
                                                    <Label className="text-xs text-slate-500">乗降客数</Label>
                                                    <div className="relative">
                                                        <Input
                                                            className="bg-white pr-8 text-right"
                                                            placeholder="-"
                                                            value={acc.pax}
                                                            onChange={(e) => handleAccessChange(acc.id, 'pax', e.target.value)}
                                                        />
                                                        <span className="absolute right-1 top-2.5 text-xs text-slate-400 transform scale-75 origin-right">人/日</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <Button variant="outline" className="w-full border-dashed border-slate-300 text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 py-6" onClick={addAccess}>
                                    <Plus className="w-4 h-4 mr-2" />
                                    アクセスを追加
                                </Button>
                            </CardContent>
                        </Card>
                    </section>

                    {/* 03. Specs */}
                    <section className="space-y-4">
                        <SectionHeader number="03" icon={MapPin} title="物件スペック" description="詳細な建物情報を入力します" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div className="md:col-span-2 space-y-2">
                                    <Label>所在地</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="住所を入力..."
                                            value={formData.address}
                                            onChange={(e) => handleInputChange('address', e.target.value)}
                                        />
                                        <Button variant="secondary" className="shrink-0">
                                            <MapPin className="w-4 h-4 mr-2" />
                                            Googleマップ検索
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>権利形態</Label>
                                    <Select
                                        value={formData.rightsType}
                                        onValueChange={(v) => handleInputChange('rightsType', v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ownership">所有権</SelectItem>
                                            <SelectItem value="lease">借地権</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>構造</Label>
                                    <Select
                                        value={formData.structure}
                                        onValueChange={(v) => handleInputChange('structure', v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="rc">RC (鉄筋コンクリート)</SelectItem>
                                            <SelectItem value="src">SRC</SelectItem>
                                            <SelectItem value="s">S造 (鉄骨)</SelectItem>
                                            <SelectItem value="wood">木造</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>築年数 (竣工年)</Label>
                                    <div className="relative">
                                        <Input
                                            className="pr-8"
                                            placeholder="1990"
                                            value={formData.yearBuilt}
                                            onChange={(e) => handleInputChange('yearBuilt', e.target.value)}
                                        />
                                        <span className="absolute right-3 top-2.5 text-xs text-slate-400">年</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>総戸数</Label>
                                    <div className="relative">
                                        <Input
                                            className="pr-8"
                                            placeholder="20"
                                            value={formData.totalUnits}
                                            onChange={(e) => handleInputChange('totalUnits', e.target.value)}
                                        />
                                        <span className="absolute right-3 top-2.5 text-xs text-slate-400">戸</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>土地面積</Label>
                                    <div className="relative">
                                        <Input
                                            className="pr-8"
                                            placeholder="150.5"
                                            value={formData.landArea}
                                            onChange={(e) => handleInputChange('landArea', e.target.value)}
                                        />
                                        <span className="absolute right-3 top-2.5 text-xs text-slate-400">㎡</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label>延床面積</Label>
                                    <div className="relative">
                                        <Input
                                            className="pr-8"
                                            placeholder="300.2"
                                            value={formData.buildingArea}
                                            onChange={(e) => handleInputChange('buildingArea', e.target.value)}
                                        />
                                        <span className="absolute right-3 top-2.5 text-xs text-slate-400">㎡</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* 04. Investment Conditions */}
                    <section className="space-y-4">
                        <SectionHeader number="04" icon={DollarSign} title="投資条件・収支" description="価格と想定利回りを設定します" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <Label className="text-base">物件価格</Label>
                                    <div className="relative">
                                        <Input
                                            type="number"
                                            className="text-2xl font-mono pl-4 pr-12 h-14"
                                            value={formData.price}
                                            onChange={(e) => handleInputChange('price', Number(e.target.value))}
                                        />
                                        <span className="absolute right-4 top-4 text-sm font-bold text-slate-500">万円</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">※ 仲介手数料等の諸経費は別途計算されます</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="flex justify-between items-end">
                                        <Label className="text-base">表面利回り</Label>
                                        <span className="text-2xl font-bold font-mono text-blue-600">{formData.yield.toFixed(1)}%</span>
                                    </div>
                                    <Slider
                                        value={[formData.yield]}
                                        min={1}
                                        max={20}
                                        step={0.1}
                                        onValueChange={(val) => handleInputChange('yield', val[0])}
                                    />
                                    <div className="flex justify-between text-xs text-slate-400">
                                        <span>1%</span>
                                        <span>20%</span>
                                    </div>
                                </div>

                                <div className="md:col-span-2 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <Label>想定年間家賃収入</Label>
                                        <div className="relative">
                                            <Input
                                                className="bg-slate-50 font-mono"
                                                value={financialSummary.annualIncome.toLocaleString()}
                                                readOnly
                                            />
                                            <span className="absolute right-3 top-2.5 text-xs text-slate-500">円/年</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">※ 表面利回りから自動計算中</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>想定稼働率</Label>
                                        <div className="flex items-center gap-4">
                                            <Slider
                                                className="flex-1"
                                                value={[formData.occupancyRate]}
                                                min={50}
                                                max={100}
                                                step={1}
                                                onValueChange={(val) => handleInputChange('occupancyRate', val[0])}
                                            />
                                            <span className="w-12 text-right font-mono font-bold">{formData.occupancyRate}%</span>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* 05. Financing */}
                    <section className="space-y-4">
                        <SectionHeader number="05" icon={Calculator} title="資金調達" description="シミュレーション用のローン条件" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end">
                                        <Label>借入金利</Label>
                                        <span className="text-xl font-bold font-mono text-slate-700">{formData.loanRate}%</span>
                                    </div>
                                    <Slider
                                        value={[formData.loanRate]}
                                        min={0}
                                        max={5}
                                        step={0.05}
                                        onValueChange={(val) => handleInputChange('loanRate', val[0])}
                                    />
                                </div>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end">
                                        <Label>借入期間</Label>
                                        <span className="text-xl font-bold font-mono text-slate-700">{formData.loanDuration}年</span>
                                    </div>
                                    <Slider
                                        value={[formData.loanDuration]}
                                        min={1}
                                        max={50}
                                        step={1}
                                        onValueChange={(val) => handleInputChange('loanDuration', val[0])}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* 06. Memo */}
                    <section className="space-y-4">
                        <SectionHeader number="06" icon={FileText} title="メモ" description="その他特記事項" />
                        <Card className="border-slate-200 shadow-sm">
                            <CardContent className="p-6">
                                <Textarea
                                    placeholder="物件の特徴や懸念点など、自由に記述してください。"
                                    className="min-h-[120px] resize-y text-base"
                                    value={formData.memo}
                                    onChange={(e) => handleInputChange('memo', e.target.value)}
                                />
                            </CardContent>
                        </Card>
                    </section>

                </div>

                {/* --- Right Column: Sticky Summary --- */}
                <div className="lg:w-[360px] shrink-0 print:hidden hidden lg:block">
                    <div className="sticky top-24 space-y-4">
                        <Card className="bg-slate-900 text-white shadow-xl border-slate-800 overflow-hidden">
                            <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-400" />
                            <CardHeader className="pb-4 border-b border-slate-800">
                                <CardTitle className="flex items-center gap-2 text-slate-300 text-sm font-medium">
                                    <Calculator className="w-4 h-4" />
                                    リアルタイム収支プレビュー
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                {/* Yield */}
                                <div>
                                    <p className="text-xs text-slate-400 mb-1">表面利回り</p>
                                    <div className="text-4xl font-bold font-mono text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 inline-block">
                                        {formData.yield.toFixed(2)}<span className="text-xl text-green-500/80 ml-1">%</span>
                                    </div>
                                </div>

                                {/* CF */}
                                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 space-y-2">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-xs text-slate-400">想定CF (年)</span>
                                        <span className={`text-xl font-bold font-mono ${financialSummary.annualCf >= 0 ? 'text-white' : 'text-red-400'}`}>
                                            {financialSummary.annualCf.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                        </span>
                                    </div>
                                    <Separator className="bg-slate-700" />
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-xs text-slate-400">想定CF (月)</span>
                                        <span className={`text-lg font-mono ${financialSummary.monthlyCf >= 0 ? 'text-blue-300' : 'text-red-300'}`}>
                                            {financialSummary.monthlyCf.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                        </span>
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="space-y-2 text-xs text-slate-400 pt-2">
                                    <div className="flex justify-between">
                                        <span>物件価格</span>
                                        <span>{formData.price.toLocaleString()} 万円</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>満室想定年収</span>
                                        <span>{(financialSummary.annualIncome / 10000).toFixed(1)} 万円</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>返済(年)</span>
                                        <span>{(financialSummary.annualLoanPayment / 10000).toFixed(1)} 万円</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 flex items-start gap-2">
                            <InfoIcon className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                            <p className="text-xs text-blue-800 leading-relaxed">
                                このプレビューは概算です。詳細な収支シミュレーションは登録後に編集・確認できます。
                            </p>
                        </div>
                    </div>
                </div>

            </div>

            {/* --- Sticky Footer --- */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-200 p-4 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="max-w-[1200px] mx-auto flex items-center justify-between">
                    <Button variant="outline" size="lg" className="text-slate-600 hover:text-slate-900 gap-2" onClick={() => window.history.back()}>
                        <ChevronLeft className="w-4 h-4" />
                        戻る
                    </Button>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-500 hidden sm:inline">
                            必須項目を入力すると登録できます
                        </span>
                        <Button size="lg" className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-10 shadow-lg shadow-slate-200" onClick={() => window.history.back()}>
                            一覧に戻る
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function SectionHeader({ number, icon: Icon, title, description }: { number: string, icon: any, title: string, description?: string }) {
    return (
        <div className="flex items-start gap-3 mb-2">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold font-mono shrink-0 mt-0.5 shadow-sm">
                {number}
            </span>
            <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    {title}
                    <Icon className="w-5 h-5 text-slate-400" />
                </h2>
                {description && <p className="text-sm text-slate-500">{description}</p>}
            </div>
        </div>
    )
}

function InfoIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
        </svg>
    )
}
