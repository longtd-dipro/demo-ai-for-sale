'use client'
export const dynamic = 'force-dynamic'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { createBookingGroup, CURRENT_USER, MOCK_ADVISORS } from '@/lib/coaching-booking-data'

interface SurveyFormData {
    advisorReason: string
    discussionTopics: string
    goalAfterProgram: string
}

interface ExistingSurvey extends SurveyFormData {
    id: string
    submittedAt: string
    isModified: boolean
}

function SurveySubmitContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { toast } = useToast()
    const category = searchParams.get('category')
    const advisor = searchParams.get('advisor')
    const bookingDataParam = searchParams.get('bookingData')
    const isFromCalendar = Boolean(bookingDataParam)
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [existingSurvey, setExistingSurvey] = useState<ExistingSurvey | null>(null)
    const [formData, setFormData] = useState<SurveyFormData>({
        advisorReason: '',
        discussionTopics: '',
        goalAfterProgram: '',
    })
    const [errors, setErrors] = useState<Partial<Record<keyof SurveyFormData, string>>>({})

    useEffect(() => {
        fetchExistingSurvey()
    }, [])

    const fetchExistingSurvey = async () => {
        try {
            setIsLoading(true)
            // TODO: Replace with actual API call
            // const response = await fetch('/api/consultation/survey?userId=user123')
            // const data = await response.json()

            // Mock data for demo
            await new Promise(resolve => setTimeout(resolve, 500))
            let mockSurvey: ExistingSurvey | null = null // Set to survey data if exists

            if (mockSurvey) {
                setExistingSurvey(mockSurvey)
                setFormData({
                    advisorReason: mockSurvey.advisorReason,
                    discussionTopics: mockSurvey.discussionTopics,
                    goalAfterProgram: mockSurvey.goalAfterProgram,
                })
            }
        } catch (error) {
            console.error('Failed to fetch existing survey:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<Record<keyof SurveyFormData, string>> = {}

        if (formData.advisorReason.trim().length < 10) {
            newErrors.advisorReason = '10文字以上入力してください'
        }

        if (formData.discussionTopics.trim().length < 20) {
            newErrors.discussionTopics = '20文字以上入力してください（3つの内容を記載）'
        }

        if (formData.goalAfterProgram.trim().length < 10) {
            newErrors.goalAfterProgram = '10文字以上入力してください'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) {
            toast({
                variant: "destructive",
                title: "入力エラー",
                description: "全ての項目を正しく入力してください",
            })
            return
        }

        try {
            setIsSubmitting(true)

            // TODO: Replace with actual API call
            // const response = await fetch('/api/consultation/survey', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({
            //         userId: 'user123',
            //         ...formData
            //     })
            // })
            // const data = await response.json()

            await new Promise(resolve => setTimeout(resolve, 1000))

            toast({
                title: existingSurvey ? "✓ アンケートを修正しました" : "✓ アンケートを提出しました",
                description: "次のステップに進みます",
            })

            // Navigate to complete (skip payment) or advisor if started from survey
            setTimeout(() => {
                if (isFromCalendar && category && advisor && bookingDataParam) {
                    // Create booking group before redirecting to complete
                    let bookingData: any = null
                    try {
                        bookingData = JSON.parse(bookingDataParam)
                    } catch {
                        // ignore parse error
                    }
                    const advisorInfo = MOCK_ADVISORS[advisor] || { name: advisor, avatar: '👤' }
                    const firstSession = bookingData?.sessions?.[0]
                    const scheduledAt = firstSession?.scheduledDate && firstSession?.scheduledTime
                        ? `${firstSession.scheduledDate}T${firstSession.scheduledTime}:00+09:00`
                        : null
                    const firstMethod = firstSession?.method || 'Zoom'
                    createBookingGroup({
                        advisor_user_id: advisor,
                        advisor_name: advisorInfo.name,
                        advisor_avatar: advisorInfo.avatar,
                        client_user_id: CURRENT_USER.id,
                        client_name: CURRENT_USER.name,
                        category,
                        sessions: bookingData?.sessions?.map((s: any) => ({
                            sessionNumber: s.sessionNumber,
                            duration: s.duration ?? null,
                            price: s.price ?? 0,
                        })) || [],
                        firstSessionScheduledAt: scheduledAt,
                        firstSessionMethod: firstMethod,
                    })
                    router.push('/mypage/consultation/coaching/complete')
                } else {
                    router.push('/mypage/consultation/coaching/advisor')
                }
            }, 500)

        } catch (error) {
            console.error('Failed to submit survey:', error)
            toast({
                variant: "destructive",
                title: "送信エラー",
                description: "アンケートの提出に失敗しました。もう一度お試しください。",
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    const isFormValid =
        formData.advisorReason.trim().length >= 10 &&
        formData.discussionTopics.trim().length >= 20 &&
        formData.goalAfterProgram.trim().length >= 10

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-slate-600">読み込み中...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
                <div className="px-4 py-4">
                    {isFromCalendar ? (
                        <Link
                            href={`/mypage/consultation/coaching/calendar?${searchParams.toString()}`}
                            className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            戻る
                        </Link>
                    ) : (
                        <Link
                            href="/mypage/consultation/coaching"
                            className="inline-flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-3"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            戻る
                        </Link>
                    )}
                    <h1 className="text-2xl font-bold text-slate-900">事前アンケート提出</h1>
                    <p className="text-sm text-slate-600 mt-1">Step 5: コーチング予約をスムーズに進めるため</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-4 max-w-3xl mx-auto">
                {/* Alert for existing survey */}
                {existingSurvey && (
                    <Alert className="mb-6 border-blue-200 bg-blue-50">
                        <AlertCircle className="h-4 w-4 text-blue-600" />
                        <AlertTitle className="text-blue-900 font-bold">既に提出済みです</AlertTitle>
                        <AlertDescription className="text-blue-800">
                            以前のアンケート内容を使用して予約を進めます。
                            内容を変更する場合は、下記フォームから修正してください。
                        </AlertDescription>
                    </Alert>
                )}

                {/* Instruction */}
                <Card className="border-slate-200 shadow-md mb-6">
                    <CardContent className="p-6">
                        <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
                            <p>以下の質問にご回答ください。</p>
                            <p>より的確なアドバイスを提供するために活用します。</p>
                            <div className="mt-4 p-3 bg-slate-50 rounded-lg space-y-1 text-xs">
                                <p>※ アンケート内容は担当アドバイザーに共有されます。</p>
                                <p>※ 提出後も修正が可能です。</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Form */}
                <Card className="border-slate-200 shadow-md mb-6">
                    <CardHeader>
                        <CardTitle className="text-lg">アンケート内容</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Question 1 */}
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-900 flex items-center justify-between">
                                <span>1）担当アドバイザーを選択した理由</span>
                                <span className={cn(
                                    "text-xs font-normal",
                                    formData.advisorReason.length < 10 ? "text-red-500" : "text-emerald-600"
                                )}>
                                    {formData.advisorReason.length} / 10文字以上
                                </span>
                            </Label>
                            <Textarea
                                value={formData.advisorReason}
                                onChange={(e) => {
                                    setFormData({ ...formData, advisorReason: e.target.value })
                                    if (errors.advisorReason) {
                                        setErrors({ ...errors, advisorReason: undefined })
                                    }
                                }}
                                placeholder="例：不動産投資の経験が豊富で、具体的なアドバイスをいただけそうだから"
                                rows={3}
                                className={cn(
                                    "resize-none border-slate-300",
                                    errors.advisorReason && "border-red-300 bg-red-50"
                                )}
                            />
                            {errors.advisorReason && (
                                <p className="text-xs text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.advisorReason}
                                </p>
                            )}
                        </div>

                        {/* Question 2 */}
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-900 flex items-center justify-between">
                                <span>2）アドバイザーとお話したい内容（最大3つ）</span>
                                <span className={cn(
                                    "text-xs font-normal",
                                    formData.discussionTopics.length < 20 ? "text-red-500" : "text-emerald-600"
                                )}>
                                    {formData.discussionTopics.length} / 20文字以上
                                </span>
                            </Label>
                            <Textarea
                                value={formData.discussionTopics}
                                onChange={(e) => {
                                    setFormData({ ...formData, discussionTopics: e.target.value })
                                    if (errors.discussionTopics) {
                                        setErrors({ ...errors, discussionTopics: undefined })
                                    }
                                }}
                                placeholder={`例：\n1. 初めての不動産投資の進め方\n2. 融資戦略の立て方\n3. 収益物件の選定基準`}
                                rows={5}
                                className={cn(
                                    "resize-none border-slate-300",
                                    errors.discussionTopics && "border-red-300 bg-red-50"
                                )}
                            />
                            {errors.discussionTopics && (
                                <p className="text-xs text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.discussionTopics}
                                </p>
                            )}
                        </div>

                        {/* Question 3 */}
                        <div className="space-y-2">
                            <Label className="text-sm font-bold text-slate-900 flex items-center justify-between">
                                <span>3）アドバイザー制度終了後にどんな結果を得たいか（GOAL）</span>
                                <span className={cn(
                                    "text-xs font-normal",
                                    formData.goalAfterProgram.length < 10 ? "text-red-500" : "text-emerald-600"
                                )}>
                                    {formData.goalAfterProgram.length} / 10文字以上
                                </span>
                            </Label>
                            <Textarea
                                value={formData.goalAfterProgram}
                                onChange={(e) => {
                                    setFormData({ ...formData, goalAfterProgram: e.target.value })
                                    if (errors.goalAfterProgram) {
                                        setErrors({ ...errors, goalAfterProgram: undefined })
                                    }
                                }}
                                placeholder="例：年間キャッシュフロー300万円を達成したい"
                                rows={4}
                                className={cn(
                                    "resize-none border-slate-300",
                                    errors.goalAfterProgram && "border-red-300 bg-red-50"
                                )}
                            />
                            {errors.goalAfterProgram && (
                                <p className="text-xs text-red-600 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {errors.goalAfterProgram}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex justify-center gap-4">
                    <Button
                        variant="outline"
                        onClick={() => router.back()}
                        disabled={isSubmitting}
                        className="w-40 h-12 font-bold border-slate-300"
                    >
                        キャンセル
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !isFormValid}
                        className={cn(
                            "w-auto h-12 font-bold px-8",
                            isFormValid && !isSubmitting
                                ? "bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white"
                                : "bg-slate-300 text-slate-400 cursor-not-allowed"
                        )}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                送信中...
                            </span>
                        ) : existingSurvey ? (
                            '修正提出（提出済みの内容を上書き）する'
                        ) : (
                            '提出する'
                        )}
                    </Button>
                </div>

                {/* Form Valid Indicator */}
                {isFormValid && (
                    <div className="mt-6 text-center">
                        <div className="inline-flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded-lg">
                            <CheckCircle className="h-4 w-4" />
                            全ての項目が入力されました
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

import { Suspense } from 'react'

export default function SurveySubmitPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 pb-24"></div>}>
            <SurveySubmitContent />
        </Suspense>
    )
}
