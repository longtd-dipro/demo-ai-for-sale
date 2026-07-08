'use client'

import { useState, useMemo, useEffect } from 'react'
import { useParams } from 'next/navigation'
import {
    ChevronLeft,
    Save,
    RotateCcw,
    Zap,
    Building2,
    DollarSign,
    TrendingUp,
    Calculator,
    Info,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    Target,
    HelpCircle,
    ArrowRight,
    Search,
    Printer,
    FileText
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Skeleton } from '@/components/ui/skeleton'

// --- Types ---

interface FastFormData {
    price: number // in 10k yen
    annualRent: number // in 10k yen
    loanDuration: number // years
    loanRate: number // %
    selfCapital: number // in 10k yen
    propertyName: string
    structure: string
    builtYear: string
}

const INITIAL_FAST_DATA: FastFormData = {
    price: 0,
    annualRent: 0,
    loanDuration: 35,
    loanRate: 1.5,
    selfCapital: 500,
    propertyName: '',
    structure: '',
    builtYear: ''
}

export default function VasFlowFastRegistrationPage() {
    const params = useParams()
    const id = params.id as string
    const [formData, setFormData] = useState<FastFormData>(INITIAL_FAST_DATA)
    const [isCalculating, setIsCalculating] = useState(false)

    // Simulate Calculation Delay
    useEffect(() => {
        if (formData.price > 0 && formData.annualRent > 0) {
            setIsCalculating(true)
            const timer = setTimeout(() => setIsCalculating(false), 200)
            return () => clearTimeout(timer)
        }
    }, [formData.price, formData.annualRent, formData.loanRate, formData.loanDuration, formData.selfCapital])

    const handleInputChange = (field: keyof FastFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    // --- Financial Logic ---
    const results = useMemo(() => {
        if (!formData.price || !formData.annualRent) return null

        const price = formData.price * 10000
        const rent = formData.annualRent * 10000
        const capital = formData.selfCapital * 10000

        const surfaceYield = (rent / price) * 100
        const expenses = rent * 0.2 // Simplified 20% expenses
        const noi = rent - expenses

        // Loan
        const loanPrincipal = price - capital
        const r = formData.loanRate / 100 / 12
        const n = formData.loanDuration * 12
        const monthlyPayment = loanPrincipal > 0
            ? (loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
            : 0
        const annualPayment = monthlyPayment * 12

        const annualCf = noi - annualPayment
        const monthlyCf = annualCf / 12
        const ccr = capital > 0 ? (annualCf / capital) * 100 : 0

        // Purchase costs (simplified)
        const purchaseCost = price * 0.07 // 7%

        return {
            surfaceYield,
            annualCf,
            monthlyCf,
            ccr,
            annualPayment,
            purchaseCost,
            noi
        }
    }, [formData])

    const isFormValid = formData.price > 0 && formData.annualRent > 0 && formData.loanRate >= 0 && formData.loanDuration > 0

    return (
        <TooltipProvider>
            <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100">
                {/* Header */}
                <header className="bg-white border-b sticky top-0 z-50 h-16 shadow-sm">
                    <div className="max-w-[1400px] mx-auto h-full px-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" onClick={() => window.history.back()} className="rounded-full">
                                <ChevronLeft className="w-5 h-5" />
                            </Button>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-100">
                                    <Zap className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex flex-col">
                                    <h1 className="text-lg font-black text-slate-900 leading-none flex items-center gap-2">
                                        VAS FLOW <span className="text-orange-500">FAST</span> - 編集
                                    </h1>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">High-Speed Simulation Edit - ID: {id}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="ghost" className="gap-2 text-slate-400 hover:text-slate-600">
                                <Printer className="w-4 h-4" />
                                印刷
                            </Button>
                            <Button variant="outline" className="gap-2 text-slate-500 rounded-lg">
                                <RotateCcw className="w-4 h-4" />
                                リセット
                            </Button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 max-w-[1400px] mx-auto w-full p-6 grid grid-cols-12 gap-8 items-start">

                    {/* --- COLUMN 1: INPUT --- */}
                    <div className="col-span-12 lg:col-span-5 space-y-6">
                        <div className="flex items-center gap-2 px-1">
                            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
                            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">最低限の入力項目</h2>
                        </div>

                        <Card className="border-0 shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden bg-white">
                            <CardContent className="p-8 space-y-8">
                                {/* Required Section */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-2 space-y-3">
                                        <div className="flex justify-between">
                                            <Label className="text-xs font-black text-slate-400 uppercase flex items-center gap-2">
                                                物件価格 <Badge className="bg-orange-50 text-orange-500 border-orange-100 text-[9px] px-1.5 py-0">必須</Badge>
                                            </Label>
                                            <span className="text-[10px] font-bold text-slate-300 italic">例: 5,000万円</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="relative flex-1 group">
                                                <Input
                                                    type="number"
                                                    placeholder="0"
                                                    value={formData.price || ''}
                                                    onChange={(e) => handleInputChange('price', Number(e.target.value))}
                                                    className="h-14 text-xl font-mono font-black border-2 border-slate-100 focus:border-orange-200 focus:ring-0 transition-all rounded-xl pr-12 group-hover:border-slate-200 bg-slate-50 focus:bg-white"
                                                />
                                                <span className="absolute right-4 top-4 text-sm font-bold text-slate-400">万円</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-span-2 space-y-3">
                                        <div className="flex justify-between">
                                            <Label className="text-xs font-black text-slate-400 uppercase flex items-center gap-2">
                                                年間想定賃料収入 <Badge className="bg-orange-50 text-orange-500 border-orange-100 text-[9px] px-1.5 py-0">必須</Badge>
                                            </Label>
                                        </div>
                                        <div className="relative group">
                                            <Input
                                                type="number"
                                                placeholder="0"
                                                value={formData.annualRent || ''}
                                                onChange={(e) => handleInputChange('annualRent', Number(e.target.value))}
                                                className="h-14 text-xl font-mono font-black border-2 border-slate-100 focus:border-orange-200 focus:ring-0 transition-all rounded-xl pr-12 group-hover:border-slate-200 bg-slate-50 focus:bg-white"
                                            />
                                            <span className="absolute right-4 top-4 text-sm font-bold text-slate-400">万円 / 年</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-xs font-black text-slate-400 uppercase">自己資金額</Label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                value={formData.selfCapital}
                                                onChange={(e) => handleInputChange('selfCapital', Number(e.target.value))}
                                                className="h-12 font-mono font-bold bg-slate-50 border-2 border-slate-100 rounded-xl pr-12"
                                            />
                                            <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">万円</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-xs font-black text-slate-400 uppercase">借入金利</Label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                value={formData.loanRate}
                                                onChange={(e) => handleInputChange('loanRate', Number(e.target.value))}
                                                className="h-12 font-mono font-bold bg-slate-50 border-2 border-slate-100 rounded-xl pr-8"
                                            />
                                            <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">%</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-xs font-black text-slate-400 uppercase">借入期間</Label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                value={formData.loanDuration}
                                                onChange={(e) => handleInputChange('loanDuration', Number(e.target.value))}
                                                className="h-12 font-mono font-bold bg-slate-50 border-2 border-slate-100 rounded-xl pr-10"
                                            />
                                            <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">年</span>
                                        </div>
                                    </div>
                                </div>

                                <Accordion type="single" collapsible className="w-full border-t border-dashed pt-4">
                                    <AccordionItem value="optional" className="border-0">
                                        <AccordionTrigger className="hover:no-underline py-2 text-slate-400 hover:text-slate-600 transition-colors">
                                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tight">
                                                <Search className="w-3.5 h-3.5" />
                                                詳細条件（任意・保存用）
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="pt-4 space-y-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-slate-400 uppercase">物件名</Label>
                                                <Input
                                                    placeholder="例: グリーンレジデンス"
                                                    className="bg-slate-50 border-slate-100 h-10"
                                                    value={formData.propertyName}
                                                    onChange={(e) => handleInputChange('propertyName', e.target.value)}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-400 uppercase">構造</Label>
                                                    <Input placeholder="RC, 木造 etc" className="bg-slate-50 border-slate-100 h-10" />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-400 uppercase">建築年月</Label>
                                                    <Input type="month" className="bg-slate-50 border-slate-100 h-10" />
                                                </div>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                </Accordion>
                            </CardContent>
                        </Card>

                        <div className="bg-blue-50/50 rounded-2xl p-5 flex gap-4 border border-blue-100 text-blue-700">
                            <Info className="w-5 h-5 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-xs font-black uppercase tracking-tight">FAST Simulation Logic</p>
                                <p className="text-[11px] leading-relaxed font-medium">
                                    運営費は一律「賃料の20%」として簡易計算しています。より詳細な条件を反映したい場合は
                                    <span className="font-black underline mx-1 cursor-pointer hover:text-blue-900 transition-colors">OZダッシュボード</span>
                                    をご利用ください。
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* --- COLUMN 2: PREVIEW --- */}
                    <div className="col-span-12 lg:col-span-7 space-y-6">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <Target className="w-4 h-4 text-slate-400" />
                                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">即時シミュレーション結果</h2>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <Clock className="w-3 h-3" />
                                REAL-TIME CALCULATED
                            </div>
                        </div>

                        {results ? (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                {/* Hero KPIs */}
                                <div className="grid grid-cols-2 gap-4">
                                    <Card className="border-0 shadow-lg shadow-blue-900/5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl overflow-hidden relative group">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <Calculator className="w-16 h-16" />
                                        </div>
                                        <CardContent className="p-8">
                                            <p className="text-[11px] font-bold text-blue-200 uppercase tracking-widest mb-1">表面利回り</p>
                                            <div className="flex items-baseline gap-1">
                                                {isCalculating ? (
                                                    <Skeleton className="h-10 w-24 bg-white/20" />
                                                ) : (
                                                    <>
                                                        <span className="text-5xl font-black font-mono tracking-tighter">{results.surfaceYield.toFixed(1)}</span>
                                                        <span className="text-2xl font-bold opacity-60">%</span>
                                                    </>
                                                )}
                                            </div>
                                            <p className="mt-4 text-xs font-medium text-blue-100/80 leading-relaxed italic">
                                                「物件価格に対する収益力の高さ」
                                            </p>
                                        </CardContent>
                                    </Card>

                                    <Card className="border-0 shadow-lg shadow-emerald-900/5 bg-emerald-500 text-white rounded-3xl overflow-hidden relative">
                                        <CardContent className="p-8">
                                            <p className="text-[11px] font-bold text-emerald-100 uppercase tracking-widest mb-1">CF（年間）</p>
                                            <div className="flex items-baseline gap-1">
                                                {isCalculating ? (
                                                    <Skeleton className="h-10 w-32 bg-white/20" />
                                                ) : (
                                                    <>
                                                        <span className="text-5xl font-black font-mono tracking-tighter">
                                                            {(results.annualCf / 10000).toFixed(1)}
                                                        </span>
                                                        <span className="text-2xl font-bold opacity-60">万円</span>
                                                    </>
                                                )}
                                            </div>
                                            <div className="mt-4 flex items-center justify-between">
                                                <div className="bg-emerald-600/50 px-3 py-1 rounded-lg">
                                                    <span className="text-[10px] font-bold text-emerald-50">月額目安: {Math.round(results.monthlyCf).toLocaleString()}円</span>
                                                </div>
                                                <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center">
                                                    <ArrowUpRight className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Secondary KPIs */}
                                <div className="grid grid-cols-2 gap-4">
                                    <Card className="bg-white border-slate-100 shadow-sm rounded-2xl p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CCR (自己資金回収効率)</p>
                                                <p className="text-[9px] text-slate-400 font-bold">投資効率の良さを判断</p>
                                            </div>
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger><HelpCircle className="w-4 h-4 text-slate-200" /></TooltipTrigger>
                                                    <TooltipContent>自己資金に対して年間でどれだけ資金が戻るかを示す指標です。</TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                            {isCalculating ? (
                                                <Skeleton className="h-8 w-20 bg-slate-100" />
                                            ) : (
                                                <>
                                                    <span className="text-3xl font-black font-mono tracking-tighter text-slate-800">{results.ccr.toFixed(1)}</span>
                                                    <span className="text-lg font-bold text-slate-300">%</span>
                                                </>
                                            )}
                                        </div>
                                    </Card>

                                    <Card className="bg-white border-slate-100 shadow-sm rounded-2xl p-6">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="space-y-0.5">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ローン返済比率</p>
                                                <p className="text-[9px] text-slate-400 font-bold">キャッシュフローの安全性</p>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-baseline gap-1">
                                                {isCalculating ? (
                                                    <Skeleton className="h-8 w-20 bg-slate-100" />
                                                ) : (
                                                    <>
                                                        <span className="text-3xl font-black font-mono tracking-tighter text-slate-800">
                                                            {((results.annualPayment / (formData.annualRent * 10000)) * 100).toFixed(1)}
                                                        </span>
                                                        <span className="text-lg font-bold text-slate-300">%</span>
                                                    </>
                                                )}
                                            </div>
                                            <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-1000 ${((results.annualPayment / (formData.annualRent * 10000)) * 100) > 50 ? 'bg-orange-400' : 'bg-blue-400'}`}
                                                    style={{ width: `${Math.min(100, (results.annualPayment / (formData.annualRent * 10000)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </Card>
                                </div>

                                {/* Purchase vs Sale */}
                                <div className="space-y-4 pt-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-6 bg-slate-400 rounded-full" />
                                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">購入・売却 詳細分析</h3>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 items-stretch">
                                        <div className="space-y-4">
                                            <div className="bg-slate-100/50 p-3 rounded-xl border border-slate-200/50">
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">購入時シミュレーション</h4>
                                            </div>
                                            <div className="space-y-2.5 px-2">
                                                <div className="flex justify-between text-xs font-bold text-slate-600">
                                                    <span className="text-slate-400 font-medium">購入時諸費用(目安)</span>
                                                    <span className="font-mono">{(results.purchaseCost / 10000).toFixed(1)} 万円</span>
                                                </div>
                                                <div className="flex justify-between text-xs font-bold text-slate-600">
                                                    <span className="text-slate-400 font-medium">初期投資合計</span>
                                                    <span className="font-mono text-blue-600">{(formData.selfCapital + results.purchaseCost / 10000).toFixed(1)} 万円</span>
                                                </div>
                                                <Separator className="bg-slate-100" />
                                                <div className="flex justify-between text-xs font-bold text-slate-600">
                                                    <span className="text-slate-400 font-medium whitespace-nowrap">NOI（純収益）</span>
                                                    <span className="font-mono">{(results.noi / 10000).toFixed(1)} 万円</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="bg-amber-100/50 p-3 rounded-xl border border-amber-200/50">
                                                <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-widest text-center">出口シミュレーション</h4>
                                            </div>
                                            <div className="space-y-2.5 px-2">
                                                <div className="flex justify-between text-[11px] font-black text-slate-800">
                                                    <span>同利回り売却時</span>
                                                    <ArrowRight className="w-3 h-3 text-slate-300" />
                                                </div>
                                                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center">
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">キャピタルゲイン</p>
                                                    <p className="text-lg font-black font-mono text-emerald-600">PREVIEW...</p>
                                                    <p className="text-[8px] text-slate-400 text-center leading-tight mt-1">
                                                        ローン完済後の手残り金額<br />
                                                        を簡易算出
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-[400px] flex flex-col items-center justify-center bg-white rounded-3xl border-2 border-dashed border-slate-100 p-8 text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                                    <Calculator className="w-8 h-8 text-slate-200" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-sm font-black text-slate-400">条件を入力して計算を開始</h3>
                                    <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tight">Enter basic conditions to see results instantly</p>
                                </div>
                            </div>
                        )}
                    </div>
                </main>

                {/* Sticky Action Footer */}
                <div className="bg-white/80 backdrop-blur-md border-t sticky bottom-0 z-40 py-4 px-6 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
                    <div className="max-w-[1400px] mx-auto flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase">Input Status:</span>
                            <Badge variant="outline" className={`font-bold text-[9px] ${isFormValid ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                                {isFormValid ? '✓ 準備完了' : '! 必須項目未入力'}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" className="font-bold text-slate-500 hover:text-slate-800">
                                <FileText className="w-4 h-4 mr-2" />
                                キャンセル
                            </Button>
                            <Button
                                disabled={!isFormValid}
                                className={`
                                    h-12 px-10 rounded-xl font-black shadow-lg transition-all
                                    ${isFormValid
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 hover:-translate-y-0.5'
                                        : 'bg-slate-100 text-slate-400 shadow-none grayscale'}
                                `}
                            >
                                <Save className="w-5 h-5 mr-2" />
                                簡易登録する
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                input[type='number']::-webkit-inner-spin-button,
                input[type='number']::-webkit-outer-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
            `}</style>
        </TooltipProvider>
    )
}
