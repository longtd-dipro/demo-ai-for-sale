'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { CreditCard, Loader2, Sparkles } from 'lucide-react'

export type MockCardSubmitPayload = {
    last4: string
    holder: string
    exp: string
    brand: string
}

type BillingPaymentFormMockProps = {
    onCancel: () => void
    onSuccess: (payload: MockCardSubmitPayload) => void
}

function digitsOnly(s: string) {
    return s.replace(/\D/g, '')
}

export function BillingPaymentFormMock({ onCancel, onSuccess }: BillingPaymentFormMockProps) {
    const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
    const [expiry, setExpiry] = useState('12/30')
    const [cvc, setCvc] = useState('123')
    const [holder, setHolder] = useState('TARO YAMADA')
    const [submitting, setSubmitting] = useState(false)
    const [fieldError, setFieldError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setFieldError(null)
        const num = digitsOnly(cardNumber)
        if (num.length < 14) {
            setFieldError('カード番号を入力してください（デモは14桁以上で可）。')
            return
        }
        if (!holder.trim()) {
            setFieldError('カード名義を入力してください。')
            return
        }
        const exp = expiry.trim()
        if (!/^\d{2}\s*\/\s*\d{2}$/.test(exp)) {
            setFieldError('有効期限は MM / YY 形式で入力してください。')
            return
        }
        if (digitsOnly(cvc).length < 3) {
            setFieldError('セキュリティコードを入力してください。')
            return
        }

        setSubmitting(true)
        await new Promise((r) => setTimeout(r, 900))
        const last4 = num.slice(-4)
        const brand = num.startsWith('5') ? 'MASTERCARD' : 'VISA'
        const expNorm = exp.replace(/\s/g, '')
        onSuccess({
            last4,
            holder: holder.trim(),
            exp: expNorm,
            brand,
        })
        setSubmitting(false)
    }

    return (
        <div className="space-y-4 rounded-lg border border-indigo-200/80 bg-gradient-to-b from-indigo-50/40 to-white p-4 shadow-sm ring-1 ring-indigo-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">埋め込み決済フォーム（シミュレーション）</p>
                <Badge variant="secondary" className="gap-1 border border-amber-300/80 bg-amber-50 text-amber-900">
                    <Sparkles className="h-3 w-3" />
                    デモ · APIキー不要
                </Badge>
            </div>
            <Alert className="border-blue-200 bg-blue-50/80 py-2 text-blue-950">
                <CreditCard className="h-4 w-4 text-blue-700" />
                <AlertDescription className="text-xs leading-relaxed">
                    PAY.JP の実通信は行いません。UI の動き確認・画面収録用です。本番では{' '}
                    <code className="rounded bg-white/80 px-1 font-mono text-[11px]">NEXT_PUBLIC_PAYJP_PUBLIC_KEY</code> 等を設定し、左の「PAY.JP
                    で表示」をご利用ください。
                </AlertDescription>
            </Alert>

            <form onSubmit={handleSubmit} className="space-y-4">
                {fieldError && (
                    <Alert variant="destructive" className="py-2">
                        <AlertDescription className="text-xs">{fieldError}</AlertDescription>
                    </Alert>
                )}

                <div className="space-y-2">
                    <Label htmlFor="mock-card-number">カード番号</Label>
                    <Input
                        id="mock-card-number"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="font-mono tracking-wide"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="mock-exp">有効期限</Label>
                        <Input
                            id="mock-exp"
                            placeholder="MM / YY"
                            value={expiry}
                            onChange={(e) => setExpiry(e.target.value)}
                            className="font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="mock-cvc">セキュリティコード</Label>
                        <Input
                            id="mock-cvc"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="123"
                            value={cvc}
                            onChange={(e) => setCvc(e.target.value)}
                            className="font-mono"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="mock-holder">カード名義人</Label>
                    <Input
                        id="mock-holder"
                        placeholder="TARO YAMADA"
                        value={holder}
                        onChange={(e) => setHolder(e.target.value)}
                        className="font-mono uppercase"
                    />
                </div>

                <div className="flex flex-col gap-2 border-t border-slate-200/80 pt-4 sm:flex-row sm:justify-end">
                    <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
                        キャンセル
                    </Button>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={submitting}>
                        {submitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                処理中（デモ）…
                            </>
                        ) : (
                            'デモで登録を完了する'
                        )}
                    </Button>
                </div>
            </form>
        </div>
    )
}
