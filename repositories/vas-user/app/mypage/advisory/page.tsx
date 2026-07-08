'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getBookingsByAdvisor, CURRENT_USER } from '@/lib/coaching-booking-data'
import { ChevronRight } from 'lucide-react'

export default function AdvisoryMyPage() {
    const router = useRouter()
    const advisorId = CURRENT_USER.advisorId || 'tanaka'

    useEffect(() => {
        if (!CURRENT_USER.isAdvisory) {
            router.replace('/mypage/ivp')
        }
    }, [router])

    const [bookings] = useState(() => getBookingsByAdvisor(advisorId))

    const total = bookings.length
    const reserved = bookings.filter(b => b.status === '予約済み').length
    const unscheduled = bookings.filter(b => b.status === '日程未確定').length
    const completed = bookings.filter(b => b.status === '完了').length

    const user = {
        name: CURRENT_USER.name,
        ivpId: '123456',
        memberType: 'IVP会員',
        type: '開発テスト',
        roles: ['VOCメンバー', 'IVPアドバイザー'],
        registrationDate: '2024年1月15日',
    }

    const features = [
        {
            category: 'イベント・学習',
            items: [
                { icon: '📅', title: '申込み済イベント', description: '参加予定および過去の申込履歴', href: '/mypage/events-tabs' },
                { icon: '📋', title: 'イベント一覧', description: '開催中イベント一覧・申込', href: '/mypage/events-list' },
                { icon: '📅', title: '申込み一覧', description: 'チケット・参加者情報の確認', href: '/mypage/events-tabs' },
            ],
        },
        {
            category: 'コンサル面談',
            items: [
                { icon: '📋', title: '担当セッション管理', description: '自分が担当するセッション一覧・チャット対応', href: '/mypage/advisory/sessions' },
                { icon: '💹', title: '収益管理 / セッション履歴', description: 'コーチング報酬・セッション実績・出金申請', href: '/mypage/advisory/earnings' },
                { icon: '🤝', title: 'アドバイザリー制度', description: '専門アドバイザーとの1対1相談サービス', href: '/mypage/consultation/coaching' },
                { icon: '💬', title: '無料個別面談', description: '無料コンサル面談の予約・履歴', href: '/mypage/consultations' },
            ],
        },
        {
            category: '動画',
            items: [
                { icon: '💻', title: 'セミナーオンライン受講', description: 'Zoomでセミナーオンライン受講', href: '/mypage/online-events' },
                { icon: '🎬', title: '見逃し配信', description: 'アーカイブ配信を視聴', href: '/mypage/archive-events' },
                { icon: '📺', title: '動画コンテンツ', description: 'チュートリアル動画', href: '#' },
            ],
        },
        {
            category: '売却益シミュレーション',
            items: [
                { icon: '💰', title: 'VAS FLOW（収益シミュレーション）', description: '収益予測とシミュレーション', href: '/mypage/vas-hub' },
                { icon: '📋', title: 'VAS推薦物件', description: 'Admin推薦物件テンプレート', href: '/mypage/vas-recommend' },
                { icon: '⬇️', title: 'ダウンロード集', description: 'ファイル一括ダウンロード', href: '/mypage/downloads' },
                { icon: '🔗', title: 'リンク集', description: '関連リソースへのリンク', href: '/mypage/links' },
            ],
        },
        {
            category: '請求・決済',
            items: [
                { icon: '📄', title: '請求情報', description: '請求書の確認', href: '/mypage/billing' },
                { icon: '💳', title: '決済履歴', description: '決済履歴の確認', href: '/mypage/history' },
            ],
        },
        {
            category: '会員情報',
            items: [
                { icon: '📇', title: 'IVP会員情報', description: 'IVP会員の詳細情報', href: '/mypage/profile' },
                { icon: '👥', title: '共同利用者', description: '共同利用者の管理', href: '/mypage/joint-users' },
            ],
        },
        {
            category: 'お知らせ一覧',
            items: [
                { icon: '📢', title: '新着通知', description: '最新のお知らせを確認', href: '/mypage/notifications' },
            ],
        },
    ]

    if (!CURRENT_USER.isAdvisory) {
        return null
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">マイページ（アドバイザー）</h1>
                <p className="text-muted-foreground">ダッシュボードとサービス管理</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card className="sticky top-8">
                        <CardHeader className="text-center">
                            <div className="flex justify-center mb-4">
                                <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
                                    <span className="text-4xl text-emerald-600">👤</span>
                                </div>
                            </div>
                            <CardTitle className="text-2xl">{user.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="border-t pt-4">
                                <p className="text-sm text-muted-foreground">IVP会員ID</p>
                                <p className="font-semibold text-lg">{user.ivpId}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">会員区分</p>
                                <Badge variant="secondary" className="bg-indigo-100 text-indigo-800 text-base px-3 py-1">
                                    {user.memberType}
                                </Badge>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">ロール</p>
                                <div className="space-y-1.5">
                                    {user.roles.map((role, index) => (
                                        <div key={index} className="flex items-center gap-2 text-sm">
                                            <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                                            {role}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="border-t pt-4">
                                <p className="text-sm text-muted-foreground">登録日</p>
                                <p className="text-sm font-medium">{user.registrationDate}</p>
                            </div>
                            <Link href="/mypage/profile">
                                <Button variant="outline" className="w-full mt-4 border-slate-300">
                                    プロフィール編集
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    {/* 統計 + クイックリンク（担当セッション管理） */}
                    <div>
                        <h2 className="text-xl font-bold mb-4 pb-2 border-b">担当セッション サマリー</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                            <Card className="border-slate-200 shadow-sm">
                                <CardContent className="p-4 text-center">
                                    <p className="text-2xl font-bold text-slate-900">{total}</p>
                                    <p className="text-xs text-slate-600 mt-1">総担当セッション数</p>
                                </CardContent>
                            </Card>
                            <Card className="border-slate-200 shadow-sm">
                                <CardContent className="p-4 text-center">
                                    <p className="text-2xl font-bold text-emerald-600">{reserved}</p>
                                    <p className="text-xs text-slate-600 mt-1">予約済み</p>
                                </CardContent>
                            </Card>
                            <Card className="border-slate-200 shadow-sm">
                                <CardContent className="p-4 text-center">
                                    <p className="text-2xl font-bold text-amber-600">{unscheduled}</p>
                                    <p className="text-xs text-slate-600 mt-1">日程未確定</p>
                                </CardContent>
                            </Card>
                            <Card className="border-slate-200 shadow-sm">
                                <CardContent className="p-4 text-center">
                                    <p className="text-2xl font-bold text-blue-600">{completed}</p>
                                    <p className="text-xs text-slate-600 mt-1">完了</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Link href="/mypage/advisory/sessions" className="block">
                                <Card className="border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-300 transition-all cursor-pointer h-full">
                                    <CardContent className="p-6 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-slate-900">担当セッション管理へ</h3>
                                            <p className="text-sm text-slate-600 mt-1">自分が担当するセッション一覧・チャット・詳細</p>
                                        </div>
                                        <ChevronRight className="h-6 w-6 text-emerald-600 shrink-0" />
                                    </CardContent>
                                </Card>
                            </Link>
                            <Link href="/mypage/advisory/earnings" className="block">
                                <Card className="border-slate-200 bg-white hover:bg-slate-50 hover:border-emerald-300 transition-all cursor-pointer h-full">
                                    <CardContent className="p-6 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-slate-900">収益・セッション履歴</h3>
                                            <p className="text-sm text-slate-600 mt-1">報酬サマリー・CSV・出金申請</p>
                                        </div>
                                        <ChevronRight className="h-6 w-6 text-emerald-600 shrink-0" />
                                    </CardContent>
                                </Card>
                            </Link>
                        </div>
                    </div>

                    {/* メニューカード */}
                    {features.map((featureGroup, groupIndex) => (
                        <div key={groupIndex}>
                            <h2 className="text-xl font-bold mb-4 pb-2 border-b">{featureGroup.category}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {featureGroup.items.map((item, itemIndex) => (
                                    <Link key={itemIndex} href={item.href || '#'} className="block h-full">
                                        <Card className="cursor-pointer hover:shadow-lg hover:border-emerald-300 transition-all duration-200 group h-full">
                                            <CardContent className="p-6">
                                                <div className="flex items-start gap-4">
                                                    <span className="text-3xl flex-shrink-0">{item.icon}</span>
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-base mb-1 group-hover:text-emerald-600 transition">{item.title}</h3>
                                                        <p className="text-sm text-muted-foreground">{item.description}</p>
                                                    </div>
                                                    <span className="text-muted-foreground">→</span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
