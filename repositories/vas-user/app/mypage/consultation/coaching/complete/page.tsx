'use client'

import React from 'react'
import Link from 'next/link'
import { CheckCircle2, Download, Calendar, Video, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function CoachingCompletePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                <Card className="border-slate-200 shadow-lg">
                    <CardContent className="p-8 md:p-12 text-center">
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                            </div>
                        </div>

                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                            コーチング予約が完了しました
                        </h1>

                        <p className="text-base text-slate-600 mb-6 leading-relaxed">
                            ご予約ありがとうございます。<br />
                            登録メールアドレスに予約確認メールをお送りしました。
                        </p>

                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 mb-8">
                            <p className="text-sm text-emerald-900 font-medium mb-4">
                                予約番号: <span className="font-mono font-bold">#COACH-20260209-0001</span>
                            </p>
                            <div className="space-y-2 text-sm text-emerald-800 text-left">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>2026-02-15 14:00 (60分)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Video className="h-4 w-4" />
                                    <span>Zoom（リンクはメールでお送りします）</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
                            <p className="text-sm text-blue-900 leading-relaxed">
                                <span className="font-bold">次のステップ：</span><br />
                                • 予約確認メールをご確認ください<br />
                                • 面談前日にリマインドメールをお送りします<br />
                                • ご不明点があればマイページからお問い合わせください
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 mb-6">
                            <Button 
                                asChild
                                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                            >
                                <Link href="/mypage/consultation/coaching">
                                    予約一覧を見る
                                </Link>
                            </Button>
                            <Button 
                                asChild
                                variant="outline"
                                className="flex-1 h-12 font-bold border-slate-300"
                            >
                                <Link href="/mypage/consultation/coaching">
                                    コーチング一覧に戻る
                                </Link>
                            </Button>
                        </div>

                        <div className="flex justify-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-600 hover:text-slate-900 gap-2"
                            >
                                <Download className="h-4 w-4" />
                                PDFで保存
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-600 hover:text-slate-900 gap-2"
                            >
                                <Calendar className="h-4 w-4" />
                                カレンダーに追加
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-6 text-center">
                    <Link href="/mypage/ivp" className="text-sm text-slate-600 hover:text-emerald-600 transition-colors">
                        マイページに戻る
                    </Link>
                </div>
            </div>
        </div>
    )
}
