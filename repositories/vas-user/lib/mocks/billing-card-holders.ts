/** 請求画面用モック: 本人と共同利用者のカード表示（実装時は API に置き換え） */
export type BillingCardSnapshot = {
    brand: string
    last4: string
    holder: string
    exp: string
    updatedAt: string
}

export type BillingCardHolder = {
    id: string
    kind: 'self' | 'joint'
    displayName: string
    subtitle: string
    canEdit: boolean
    card: BillingCardSnapshot | null
}

export const BILLING_CARD_HOLDERS: BillingCardHolder[] = [
    {
        id: 'self',
        kind: 'self',
        displayName: '自分（契約代表）',
        subtitle: 'お客様ご本人の登録カード',
        canEdit: true,
        card: {
            brand: 'VISA',
            last4: '1234',
            holder: 'TARO YAMADA',
            exp: '08/28',
            updatedAt: '2024/02/01',
        },
    },
    {
        id: 'joint-1',
        kind: 'joint',
        displayName: '山田 花子',
        subtitle: '共同利用者 · 一緒に支払う',
        canEdit: false,
        card: {
            brand: 'MASTERCARD',
            last4: '9012',
            holder: 'HANAKO YAMADA',
            exp: '11/27',
            updatedAt: '2024/01/18',
        },
    },
    {
        id: 'joint-2',
        kind: 'joint',
        displayName: '佐藤 健一',
        subtitle: '共同利用者 · 別々に支払う',
        canEdit: false,
        card: null,
    },
]
