'use client'

import React, { useState } from 'react'
import {
    Zap,
    Plus,
    CheckCircle2,
    Clock,
    UserCheck,
    IdCard,
    ArrowRight,
    Settings2,
    AlertCircle,
    Power,
    Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// Mock Rules Data
const initialRules = [
    {
        id: 'RULE-001',
        name: 'IVP会員ID自動発行（個別相談済）',
        condition: 'IVPエントリー完了 ＋ 個別相談参加 ＋ 決済完了',
        action: '会員区分を「IVP会員」へ更新 ＋ 会員IDを自動発行',
        active: true,
        priority: 1
    },
    {
        id: 'RULE-002',
        name: 'VAS会員自動昇格',
        condition: '月額プラン決済成功',
        action: '会員区分を「VAS会員」へ更新',
        active: false,
        priority: 2
    },
    {
        id: 'RULE-003',
        name: 'IVP条件達成ステータス判定',
        condition: '全カリキュラム受講完了',
        action: 'IVPステータスを「条件達成」へ更新',
        active: true,
        priority: 3
    }
]

export default function AutomationSettingsPage() {
    const [rules, setRules] = useState(initialRules)

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <Zap className="h-6 w-6 text-indigo-500" />
                        ステータス／自動化設定
                    </h1>
                    <p className="text-sm text-slate-500">条件ベースで会員区分やステータス更新の自動化ルールを管理します。</p>
                </div>
                <Button className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                    <Plus className="h-4 w-4" /> ルールを新規作成
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {rules.map((rule) => (
                    <Card key={rule.id} className={cn(
                        "border-slate-200 shadow-sm transition-all overflow-hidden",
                        !rule.active && "opacity-70 grayscale-[0.5]"
                    )}>
                        <CardHeader className="p-4 bg-slate-50/50 flex flex-row items-center justify-between space-y-0">
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "p-2 rounded-lg",
                                    rule.active ? "bg-indigo-100 text-indigo-600" : "bg-slate-200 text-slate-400"
                                )}>
                                    <Zap className="h-4.5 w-4.5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-sm font-bold text-slate-900">{rule.name}</CardTitle>
                                        {!rule.active && <Badge variant="outline" className="text-[10px] h-4 font-normal border-slate-200">無効</Badge>}
                                    </div>
                                    <CardDescription className="text-[11px] font-mono">ID: {rule.id}</CardDescription>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex flex-col items-end gap-1">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                                    <Switch
                                        checked={rule.active}
                                        onCheckedChange={(val) => setRules(prev => prev.map(r => r.id === rule.id ? { ...r, active: val } : r))}
                                        className="data-[state=checked]:bg-indigo-600 h-5 w-9 scale-90"
                                    />
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                    <Settings2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-5">
                            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                                {/* IF Section */}
                                <div className="md:col-span-5 relative group">
                                    <div className="absolute -top-3 left-3 px-2 bg-white text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-100 rounded-full">If</div>
                                    <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/30 min-h-[80px] flex items-center">
                                        <div className="flex gap-3 items-center">
                                            <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                                                <Filter className="h-4 w-4" />
                                            </div>
                                            <p className="text-sm font-bold text-slate-700 leading-relaxed italic">
                                                「{rule.condition}」
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-1 flex justify-center py-2 md:py-0">
                                    <ArrowRight className="h-5 w-5 text-slate-300" />
                                </div>

                                {/* THEN Section */}
                                <div className="md:col-span-5 relative">
                                    <div className="absolute -top-3 left-3 px-2 bg-white text-[10px] font-bold text-indigo-400 uppercase tracking-widest border border-indigo-50 rounded-full">Then</div>
                                    <div className="p-4 rounded-xl border border-indigo-100/50 bg-indigo-50/30 min-h-[80px] flex items-center">
                                        <div className="flex gap-3 items-center">
                                            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                                <Zap className="h-4 w-4" />
                                            </div>
                                            <p className="text-sm font-bold text-indigo-900 leading-relaxed italic">
                                                「{rule.action}」
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {rule.active && (
                                <div className="mt-4 flex items-center gap-2 text-[11px] text-green-600 font-medium">
                                    <Clock className="h-3.5 w-3.5" />
                                    <span>リアルタイム実行中: 最終実行 12分前</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-6 flex gap-4">
                <AlertCircle className="h-6 w-6 text-amber-500 shrink-0" />
                <div className="space-y-1">
                    <h4 className="text-sm font-bold text-amber-900">自動化ルールの重要性</h4>
                    <p className="text-xs text-amber-700 leading-relaxed">
                        自動化ルールは顧客の会員資格に直接影響を与えます。新規ルールの有効化前には、十分なテストと既存データへの影響確認を推奨します。
                        <br />
                        ※本画面のON/OFF切り替えは即座にシステムに反映されます。
                    </p>
                </div>
            </div>
        </div>
    )
}
