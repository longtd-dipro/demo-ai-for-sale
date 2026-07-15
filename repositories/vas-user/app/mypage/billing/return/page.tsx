'use client'
export const dynamic = 'force-dynamic'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { loadPayments } from '@payjp/payments-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'

function BillingReturnInner() {
    const searchParams = useSearchParams()
    const secret = searchParams.get('setup_flow_client_secret')
    const [phase, setPhase] = useState<'loading' | 'ok' | 'fail' | 'missing'>('loading')
    const [detail, setDetail] = useState<string | null>(null)

    useEffect(() => {
        if (!secret) {
            setPhase('missing')
            return
        }

        let cancelled = false
        ;(async () => {
            const pk = process.env.NEXT_PUBLIC_PAYJP_PUBLIC_KEY
            if (!pk) {
                if (!cancelled) {
                    setPhase('fail')
                    setDetail('NEXT_PUBLIC_PAYJP_PUBLIC_KEY が未設定です。')
                }
                return
            }
            try {
                const payments = await loadPayments(pk)
                const flow = await payments.retrieveSetupFlow(secret)
                if (cancelled) return
                if (flow.status === 'succeeded') {
                    setPhase('ok')
                } else {
                    setPhase('fail')
                    setDetail(`ステータス: ${flow.status}`)
                }
            } catch (e) {
                if (!cancelled) {
                    setPhase('fail')
                    setDetail(e instanceof Error ? e.message : '結果の取得に失敗しました。')
                }
            }
        })()

        return () => {
            cancelled = true
        }
    }, [secret])

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="mx-auto max-w-lg">
                <Card className="border-t-4 border-t-blue-600 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-xl">カード登録結果</CardTitle>
                        <CardDescription>PAY.JP Setup Flow の状態を確認しました</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {phase === 'loading' && (
                            <div className="flex items-center gap-3 text-muted-foreground">
                                <Loader2 className="h-6 w-6 animate-spin" />
                                <span>確認しています…</span>
                            </div>
                        )}
                        {phase === 'missing' && (
                            <div className="flex items-start gap-3 text-amber-700">
                                <XCircle className="mt-0.5 h-6 w-6 shrink-0" />
                                <div>
                                    <p className="font-medium">クエリが見つかりません</p>
                                    <p className="text-sm text-muted-foreground">
                                        setup_flow_client_secret がありません。正しい return URL からアクセスしてください。
                                    </p>
                                </div>
                            </div>
                        )}
                        {phase === 'ok' && (
                            <div className="flex items-start gap-3 text-green-700">
                                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0" />
                                <div>
                                    <p className="font-medium">支払い方法の登録が完了しました</p>
                                    <p className="text-sm text-muted-foreground">
                                        バックエンドで Customer に紐づいた Payment Method を保存したうえで、請求画面の表示を更新してください。
                                    </p>
                                </div>
                            </div>
                        )}
                        {phase === 'fail' && (
                            <div className="flex items-start gap-3 text-destructive">
                                <XCircle className="mt-0.5 h-6 w-6 shrink-0" />
                                <div>
                                    <p className="font-medium">完了を確認できませんでした</p>
                                    {detail && <p className="text-sm opacity-90">{detail}</p>}
                                </div>
                            </div>
                        )}
                        <Button asChild className="w-full">
                            <Link href="/mypage/billing">請求情報へ戻る</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default function BillingReturnPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-background">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            }
        >
            <BillingReturnInner />
        </Suspense>
    )
}
