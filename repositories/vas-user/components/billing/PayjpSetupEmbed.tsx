'use client'

import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { loadPayments } from '@payjp/payments-js'
import type { PayjpPaymentForm, PayjpWidgets } from '@payjp/payments-js'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'

type PayjpSetupEmbedProps = {
    clientSecret: string
    returnPath?: string
    onCancel: () => void
}

function doubleRequestAnimationFrame(): Promise<void> {
    return new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve())
        })
    })
}

export function PayjpSetupEmbed({ clientSecret, returnPath = '/mypage/billing/return', onCancel }: PayjpSetupEmbedProps) {
    const mountRef = useRef<HTMLDivElement>(null)
    const widgetsRef = useRef<PayjpWidgets | null>(null)
    const formRef = useRef<PayjpPaymentForm | null>(null)
    const [ready, setReady] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [message, setMessage] = useState<string | null>(null)

    useLayoutEffect(() => {
        let disposed = false
        setReady(false)
        setMessage(null)
        widgetsRef.current = null
        formRef.current = null

        const run = async () => {
            await doubleRequestAnimationFrame()
            if (disposed) return
            const el = mountRef.current
            if (!el) {
                setMessage('フォームの表示領域が見つかりません。画面を再読み込みしてください。')
                return
            }

            const pk = process.env.NEXT_PUBLIC_PAYJP_PUBLIC_KEY
            if (!pk) {
                setMessage('NEXT_PUBLIC_PAYJP_PUBLIC_KEY が未設定です。')
                return
            }

            try {
                const payments = await loadPayments(pk)
                if (disposed || !mountRef.current) return
                const mountNode = mountRef.current
                const widgets = payments.widgets({ clientSecret, locale: 'ja' })
                widgetsRef.current = widgets
                const form = widgets.createForm('payment', {
                    layout: 'tab',
                    fields: { billingDetails: 'auto' },
                    paymentMethodOrder: ['card'],
                })
                formRef.current = form
                form.mount(mountNode)
                const onReady = () => {
                    if (!disposed) setReady(true)
                }
                form.on('ready', onReady)
            } catch (e) {
                if (!disposed) {
                    setMessage(e instanceof Error ? e.message : 'フォームの初期化に失敗しました。')
                }
            }
        }

        void run()

        return () => {
            disposed = true
            try {
                formRef.current?.unmount()
            } catch {
                /* ignore */
            }
            formRef.current = null
            widgetsRef.current = null
        }
    }, [clientSecret])

    const handleConfirm = useCallback(async () => {
        const widgets = widgetsRef.current
        if (!widgets) return
        setSubmitting(true)
        setMessage(null)
        try {
            const origin = window.location.origin
            const result = await widgets.confirmSetup({
                return_url: `${origin}${returnPath}`,
            })
            if (result.error) {
                setMessage(result.error.message ?? '登録を完了できませんでした。')
            }
        } catch (e) {
            setMessage(e instanceof Error ? e.message : '登録を完了できませんでした。')
        } finally {
            setSubmitting(false)
        }
    }, [returnPath])

    return (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-slate-800">PAY.JP 埋め込みフォーム（Payment Widgets）</p>
            {message && (
                <Alert variant="destructive" className="py-2">
                    <AlertDescription className="text-xs">{message}</AlertDescription>
                </Alert>
            )}
            <div ref={mountRef} className="min-h-[200px] w-full" />
            {!ready && !message && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    フォームを読み込み中です…
                </div>
            )}
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                    キャンセル
                </Button>
                <Button type="button" onClick={handleConfirm} disabled={!ready || submitting}>
                    {submitting ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            処理中…
                        </>
                    ) : (
                        '登録を確定する'
                    )}
                </Button>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
                3-D セキュア等が必要な場合は PAY.JP の画面へ遷移し、完了後に return URL へ戻ります（
                <a
                    href="https://docs.pay.jp/v2/guide/payments/paymentwidgets"
                    className="text-blue-600 underline underline-offset-2"
                    target="_blank"
                    rel="noreferrer"
                >
                    Payment Widgets
                </a>
                ／
                <a
                    href="https://docs.pay.jp/v2/guide/payments/setupflow"
                    className="text-blue-600 underline underline-offset-2"
                    target="_blank"
                    rel="noreferrer"
                >
                    Setup Flow
                </a>
                ）。
            </p>
        </div>
    )
}
