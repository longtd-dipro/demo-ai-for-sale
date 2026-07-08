'use client'

import { useState, useMemo, useEffect } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useParams } from 'next/navigation'
import {
    ChevronLeft,
    Save,
    RotateCcw,
    Building2,
    DollarSign,
    TrendingUp,
    Calculator,
    Info,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    MapPin,
    Calendar,
    Settings2,
    PieChart,
    Layers,
    ChevronDown,
    ChevronUp,
    ArrowRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

// --- Types ---

interface FormData {
    propertyName: string
    address: string
    price: number
    yield: number
    occupancyRate: number
    expenses: number // Annual expenses as % of rent
    loanAmount: number // % of price
    loanRate: number // %
    loanDuration: number // years
    selfCapital: number
}

const INITIAL_DATA: FormData = {
    propertyName: '',
    address: '',
    price: 5000, // 5000万円
    yield: 5.5,
    occupancyRate: 95,
    expenses: 20,
    loanAmount: 90,
    loanRate: 1.8,
    loanDuration: 30,
    selfCapital: 500
}

export default function VasFlowOzRegistrationPage() {
    const params = useParams()
    const id = params.id as string
    const [formData, setFormData] = useState<FormData>(INITIAL_DATA)
    const [isCalculating, setIsCalculating] = useState(false)
    const [simMode, setSimMode] = useState({
        priceDelta: 0,
        rateDelta: 0,
        capitalDelta: 0
    })

    // Simulate Calculation Delay
    useEffect(() => {
        setIsCalculating(true)
        const timer = setTimeout(() => setIsCalculating(false), 300)
        return () => clearTimeout(timer)
    }, [formData, simMode])

    // --- Financial Logic ---

    const calculateResults = (data: FormData, sim = { priceDelta: 0, rateDelta: 0, capitalDelta: 0 }) => {
        const adjustedPrice = (data.price + sim.priceDelta) * 10000
        const adjustedCapital = (data.selfCapital + sim.capitalDelta) * 10000
        const adjustedRate = data.loanRate + sim.rateDelta

        const annualRent = adjustedPrice * (data.yield / 100)
        const netOperatingIncome = annualRent * (data.occupancyRate / 100) * (1 - data.expenses / 100)

        // Loan Payment Calc
        const loanPrincipal = adjustedPrice - adjustedCapital
        const r = adjustedRate / 100 / 12
        const n = data.loanDuration * 12
        const monthlyLoanPayment = loanPrincipal > 0
            ? (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
            : 0
        const annualLoanPayment = monthlyLoanPayment * 12

        const annualCf = netOperatingIncome - annualLoanPayment
        const monthlyCf = annualCf / 12
        const ccr = adjustedCapital > 0 ? (annualCf / adjustedCapital) * 100 : 0

        return {
            price: adjustedPrice,
            annualRent,
            noi: netOperatingIncome,
            annualLoanPayment,
            annualCf,
            monthlyCf,
            ccr,
            yield: data.yield
        }
    }

    const baseResults = useMemo(() => calculateResults(formData), [formData])
    const simResults = useMemo(() => calculateResults(formData, simMode), [formData, simMode])

    const handleInputChange = (field: keyof FormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleSimChange = (field: keyof typeof simMode, value: number) => {
        setSimMode(prev => ({ ...prev, [field]: value }))
    }

    return (
        <TooltipProvider>
            <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
                {/* Fixed Control Bar */}
                <header className="bg-white border-b sticky top-0 z-50 h-16 shadow-sm">
                    <div className="max-w-[1800px] mx-auto h-full px-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
                                <ChevronLeft className="w-5 h-5" />
                            </Button>
                            <div className="flex flex-col">
                                <h1 className="text-lg font-bold text-slate-900 leading-none">VAS FLOW OZ - 結果</h1>
                                <span className="text-xs text-slate-500 font-medium mt-1">Investment Simulation Result - ID: {id}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" className="gap-2">
                                <RotateCcw className="w-4 h-4" />
                                リセット
                            </Button>
                            <Button variant="outline" className="gap-2 border-slate-300">
                                <Save className="w-4 h-4" />
                                計算条件を保存
                            </Button>
                            <Button
                                className="h-12 px-10 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
                                onClick={() => window.history.back()}
                            >
                                一覧に戻る
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 max-w-[1800px] mx-auto w-full p-6 grid grid-cols-12 gap-6 items-start">

                    {/* --- COLUMN 1: INPUT --- */}
                    <div className="col-span-3 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto pr-2 custom-scrollbar">
                        <div className="flex items-center gap-2 px-2 mb-2">
                            <Settings2 className="w-4 h-4 text-slate-400" />
                            <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider">ASSUMPTIONS（前提条件）</h2>
                        </div>

                        <Accordion type="multiple" defaultValue={["item-1", "item-2", "item-3"]} className="space-y-4">
                            <AccordionItem value="item-1" className="border rounded-xl bg-white shadow-sm overflow-hidden border-slate-200">
                                <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50">
                                    <div className="flex items-center gap-3">
                                        <Building2 className="w-5 h-5 text-blue-500" />
                                        <span className="font-bold text-slate-700">物件情報</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-5 pb-5 pt-2 space-y-5">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-semibold text-slate-500 uppercase tracking-tighter">物件名</Label>
                                        <Input
                                            placeholder="例：OZタワーレジデンス"
                                            value={formData.propertyName}
                                            onChange={(e) => handleInputChange('propertyName', e.target.value)}
                                            className="bg-slate-50/50 border-slate-200 focus:bg-white transition-colors h-11"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-semibold text-slate-500 uppercase tracking-tighter">所在地</Label>
                                        <div className="relative">
                                            <Input
                                                placeholder="住所を入力"
                                                className="bg-slate-50/50 pr-10 h-11"
                                                value={formData.address}
                                                onChange={(e) => handleInputChange('address', e.target.value)}
                                            />
                                            <MapPin className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
                                        </div>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-2" className="border rounded-xl bg-white shadow-sm overflow-hidden border-slate-200">
                                <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50">
                                    <div className="flex items-center gap-3">
                                        <DollarSign className="w-5 h-5 text-emerald-500" />
                                        <span className="font-bold text-slate-700">投資条件</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-5 pb-5 pt-2 space-y-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">物件価格</Label>
                                            <span className="text-sm font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">{formData.price.toLocaleString()}万円</span>
                                        </div>
                                        <Input
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => handleInputChange('price', Number(e.target.value))}
                                            className="h-10 text-right bg-slate-50 focus:bg-white"
                                        />
                                        <p className="text-[10px] text-slate-400 leading-tight italic">※ 修正すると即座に収支が再計算されます</p>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">表面利回り</Label>
                                            <span className="text-sm font-mono font-bold text-blue-600">{formData.yield.toFixed(1)}%</span>
                                        </div>
                                        <Slider
                                            value={[formData.yield]}
                                            min={1} max={15} step={0.1}
                                            onValueChange={(v) => handleInputChange('yield', v[0])}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">自己資金</Label>
                                            <span className="text-sm font-mono font-bold text-slate-700">{formData.selfCapital}万円</span>
                                        </div>
                                        <Slider
                                            value={[formData.selfCapital]}
                                            min={0} max={2000} step={50}
                                            onValueChange={(v) => handleInputChange('selfCapital', v[0])}
                                        />
                                    </div>
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-3" className="border rounded-xl bg-white shadow-sm overflow-hidden border-slate-200">
                                <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-slate-50/50">
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-amber-500" />
                                        <span className="font-bold text-slate-700">資金調達</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-5 pb-5 pt-2 space-y-6">
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">借入金利</Label>
                                            <span className="text-sm font-mono font-bold text-slate-700">{formData.loanRate}%</span>
                                        </div>
                                        <Slider
                                            value={[formData.loanRate]}
                                            min={0} max={5} step={0.05}
                                            onValueChange={(v) => handleInputChange('loanRate', v[0])}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">借入期間</Label>
                                            <span className="text-sm font-mono font-bold text-slate-700">{formData.loanDuration}年</span>
                                        </div>
                                        <Slider
                                            value={[formData.loanDuration]}
                                            min={1} max={50} step={1}
                                            onValueChange={(v) => handleInputChange('loanDuration', v[0])}
                                        />
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>

                    {/* --- COLUMN 2: PREVIEW --- */}
                    <div className="col-span-6 space-y-6">
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-blue-500" />
                                <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider">RESULT SUMMARY（結果サマリー）</h2>
                            </div>
                            <Badge variant="outline" className="text-[10px] font-bold py-0.5 border-blue-200 text-blue-600 bg-blue-50/50">REAL-TIME SYNCED</Badge>
                        </div>

                        {/* Top KPIs */}
                        <div className="grid grid-cols-3 gap-4">
                            <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">表面利回り</span>
                                            <span className="text-[10px] text-slate-400 font-medium tracking-tight">物件自体の収益力</span>
                                        </div>
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger><Info className="w-3.5 h-3.5 text-slate-300" /></TooltipTrigger>
                                                <TooltipContent className="bg-slate-800 text-white border-0 text-[11px] p-2 max-w-[200px]">
                                                    物件の購入価格に対する年間家賃収入の割合です。
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                        {isCalculating ? (
                                            <Skeleton className="h-10 w-20 bg-slate-100" />
                                        ) : (
                                            <>
                                                <span className="text-4xl font-black font-mono tracking-tighter text-slate-900">{baseResults.yield.toFixed(1)}</span>
                                                <span className="text-xl font-bold text-slate-400">%</span>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                                <div className="h-1 bg-blue-500/20" />
                            </Card>

                            <Card className="bg-slate-900 border-0 shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-3">
                                    <Badge className="bg-emerald-500 text-white text-[9px] px-1.5 py-0 shadow-sm border-0">BEST VALUE</Badge>
                                </div>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">年間 Cash Flow</span>
                                            <span className="text-[10px] text-slate-500 font-bold tracking-tight">毎年手元に残るお金</span>
                                        </div>
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                        {isCalculating ? (
                                            <Skeleton className="h-10 w-28 bg-slate-800" />
                                        ) : (
                                            <>
                                                <span className="text-4xl font-black font-mono tracking-tighter text-white">
                                                    {Math.round(baseResults.annualCf / 10000).toLocaleString()}
                                                </span>
                                                <span className="text-xl font-bold text-slate-500">万円</span>
                                            </>
                                        )}
                                    </div>
                                    <div className="mt-3 flex items-center gap-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">月額目安: {isCalculating ? '---' : Math.round(baseResults.monthlyCf).toLocaleString()}円</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">投資利回り (CCR)</span>
                                            <span className="text-[10px] text-slate-400 font-medium tracking-tight">自己資金の回収効率</span>
                                        </div>
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                        {isCalculating ? (
                                            <Skeleton className="h-10 w-20 bg-slate-100" />
                                        ) : (
                                            <>
                                                <span className="text-4xl font-black font-mono tracking-tighter text-emerald-600">{baseResults.ccr.toFixed(1)}</span>
                                                <span className="text-xl font-bold text-emerald-300">%</span>
                                            </>
                                        )}
                                    </div>
                                </CardContent>
                                <div className="h-1 bg-emerald-500/20" />
                            </Card>
                        </div>

                        {/* Breakdown */}
                        <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                            <CardHeader className="bg-slate-50/50 border-b py-4">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                        <PieChart className="w-4 h-4 text-blue-500" />
                                        年間収支内訳
                                    </CardTitle>
                                    <span className="text-[10px] font-bold text-slate-400 bg-white border px-2 py-0.5 rounded shadow-sm">YEARLY ESTIMATE</span>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-slate-100">
                                    {/* Income Group */}
                                    <div className="p-5 bg-emerald-50/20">
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="text-xs font-bold text-emerald-700 uppercase flex items-center gap-1.5">
                                                <ArrowUpRight className="w-3.5 h-3.5" />
                                                収入（総収入）
                                            </h4>
                                            <span className="text-sm font-mono font-bold text-emerald-600">
                                                + {Math.round(baseResults.annualRent / 10000).toLocaleString()} 万円
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs text-slate-500">
                                                <span>想定満室賃料</span>
                                                <span className="font-mono tracking-tighter">{(baseResults.annualRent / 10000).toFixed(1)} 万円</span>
                                            </div>
                                            <div className="flex justify-between text-xs text-slate-400 italic">
                                                <span>空室損失 ({100 - formData.occupancyRate}%)</span>
                                                <span className="font-mono tracking-tighter">- {((baseResults.annualRent * (1 - formData.occupancyRate / 100)) / 10000).toFixed(1)} 万円</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expenses Group */}
                                    <div className="p-5">
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                                                <ArrowDownRight className="w-3.5 h-3.5 text-red-400" />
                                                支出（運営費・ローン）
                                            </h4>
                                            <span className="text-sm font-mono font-bold text-slate-600">
                                                - {Math.round((baseResults.annualRent * (formData.expenses / 100) + baseResults.annualLoanPayment) / 10000).toLocaleString()} 万円
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs text-slate-500">
                                                <span>運営諸経費 ({formData.expenses}%)</span>
                                                <span className="font-mono tracking-tighter">- {(baseResults.annualRent * (formData.expenses / 100) / 10000).toFixed(1)} 万円</span>
                                            </div>
                                            <div className="flex justify-between text-xs text-slate-500">
                                                <span>ローン年間返済額</span>
                                                <span className="font-mono tracking-tighter text-red-500">- {(baseResults.annualLoanPayment / 10000).toFixed(1)} 万円</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Net Footer */}
                                    <div className="p-5 bg-slate-900 text-white">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-1 tracking-widest">NET CASH FLOW</h4>
                                                <p className="text-[10px] text-slate-500">全ての支出を引いた後の手元に残る金額</p>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-black font-mono tracking-tighter text-emerald-400">
                                                    {(baseResults.annualCf / 10000).toFixed(1)} 万円
                                                </div>
                                                <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">ROI: {baseResults.ccr.toFixed(1)}%</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* --- COLUMN 3: SIMULATION --- */}
                    <div className="col-span-3 space-y-6">
                        <div className="flex items-center gap-2 px-2">
                            <Layers className="w-4 h-4 text-purple-500" />
                            <h2 className="text-sm font-bold text-slate-600 uppercase tracking-wider">SIMULATION（もしもの比較）</h2>
                        </div>

                        <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                            <div className="p-4 bg-purple-50 border-b border-purple-100">
                                <p className="text-[11px] font-bold text-purple-700 leading-tight">
                                    「もし金利が上がったら？」「価格を交渉できたら？」を視覚化します。
                                </p>
                            </div>
                            <CardContent className="p-6 space-y-8">
                                {/* Price Negotiation */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <Label className="text-xs font-bold text-slate-500 uppercase">物件価格 交渉</Label>
                                        <Badge className={`font-mono text-[10px] ${simMode.priceDelta < 0 ? 'bg-emerald-100 text-emerald-700' : simMode.priceDelta > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-400'}`}>
                                            {simMode.priceDelta > 0 ? '+' : ''}{simMode.priceDelta} 万円
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="outline" size="sm" className="h-7 w-7 p-0 rounded-full"
                                            onClick={() => handleSimChange('priceDelta', simMode.priceDelta - 100)}
                                        >-</Button>
                                        <Slider
                                            className="flex-1"
                                            value={[simMode.priceDelta]} min={-500} max={500} step={10}
                                            onValueChange={(v) => handleSimChange('priceDelta', v[0])}
                                        />
                                        <Button
                                            variant="outline" size="sm" className="h-7 w-7 p-0 rounded-full"
                                            onClick={() => handleSimChange('priceDelta', simMode.priceDelta + 100)}
                                        >+</Button>
                                    </div>
                                    <div className="flex justify-between px-1">
                                        <button className="text-[9px] font-bold text-slate-400 hover:text-blue-500 transition-colors" onClick={() => handleSimChange('priceDelta', -200)}>-200万</button>
                                        <button className="text-[9px] font-bold text-slate-400 hover:text-blue-500 transition-colors" onClick={() => handleSimChange('priceDelta', 0)}>リセット</button>
                                        <button className="text-[9px] font-bold text-slate-400 hover:text-blue-500 transition-colors" onClick={() => handleSimChange('priceDelta', 200)}>+200万</button>
                                    </div>
                                </div>

                                {/* Interest Rate Risk */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <div className="flex flex-col">
                                            <Label className="text-xs font-bold text-slate-500 uppercase">将来の金利変動</Label>
                                            <span className="text-[9px] text-slate-400 font-bold">金利が1%上がると…</span>
                                        </div>
                                        <Badge className={`font-mono text-[10px] border-0 px-2 py-0.5 ${simMode.rateDelta > 0 ? 'bg-red-50 text-red-600' : simMode.rateDelta < 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                                            {simMode.rateDelta > 0 ? '+' : ''}{simMode.rateDelta.toFixed(2)} %
                                        </Badge>
                                    </div>
                                    <Slider
                                        value={[simMode.rateDelta]} min={-1} max={2} step={0.01}
                                        onValueChange={(v) => handleSimChange('rateDelta', v[0])}
                                    />
                                    <div className="grid grid-cols-3 gap-2">
                                        <Button variant="ghost" size="sm" className="h-7 text-[9px] border font-bold bg-white hover:bg-slate-50" onClick={() => handleSimChange('rateDelta', 0.5)}>+0.5%</Button>
                                        <Button variant="ghost" size="sm" className="h-7 text-[9px] border font-bold bg-white hover:bg-slate-50" onClick={() => handleSimChange('rateDelta', 1.0)}>+1.0%</Button>
                                        <Button variant="ghost" size="sm" className="h-7 text-[9px] border font-bold bg-white hover:bg-slate-50" onClick={() => handleSimChange('rateDelta', 1.5)}>+1.5%</Button>
                                    </div>
                                </div>

                                <Separator className="bg-slate-100" />

                                {/* Comparison Impact */}
                                <div className="space-y-4 pt-2">
                                    <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                                        <Calculator className="w-3 h-3" />
                                        シミュレーション影響度
                                    </h4>

                                    <div className="space-y-3">
                                        {/* CF Impact */}
                                        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">CF変動量</p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-black font-mono">
                                                        {Math.round((simResults.annualCf - baseResults.annualCf) / 10000).toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-slate-400">万円/年</span>
                                                </div>
                                            </div>
                                            <div className={`p-1.5 rounded-full ${simResults.annualCf >= baseResults.annualCf ? 'bg-emerald-100' : 'bg-red-100'}`}>
                                                {simResults.annualCf >= baseResults.annualCf ? <ArrowUpRight className="w-4 h-4 text-emerald-600" /> : <ArrowDownRight className="w-4 h-4 text-red-600" />}
                                            </div>
                                        </div>

                                        {/* Result Comparison */}
                                        <div className="space-y-1.5 px-1 py-1">
                                            <div className="flex justify-between text-[10px]">
                                                <span className="text-slate-400 font-bold uppercase">ベース シナリオ</span>
                                                <span className="font-mono text-slate-600">{(baseResults.annualCf / 10000).toFixed(1)} 万円</span>
                                            </div>
                                            <div className="flex justify-between text-[11px] items-center">
                                                <span className="text-purple-600 font-black uppercase tracking-tighter">シミュレーション後</span>
                                                <div className="flex items-center gap-1.5">
                                                    <ArrowRight className="w-3 h-3 text-slate-300" />
                                                    <span className={`font-mono font-black text-sm ${simResults.annualCf >= baseResults.annualCf ? 'text-emerald-600' : 'text-red-600'}`}>
                                                        {(simResults.annualCf / 10000).toFixed(1)} 万円
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="bg-white/50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                                <Info className="w-4 h-4 text-blue-500" />
                            </div>
                            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                                シミュレーション条件を保存すると、一覧ページから異なるシナリオを比較できるようになります。
                            </p>
                        </div>
                    </div>
                </main>
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
        </TooltipProvider>
    )
}
