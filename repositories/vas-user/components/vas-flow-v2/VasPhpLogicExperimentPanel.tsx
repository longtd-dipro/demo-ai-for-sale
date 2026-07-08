'use client'

import { useMemo, useState } from 'react'
import { Calculator, Info } from 'lucide-react'
import {
  computeVasflowIvpPhp,
  manYenToYen,
  type VasflowIvpPhpMode,
} from '@/lib/vasflow-ivp-php-logic'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

/**
 * v2 only: IVP-WEB PHP と同じ 表面利回り / CF率 / PMT を試算表示。
 */
export function VasPhpLogicExperimentPanel() {
  const [mode, setMode] = useState<VasflowIvpPhpMode>('fast')
  const [priceMan, setPriceMan] = useState('5000')
  const [rentMan, setRentMan] = useState('275')
  const [capitalMan, setCapitalMan] = useState('500')
  const [rate, setRate] = useState('1.5')
  const [years, setYears] = useState('35')
  const [maintenance, setMaintenance] = useState('16')

  const result = useMemo(() => {
    const p = parseFloat(priceMan)
    const r = parseFloat(rentMan)
    const c = parseFloat(capitalMan)
    const lr = parseFloat(rate)
    const y = parseFloat(years)
    const m = parseFloat(maintenance)
    if ([p, r, c, lr, y].some((x) => Number.isNaN(x))) {
      return { error: '数値を入力してください。' as const }
    }
    return computeVasflowIvpPhp(mode, {
      investmentYen: manYenToYen(p),
      annualFullRentYen: manYenToYen(r),
      ownFundsYen: manYenToYen(c),
      annualRatePercent: lr,
      loanYears: y,
      maintenancePercent: Number.isNaN(m) ? 16 : m,
    })
  }, [mode, priceMan, rentMan, capitalMan, rate, years, maintenance])

  const fmt = (n: number) =>
    new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 }).format(n)

  return (
    <TooltipProvider>
      <Card className="border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-slate-50/80 rounded-2xl shadow-lg shadow-indigo-500/5 overflow-hidden">
        <CardHeader className="pb-2 border-b border-indigo-100/80 bg-white/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  IVP PHP ロジック試算（v2）
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  添付 PHP（FAST / FLOW / OZ）と同じ式で表面利回り・CF率・返済を表示
                </p>
              </div>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="text-slate-400 hover:text-indigo-600 p-1 rounded-lg"
                  aria-label="説明"
                >
                  <Info className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs leading-relaxed">
                FAST は維持費率 16% 固定。FLOW/OZ は維持費率を入力。CF率 ＝ 100 −
                維持費率 −（年返済÷満室家賃×100）。
              </TooltipContent>
            </Tooltip>
          </div>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-600">モード</Label>
              <Select
                value={mode}
                onValueChange={(v) => setMode(v as VasflowIvpPhpMode)}
              >
                <SelectTrigger className="h-10 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fast">FAST（維持費 16% 固定）</SelectItem>
                  <SelectItem value="flow">FLOW（維持費 手入力）</SelectItem>
                  <SelectItem value="oz">OZ（FLOW と同式）</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  物件価格（万円）
                </Label>
                <Input
                  inputMode="decimal"
                  value={priceMan}
                  onChange={(e) => setPriceMan(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  満室家賃 年（万円）
                </Label>
                <Input
                  inputMode="decimal"
                  value={rentMan}
                  onChange={(e) => setRentMan(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  自己資金（万円）
                </Label>
                <Input
                  inputMode="decimal"
                  value={capitalMan}
                  onChange={(e) => setCapitalMan(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  金利（年 %）
                </Label>
                <Input
                  inputMode="decimal"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="h-10"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  借入期間（年）
                </Label>
                <Input
                  inputMode="decimal"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-600">
                  維持費率（%）{mode === 'fast' ? '（FAST は未使用）' : ''}
                </Label>
                <Input
                  inputMode="decimal"
                  value={maintenance}
                  onChange={(e) => setMaintenance(e.target.value)}
                  disabled={mode === 'fast'}
                  className="h-10 disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white/90 p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 border-b border-slate-100 pb-2">
              出力（PHP 相当）
            </h3>
            {'error' in result && result.error ? (
              <p className="text-sm text-rose-600 font-medium">{result.error}</p>
            ) : 'error' in result ? null : (
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">表面利回り</dt>
                  <dd className="font-black text-blue-600 tabular-nums">
                    {fmt(result.grossYieldPercent)} %
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">CF 率</dt>
                  <dd className="font-black text-indigo-600 tabular-nums">
                    {fmt(result.cashflowYieldPercent)} %
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">借入金額</dt>
                  <dd className="font-bold text-slate-800 tabular-nums">
                    {fmt(result.loanAmountYen)} 円
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">返済（月）</dt>
                  <dd className="font-bold text-slate-800 tabular-nums">
                    {fmt(result.repaymentMonthYen)} 円
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">返済（年）</dt>
                  <dd className="font-bold text-slate-800 tabular-nums">
                    {fmt(result.repaymentYearYen)} 円
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-slate-100">
                  <dt className="text-slate-500 font-medium">使用 維持費率</dt>
                  <dd className="font-bold text-slate-700 tabular-nums">
                    {fmt(result.maintenancePercentUsed)} %
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
