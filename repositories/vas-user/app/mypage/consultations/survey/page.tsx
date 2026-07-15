'use client'
export const dynamic = 'force-dynamic'

import React, { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

function ConsultationSurveyPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isSubmitting, setIsSubmitting] = useState(false)
    
    const date = searchParams.get('date')
    const time = searchParams.get('time')
    const method = searchParams.get('method')

    const [formData, setFormData] = useState({
        currentJob: '',
        income: '',
        householdIncome: '',
        totalAssets: '',
        realEstateExperience: '',
        consultation: '',
    })

    const handleSubmit = async () => {
        setIsSubmitting(true)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setIsSubmitting(false)
        router.push('/mypage/consultations/complete')
    }

    const isFormValid = Object.values(formData).every(value => value.trim() !== '')

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
            {/* Back Navigation */}
            <div className="max-w-3xl mx-auto mb-6">
                <Link href="/mypage/consultations/new" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    戻る
                </Link>
            </div>

            {/* Survey Form */}
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900 mb-4">相談方法・アンケート</h1>
                    
                    {/* Selected Info Display */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-900 font-medium">
                            予約日時: <span className="font-bold">{date} {time}</span> / 
                            相談方法: <span className="font-bold">{method === 'zoom' ? 'Zoom' : '電話'}</span>
                        </p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
                        <p className="text-sm font-bold text-slate-900 mb-4">
                            ■返事できる範囲で以下のアンケートにお答えください
                        </p>
                        <p className="text-xs text-slate-500 mb-6">※任意回答</p>

                        <div className="space-y-6">
                            {/* Question 1 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    1）現在のご職業を教えてください。
                                </Label>
                                <Textarea
                                    value={formData.currentJob}
                                    onChange={(e) => setFormData({ ...formData, currentJob: e.target.value })}
                                    placeholder="例：会社員、自営業、公務員など"
                                    rows={2}
                                    className="resize-none border-slate-300"
                                />
                            </div>

                            {/* Question 2 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    2）昨年度のご年収（税込）を教えてください。
                                </Label>
                                <Textarea
                                    value={formData.income}
                                    onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                                    placeholder="例：500万円"
                                    rows={2}
                                    className="resize-none border-slate-300"
                                />
                            </div>

                            {/* Question 3 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    3）収入合算者の昨年度のご年収（税込）を教えてください。
                                </Label>
                                <p className="text-xs text-slate-500">（いないか「なし」とご記入ください）</p>
                                <Textarea
                                    value={formData.householdIncome}
                                    onChange={(e) => setFormData({ ...formData, householdIncome: e.target.value })}
                                    placeholder="例：1000万円"
                                    rows={2}
                                    className="resize-none border-slate-300"
                                />
                            </div>

                            {/* Question 4 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    4）現在のご家族の現金貯金合計額を教えてください。
                                </Label>
                                <p className="text-xs text-slate-500">
                                    （預金、株、投資信託、生命保険解約金などすぐに現金化できる資産の合計額）
                                </p>
                                <Textarea
                                    value={formData.totalAssets}
                                    onChange={(e) => setFormData({ ...formData, totalAssets: e.target.value })}
                                    placeholder="例：1000万円"
                                    rows={2}
                                    className="resize-none border-slate-300"
                                />
                            </div>

                            {/* Question 5 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    5）保有の不動産貸総額についで教えてください。
                                </Label>
                                <Textarea
                                    value={formData.realEstateExperience}
                                    onChange={(e) => setFormData({ ...formData, realEstateExperience: e.target.value })}
                                    placeholder="例：株式投資（NISA)、マンション1戸所有"
                                    rows={2}
                                    className="resize-none border-slate-300"
                                />
                            </div>

                            {/* Question 6 */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-slate-900">
                                    6）相談したい事項を入力してください。
                                </Label>
                                <Textarea
                                    value={formData.consultation}
                                    onChange={(e) => setFormData({ ...formData, consultation: e.target.value })}
                                    placeholder="質問内容"
                                    rows={3}
                                    className="resize-none border-slate-300"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center gap-4 pt-6">
                        <Button 
                            variant="outline" 
                            onClick={() => router.back()}
                            className="w-40 h-12 font-bold"
                        >
                            戻る
                        </Button>
                        <Button 
                            onClick={handleSubmit}
                            disabled={isSubmitting || !isFormValid}
                            className={cn(
                                "w-40 h-12 font-bold",
                                isFormValid && !isSubmitting
                                    ? "bg-slate-700 hover:bg-slate-800 text-white"
                                    : "bg-slate-300 text-slate-400 cursor-not-allowed"
                            )}
                        >
                            {isSubmitting ? '送信中...' : '予約する'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ConsultationSurveyPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" />}>
            <ConsultationSurveyPageContent />
        </Suspense>
    )
}
