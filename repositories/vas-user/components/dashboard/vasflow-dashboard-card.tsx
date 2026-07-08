'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  TrendingUp,
  TrendingDown,
  Building,
  PieChart,
  Banknote,
  ArrowRight,
  Activity,
} from 'lucide-react'
import { cn } from '@/lib/utils'

function useCountUp(end: number, duration: number = 1200) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let startTimestamp: number | null = null
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp) / duration, 1)
      const easing = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      setCount(Math.floor(easing * end))
      if (progress < 1) {
        window.requestAnimationFrame(step)
      }
    }
    window.requestAnimationFrame(step)
  }, [end, duration])

  return count
}

interface VasflowData {
  total_asset: number
  avg_yield: number
  annual_cashflow: number
  total_properties: number
  asset_change_rate: number
  cf_change_rate: number
  sparkline_data: number[]
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function VasflowDashboardCard() {
  const [data, setData] = useState<VasflowData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        // Change to `?empty=true` to test the empty state manually
        const res = await fetch('/api/vasflow/summary')
        const json = await res.json()
        if (json.success && json.data) {
          setData(json.data)
        } else {
          setData(null)
        }
      } catch (err) {
        console.error(err)
        setData(null)
      } finally {
        setLoading(false)
      }
    }
    fetchSummary()
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 w-full relative overflow-hidden">
        <div className="animate-pulse space-y-6">
          <div className="space-y-3">
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="h-10 bg-slate-200 rounded w-3/4"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-slate-100 rounded-xl"></div>
            <div className="h-16 bg-slate-100 rounded-xl"></div>
            <div className="h-16 bg-slate-100 rounded-xl col-span-2"></div>
          </div>
          <div className="h-12 bg-slate-100 rounded-xl w-full"></div>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 text-center hover:shadow-md transition-shadow group flex flex-col items-center justify-center min-h-[320px]">
        <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all duration-300">
          <PieChart className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">
          まだ投資データがありません
        </h3>
        <p className="text-sm text-slate-500 mb-6">
          まずは1件投資してみましょう
        </p>
        <Link
          href="/investments"
          className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-full px-6 py-2.5 shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
        >
          投資を見る
        </Link>
      </div>
    )
  }

  return <DashboardContent data={data} />
}

function DashboardContent({ data }: { data: VasflowData }) {
  const animatedAsset = useCountUp(data.total_asset)
  const animatedYield = useCountUp(data.avg_yield * 10, 1000) / 10
  const animatedCF = useCountUp(data.annual_cashflow, 1000)

  // A tiny SVG sparkline using standard path normalization
  const max = Math.max(...data.sparkline_data)
  const min = Math.min(...data.sparkline_data)
  const range = max - min || 1
  const coords = data.sparkline_data.map((val, i) => {
    const x = (i / (data.sparkline_data.length - 1)) * 100
    const y = 100 - ((val - min) / range) * 100
    return `${x},${y}`
  }).join(' ')

  const isPositiveGrowth = data.asset_change_rate >= 0

  return (
    <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full w-full">
      {/* Header / Main KPI */}
      <div className="mb-6 relative">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold text-slate-500 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-500" />
            あなたの投資ポートフォリオ
          </p>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <TrendingUp className="w-4 h-4 text-slate-300" />
          </div>
        </div>

        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {formatCurrency(animatedAsset)}
        </h2>

        {/* Trend Indicator */}
        <div className="flex items-center gap-2 mt-2">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-xs font-bold",
              isPositiveGrowth
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600"
            )}
          >
            {isPositiveGrowth ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {data.asset_change_rate > 0 ? '+' : ''}{data.asset_change_rate}%
          </span>
          <span className="text-xs text-slate-400 font-medium">前月比</span>
        </div>

        {/* Sparkline overlay behind the metric */}
        <div className="absolute right-0 bottom-0 w-24 h-12 opacity-20 pointer-events-none">
          <svg viewBox="0 -10 100 120" preserveAspectRatio="none" className="w-full h-full">
            <polyline
              fill="none"
              stroke={isPositiveGrowth ? "#10b981" : "#ef4444"}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={coords}
            />
          </svg>
        </div>
      </div>

      {/* Sub KPIs Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6 flex-1">
        {/* Yield */}
        <div className="col-span-1 bg-slate-50/70 rounded-xl p-3 border border-slate-100 group-hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-1.5 mb-1 text-slate-500">
            <PieChart className="w-3.5 h-3.5" />
            <p className="text-xs font-semibold">平均利回り</p>
          </div>
          <p className="text-lg font-bold text-slate-900">
            {animatedYield.toFixed(1)}<span className="text-xs text-slate-500 ml-0.5">%</span>
          </p>
        </div>

        {/* Count */}
        <div className="col-span-1 bg-slate-50/70 rounded-xl p-3 border border-slate-100 group-hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-1.5 mb-1 text-slate-500">
            <Building className="w-3.5 h-3.5" />
            <p className="text-xs font-semibold">投資件数</p>
          </div>
          <p className="text-lg font-bold text-slate-900">
            {data.total_properties}<span className="text-xs text-slate-500 ml-0.5">件</span>
          </p>
        </div>

        {/* Cashflow */}
        <div className="col-span-2 bg-slate-50/70 rounded-xl p-3 border border-slate-100 group-hover:bg-slate-50 transition-colors flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1 text-slate-500">
              <Banknote className="w-3.5 h-3.5" />
              <p className="text-xs font-semibold">年間キャッシュフロー</p>
            </div>
            <p className="text-lg font-bold text-slate-900">
              {formatCurrency(animatedCF)}<span className="text-xs text-slate-500 ml-0.5">/年</span>
            </p>
          </div>
          <div className={cn(
            "flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded",
            data.cf_change_rate >= 0 ? "text-emerald-600 bg-emerald-50" : "text-red-600 bg-red-50"
          )}>
            {data.cf_change_rate >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {data.cf_change_rate >= 0 ? '+' : ''}{data.cf_change_rate}%
          </div>
        </div>
      </div>

      {/* Action Button */}
      <Link
        href="/mypage/vas-hub"
        className="mt-auto w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white h-11 rounded-xl text-sm font-semibold transition-colors shadow-sm group/btn"
      >
        詳細を見る
        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  )
}
