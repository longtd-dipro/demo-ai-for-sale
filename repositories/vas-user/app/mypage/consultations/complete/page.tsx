'use client'

import React from 'react'
import Link from 'next/link'
import { CheckCircle2, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ConsultationCompletePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8 flex items-center justify-center">
            <div className="max-w-2xl w-full">
                {/* Success Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-12 text-center">
                    <div className="flex justify-center mb-6">
                        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 mb-4">
                        コンサル面談のご予約が完了しました
                    </h1>

                    <div className="space-y-4 text-slate-600 mb-8">
                        <p className="text-base leading-relaxed">
                            個別相談のお申し込みが当日までの間経過流れです。
                        </p>
                        <p className="text-sm leading-relaxed">
                            ご予約内容を確認後、担当スタッフより確認のご連絡をさせていただきます。<br />
                            日程や内容に変更がある場合は、改めてご連絡いたします。
                        </p>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                            <p className="text-sm text-blue-900 font-medium">
                                ご登録いただいたメールアドレスに確認メールをお送りしております。
                            </p>
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex flex-col gap-3 mt-8">
                        <Button 
                            asChild
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base"
                        >
                            <Link href="/mypage/consultations">
                                コンサル面談一覧へ
                            </Link>
                        </Button>
                        <Button 
                            asChild
                            variant="outline"
                            className="w-full h-12 font-bold text-slate-600"
                        >
                            <Link href="/mypage/ivp">
                                マイページに戻る
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
