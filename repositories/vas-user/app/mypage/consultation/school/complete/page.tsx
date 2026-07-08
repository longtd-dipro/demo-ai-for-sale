'use client'

import React from 'react'
import Link from 'next/link'
import { CheckCircle2, Download, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function PurchaseCompletePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                <Card className="border-slate-200 shadow-lg">
                    <CardContent className="p-8 md:p-12 text-center">
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                            </div>
                        </div>

                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                            ご購入ありがとうございます
                        </h1>

                        <p className="text-base text-slate-600 mb-6 leading-relaxed">
                            コースの購入が完了しました。<br />
                            登録メールアドレスに購入確認メールをお送りしました。
                        </p>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                            <p className="text-sm text-blue-900 font-medium mb-3">
                                注文番号: <span className="font-mono font-bold">#ORD-20260209-0001</span>
                            </p>
                            <p className="text-xs text-blue-800 leading-relaxed">
                                購入したコースは「購入履歴」からいつでも視聴できます。
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 mb-6">
                            <Button 
                                asChild
                                className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                            >
                                <Link href="/mypage/consultation/school/history">
                                    購入履歴を見る
                                </Link>
                            </Button>
                            <Button 
                                asChild
                                variant="outline"
                                className="flex-1 h-12 font-bold border-slate-300"
                            >
                                <Link href="/mypage/consultation/school">
                                    コース一覧に戻る
                                </Link>
                            </Button>
                        </div>

                        <Button
                            variant="ghost"
                            className="text-slate-600 hover:text-slate-900 gap-2"
                        >
                            <Download className="h-4 w-4" />
                            領収書をダウンロード
                        </Button>
                    </CardContent>
                </Card>

                <div className="mt-6 text-center">
                    <Link href="/mypage/ivp" className="text-sm text-slate-600 hover:text-blue-600 transition-colors">
                        マイページに戻る
                    </Link>
                </div>
            </div>
        </div>
    )
}
