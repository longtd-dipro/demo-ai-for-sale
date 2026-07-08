'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { CreditCard, ShieldCheck, ArrowLeft, Eye, Lock, Loader2 } from 'lucide-react'
import { PayjpSetupEmbed } from '@/components/billing/PayjpSetupEmbed'
import { BillingPaymentFormMock } from '@/components/billing/BillingPaymentFormMock'
import type { MockCardSubmitPayload } from '@/components/billing/BillingPaymentFormMock'
import {
    BILLING_CARD_HOLDERS,
    type BillingCardHolder,
    type BillingCardSnapshot,
} from '@/lib/mocks/billing-card-holders'
import { cn } from '@/lib/utils'

export default function BillingPage() {
    const [holders, setHolders] = useState<BillingCardHolder[]>(BILLING_CARD_HOLDERS)
    const [selectedId, setSelectedId] = useState<string>('self')
    const [embedMode, setEmbedMode] = useState<'closed' | 'payjp' | 'demo'>('closed')
    const [embedSecret, setEmbedSecret] = useState<string | null>(null)
    const [embedLoading, setEmbedLoading] = useState(false)
    const [embedError, setEmbedError] = useState<string | null>(null)
    const payjpSectionRef = useRef<HTMLDivElement>(null)

    const hasPublicKey = Boolean(process.env.NEXT_PUBLIC_PAYJP_PUBLIC_KEY?.trim())

    useEffect(() => {
        if (embedMode !== 'closed' || embedError) {
            payjpSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
    }, [embedMode, embedSecret, embedError])

    const selected = useMemo(
        () => holders.find((h) => h.id === selectedId) ?? holders[0],
        [holders, selectedId],
    )

    const openDemoForm = () => {
        setEmbedError(null)
        setEmbedSecret(null)
        setEmbedMode('demo')
        toast.message('モックの埋め込みフォームを表示しています（キー不要）')
    }

    const openEmbeddedRegistration = async () => {
        setEmbedError(null)
        setEmbedSecret(null)
        setEmbedMode('closed')
        if (!hasPublicKey) {
            const msg =
                'NEXT_PUBLIC_PAYJP_PUBLIC_KEY が未設定です。.env に設定するか、「モックで試す」をご利用ください。'
            setEmbedError(msg)
            toast.error(msg)
            return
        }
        setEmbedLoading(true)
        try {
            const res = await fetch('/api/billing/setup-flow', { method: 'POST' })
            const data = (await res.json().catch(() => ({}))) as { client_secret?: string; error?: string; detail?: string }
            if (!res.ok) {
                const msg = data.error ?? data.detail ?? 'セットアップフローの取得に失敗しました。'
                setEmbedError(msg)
                toast.error(msg)
                return
            }
            if (!data.client_secret) {
                const msg = 'client_secret を受け取れませんでした。'
                setEmbedError(msg)
                toast.error(msg)
                return
            }
            setEmbedSecret(data.client_secret)
            setEmbedMode('payjp')
            toast.success('PAY.JP のフォームを表示します')
        } catch {
            const msg = '通信に失敗しました。'
            setEmbedError(msg)
            toast.error(msg)
        } finally {
            setEmbedLoading(false)
        }
    }

    const closeEmbed = () => {
        setEmbedMode('closed')
        setEmbedSecret(null)
        setEmbedError(null)
    }

    const handleMockSuccess = (payload: MockCardSubmitPayload) => {
        const expDisplay = payload.exp.includes('/') ? payload.exp : `${payload.exp.slice(0, 2)}/${payload.exp.slice(2, 4)}`
        setHolders((prev) =>
            prev.map((h) =>
                h.id === 'self'
                    ? {
                          ...h,
                          card: {
                              brand: payload.brand,
                              last4: payload.last4,
                              holder: payload.holder.toUpperCase(),
                              exp: expDisplay.replace(/\s/g, ''),
                              updatedAt: new Date().toLocaleDateString('ja-JP'),
                          },
                      }
                    : h,
            ),
        )
        closeEmbed()
        toast.success('デモ登録が完了しました（PAY.JP 未接続・実決済なし）')
    }

    const removeSelfCard = () => {
        setHolders((prev) =>
            prev.map((h) => (h.id === 'self' ? { ...h, card: null } : h)),
        )
    }

    const CardVisual = ({ card }: { card: BillingCardSnapshot }) => (
        <div className="relative w-full max-w-md overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-white shadow-lg">
            <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 h-24 w-24 rounded-full bg-white/5" />
            <div className="relative z-10 w-full">
                <div className="mb-8 flex items-start justify-between">
                    <CreditCard className="h-8 w-8 text-white/80" />
                    <span className="font-mono text-lg font-bold italic opacity-90">{card.brand}</span>
                </div>
                <div className="mb-6">
                    <p className="mb-1 text-xs tracking-wider text-white/60">CARD NUMBER</p>
                    <p className="font-mono text-xl tracking-widest md:text-2xl">**** **** **** {card.last4}</p>
                </div>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="mb-0.5 text-[10px] tracking-wider text-white/60">CARD HOLDER</p>
                        <p className="font-mono text-sm uppercase tracking-wider">{card.holder}</p>
                    </div>
                    <div className="text-right">
                        <p className="mb-0.5 text-[10px] tracking-wider text-white/60">EXPIRES</p>
                        <p className="font-mono text-sm tracking-widest">{card.exp}</p>
                    </div>
                </div>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="mb-6">
                <Link
                    href="/mypage"
                    className="inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-blue-600"
                >
                    <ArrowLeft className="mr-1 h-4 w-4" />
                    マイページに戻る
                </Link>
            </div>

            <div className="mx-auto max-w-3xl">
                <div className="mb-8">
                    <h1 className="mb-2 text-3xl font-bold">請求情報（クレジットカード管理）</h1>
                    <p className="text-muted-foreground">
                        ご本人および共同利用者の登録カードを確認できます。共同利用者のカードは閲覧のみです。
                    </p>
                    <p className="mt-2 text-sm">
                        <Link href="/mypage/joint-users" className="text-blue-600 underline-offset-4 hover:underline">
                            共同利用者の管理へ
                        </Link>
                    </p>
                </div>

                <Alert className="mb-6 border-slate-200 bg-slate-50">
                    <ShieldCheck className="h-4 w-4 text-slate-500" />
                    <AlertDescription className="text-xs text-slate-600">
                        カード番号等の機密情報は{' '}
                        <a
                            href="https://docs.pay.jp/v2/guide/payments/paymentwidgets"
                            className="font-medium text-blue-600 underline underline-offset-2"
                            target="_blank"
                            rel="noreferrer"
                        >
                            PAY.JP Payment Widgets
                        </a>
                        によりトークン化され、当社サーバーには生のカードデータを保存しません。
                    </AlertDescription>
                </Alert>

                <Card className="mb-6 overflow-hidden border-t-4 border-t-blue-600 shadow-sm">
                    <CardHeader className="border-b bg-slate-50/60 pb-4">
                        <CardTitle className="text-lg">表示する登録者</CardTitle>
                        <CardDescription>本人または共同利用者を選ぶと、その方のカード情報（下4桁など）を表示します。</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <Select value={selectedId} onValueChange={setSelectedId}>
                                <SelectTrigger className="w-full sm:max-w-md" size="default">
                                    <SelectValue placeholder="選択してください" />
                                </SelectTrigger>
                                <SelectContent>
                                    {holders.map((h) => (
                                        <SelectItem key={h.id} value={h.id}>
                                            {h.displayName}
                                            {!h.canEdit ? '（閲覧のみ）' : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {!selected.canEdit && (
                                <Badge variant="secondary" className="w-fit gap-1 font-normal">
                                    <Eye className="h-3.5 w-3.5" />
                                    閲覧のみ
                                </Badge>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {!selected.canEdit && (
                    <Alert className="mb-6 border-amber-200 bg-amber-50 text-amber-950">
                        <Lock className="h-4 w-4 text-amber-700" />
                        <AlertDescription className="text-xs text-amber-900">
                            {selected.displayName}さんのカードは参照のみです。登録・変更・削除は本人のみが行えます。
                        </AlertDescription>
                    </Alert>
                )}

                <Card className="mb-8 overflow-hidden border shadow-sm">
                    <CardHeader className="bg-slate-50/50 pb-6">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <CardTitle className="text-xl">{selected.displayName}のカード</CardTitle>
                            {selected.card ? (
                                <Badge variant="outline" className="border-green-200 bg-green-50 px-3 py-1 text-green-700">
                                    登録あり
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600">
                                    未登録
                                </Badge>
                            )}
                        </div>
                        <CardDescription>{selected.subtitle}</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-8 pt-2">
                        {selected.card ? (
                            <CardVisual card={selected.card} />
                        ) : (
                            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
                                <CreditCard className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                                <p className="text-sm font-medium text-slate-700">クレジットカードは登録されていません</p>
                                {selected.canEdit && (
                                    <p className="mx-auto mt-2 max-w-sm text-xs text-muted-foreground">
                                        下の埋め込みフォームから PAY.JP 経由で登録できます。
                                    </p>
                                )}
                            </div>
                        )}

                        {selected.canEdit && (
                            <div ref={payjpSectionRef} className="scroll-mt-24 space-y-4" id="billing-payjp-section">
                                <div className="border-t pt-6">
                                    <h3 className="mb-2 text-sm font-semibold text-slate-900">カードの登録・変更</h3>
                                    <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
                                        <strong className="text-slate-700">モック</strong>
                                        では API キーなしで埋め込み風 UI を試せます。
                                        <strong className="text-slate-700"> PAY.JP</strong>
                                        は Setup Flow の本番埋め込みです（
                                        <a
                                            href="https://docs.pay.jp/v2/guide/payments/setupflow"
                                            className="text-blue-600 underline underline-offset-2"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            ドキュメント
                                        </a>
                                        ）。本番用には{' '}
                                        <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_PAYJP_PUBLIC_KEY</code>・
                                        <code className="rounded bg-slate-100 px-1">PAYJP_SECRET_KEY</code>・
                                        <code className="rounded bg-slate-100 px-1">PAYJP_CUSTOMER_ID</code>
                                        （または <code className="rounded bg-slate-100 px-1">PAYJP_AUTO_CREATE_CUSTOMER=true</code>）を設定してください。
                                    </p>
                                    {!hasPublicKey && (
                                        <Alert className="mb-4 border-blue-200 bg-blue-50/90 py-2">
                                            <AlertDescription className="text-xs text-blue-950">
                                                PAY.JP 公開鍵が未設定です。下の <strong>モックで試す</strong> ならキー不要でフォームを開けます。
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {embedError && (
                                        <Alert variant="destructive" className="mb-4 py-2">
                                            <AlertDescription className="text-xs">{embedError}</AlertDescription>
                                        </Alert>
                                    )}
                                    {embedMode === 'closed' ? (
                                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                className="border-indigo-200 bg-indigo-50 text-indigo-950 hover:bg-indigo-100"
                                                onClick={openDemoForm}
                                            >
                                                モックで試す（キー不要）
                                            </Button>
                                            <Button
                                                type="button"
                                                className="bg-blue-600 hover:bg-blue-700"
                                                onClick={openEmbeddedRegistration}
                                                disabled={embedLoading || !hasPublicKey}
                                                title={!hasPublicKey ? 'NEXT_PUBLIC_PAYJP_PUBLIC_KEY を設定してください' : undefined}
                                            >
                                                {embedLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        準備中…
                                                    </>
                                                ) : selected.card ? (
                                                    'PAY.JP で更新（本番フォーム）'
                                                ) : (
                                                    'PAY.JP で登録（本番フォーム）'
                                                )}
                                            </Button>
                                        </div>
                                    ) : embedMode === 'demo' ? (
                                        <BillingPaymentFormMock onCancel={closeEmbed} onSuccess={handleMockSuccess} />
                                    ) : embedSecret ? (
                                        <PayjpSetupEmbed key={embedSecret} clientSecret={embedSecret} onCancel={closeEmbed} />
                                    ) : null}
                                </div>

                                {selected.card && embedMode === 'closed' && (
                                    <div className="flex flex-col gap-3 border-t pt-6 md:flex-row">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="flex-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                            onClick={removeSelfCard}
                                        >
                                            クレジットカードを削除する（デモ）
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>

                    {selected.card && (
                        <CardFooter
                            className={cn(
                                'justify-center border-t py-4 text-xs text-muted-foreground',
                                selected.canEdit ? 'bg-slate-50/50' : 'bg-amber-50/30',
                            )}
                        >
                            最終更新日：{selected.card.updatedAt}
                            {!selected.canEdit && ' · 他者のカードのため編集不可'}
                        </CardFooter>
                    )}
                </Card>

                <div className="rounded-lg border bg-white p-6 text-center">
                    <h4 className="mb-4 font-medium">お困りですか？</h4>
                    <div className="flex flex-wrap justify-center gap-4 text-sm">
                        <Link href="/mypage/joint-users" className="text-blue-600 hover:underline">
                            共同利用者について
                        </Link>
                        <span className="text-slate-300">|</span>
                        <a href="#" className="text-blue-600 hover:underline">
                            よくある質問
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}
