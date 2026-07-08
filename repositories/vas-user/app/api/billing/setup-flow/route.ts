import { NextResponse } from 'next/server'

/**
 * PAY.JP v2 Setup Flow を作成し、埋め込み Payment Widgets 用の client_secret を返します。
 * @see https://docs.pay.jp/v2/guide/payments/setupflow
 *
 * 必要な環境変数:
 * - PAYJP_SECRET_KEY … 秘密鍵（サーバーのみ）
 * - PAYJP_CUSTOMER_ID … 登録先の PAY.JP Customer ID（ログインユーザーに紐づく ID をバックエンドで解決して渡す想定）
 */
export async function POST() {
    const secretKey = process.env.PAYJP_SECRET_KEY
    let customerId = process.env.PAYJP_CUSTOMER_ID

    if (!secretKey) {
        return NextResponse.json(
            { error: 'PAYJP_SECRET_KEY が設定されていません。' },
            { status: 503 },
        )
    }

    if (!customerId && process.env.PAYJP_AUTO_CREATE_CUSTOMER === 'true') {
        const cr = await fetch('https://api.pay.jp/v2/customers', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}),
        })
        const created = (await cr.json().catch(() => ({}))) as { id?: string; message?: string }
        if (!cr.ok || !created.id) {
            return NextResponse.json(
                {
                    error: 'PAY.JP の顧客を自動作成できませんでした。',
                    detail: created.message ?? cr.statusText,
                },
                { status: 502 },
            )
        }
        customerId = created.id
    }

    if (!customerId) {
        return NextResponse.json(
            {
                error:
                    'PAYJP_CUSTOMER_ID が設定されていません。本番ではログインユーザーに紐づく Customer ID を返してください。ローカル検証時は .env に PAYJP_AUTO_CREATE_CUSTOMER=true を追加すると顧客を自動作成します。',
            },
            { status: 503 },
        )
    }

    const res = await fetch('https://api.pay.jp/v2/setup_flows', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            customer: customerId,
            payment_method_types: ['card'],
        }),
    })

    const body = (await res.json().catch(() => ({}))) as {
        client_secret?: string
        id?: string
        message?: string
    }

    if (!res.ok) {
        return NextResponse.json(
            {
                error: 'Setup Flow の作成に失敗しました。',
                detail: body?.message ?? res.statusText,
            },
            { status: 502 },
        )
    }

    if (!body.client_secret) {
        return NextResponse.json({ error: 'client_secret を取得できませんでした。' }, { status: 502 })
    }

    return NextResponse.json({
        client_secret: body.client_secret,
        setup_flow_id: body.id,
    })
}
