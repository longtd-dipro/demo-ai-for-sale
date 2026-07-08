// Dummy Data for Registered Events
import { Registration } from './ticket-system-types'

export interface RegisteredEvent {
  id: string
  eventId: string
  eventName: string
  eventDate: string
  eventEndDate: string
  location: string
  userName: string
  userEmail: string
  userType: '主登録' | '副登録' // Primary or Secondary registration
  paymentDate: string
  paymentDivision: '一緒に支払う' | '別々に支払う'
  paymentMethod: '銀行振込' | 'クレジットカード'
  amount: number
  status: '未払い' | '支払済み' | 'キャンセル待ち' | 'キャンセル済み' | '受付済み' | '未受付'
  registrationId: string
  ticketId: string
  canCancel: boolean
  hasReceipt: boolean
  isGroupRegistration: boolean
  groupMembers?: Array<{
    name: string
    email: string
    registrationType: '主登録' | '副登録'
    hasQR: boolean
    canViewQR: boolean
    ticketStatus: '発行済み' | '未発行' | '受取済み' | '取消済み'
  }>
  cancelledDate?: string
  cancellationFee?: number
  refundStatus?: '確認中' | '処理中' | '返金済'
  paymentUrl?: string
  paymentDeadline?: string
  paymentExpired?: boolean
}

// Current Registrations (10 records)
export const currentRegistrations: RegisteredEvent[] = [
  {
    id: 'reg-current-001',
    eventId: 'event-001',
    eventName: '不動産投資実践セミナー 第20回',
    eventDate: '2026-03-15',
    eventEndDate: '2026-03-16',
    location: '東京コンファレンスセンター',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-02-10',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 150000,
    status: '支払済み',
    registrationId: 'REG-001',
    ticketId: 'TICKET-001',
    canCancel: true,
    hasReceipt: true,
    isGroupRegistration: true,
    groupMembers: [
      { name: '山田太郎', email: 'yamada@example.com', registrationType: '主登録', hasQR: true, canViewQR: true, ticketStatus: '受取済み' },
      { name: '佐藤花子', email: 'sato@example.com', registrationType: '副登録', hasQR: true, canViewQR: false, ticketStatus: '受取済み' },
      { name: '鈴木一郎', email: 'suzuki@example.com', registrationType: '副登録', hasQR: true, canViewQR: false, ticketStatus: '発行済み' },
      { name: '高橋健太', email: 'takahashi@example.com', registrationType: '副登録', hasQR: true, canViewQR: false, ticketStatus: '発行済み' },
      { name: '田中美咲', email: 'tanaka@example.com', registrationType: '副登録', hasQR: false, canViewQR: false, ticketStatus: '未発行' },
      { name: '渡辺直樹', email: 'watanabe@example.com', registrationType: '副登録', hasQR: false, canViewQR: false, ticketStatus: '取消済み' },
    ]
  },
  {
    id: 'reg-current-002',
    eventId: 'event-002',
    eventName: 'VASマスタークラス 2026春',
    eventDate: '2026-03-25',
    eventEndDate: '2026-03-25',
    location: 'オンライン（Zoom）',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-02-15',
    paymentDivision: '一緒に支払う',
    paymentMethod: '銀行振込',
    amount: 85000,
    status: '支払済み',
    registrationId: 'REG-002',
    ticketId: 'TICKET-002',
    canCancel: true,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-003',
    eventId: 'event-003',
    eventName: '資産運用セミナー',
    eventDate: '2026-04-10',
    eventEndDate: '2026-04-10',
    location: '大阪国際会議場',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '副登録',
    paymentDate: '2026-02-20',
    paymentDivision: '別々に支払う',
    paymentMethod: 'クレジットカード',
    amount: 45000,
    status: '支払済み',
    registrationId: 'REG-003',
    ticketId: 'TICKET-003',
    canCancel: true,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-004',
    eventId: 'event-004',
    eventName: 'IVP定例会 2026年3月',
    eventDate: '2026-03-20',
    eventEndDate: '2026-03-20',
    location: '東京本社',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-02-18',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 0,
    status: '支払済み',
    registrationId: 'REG-004',
    ticketId: 'TICKET-004',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-005',
    eventId: 'event-005',
    eventName: '不動産投資基礎講座',
    eventDate: '2026-04-05',
    eventEndDate: '2026-04-05',
    location: '横浜みなとみらい',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-02-22',
    paymentDivision: '一緒に支払う',
    paymentMethod: '銀行振込',
    amount: 120000,
    status: '未払い',
    registrationId: 'REG-005',
    ticketId: 'TICKET-005',
    canCancel: true,
    hasReceipt: false,
    isGroupRegistration: false,
    paymentUrl: 'https://example.com/pay/123',
    paymentDeadline: '2026-04-01',
    paymentExpired: false
  },
  {
    id: 'reg-current-006',
    eventId: 'event-006',
    eventName: 'VOCメンバー限定交流会',
    eventDate: '2026-03-28',
    eventEndDate: '2026-03-28',
    location: '東京タワー近辺',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-02-25',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 15000,
    status: 'キャンセル待ち',
    registrationId: 'REG-006',
    ticketId: 'TICKET-006',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-007',
    eventId: 'event-007',
    eventName: '海外不動産投資セミナー',
    eventDate: '2026-05-15',
    eventEndDate: '2026-05-15',
    location: 'オンライン（Zoom）',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '副登録',
    paymentDate: '2026-02-28',
    paymentDivision: '別々に支払う',
    paymentMethod: '銀行振込',
    amount: 95000,
    status: '支払済み',
    registrationId: 'REG-007',
    ticketId: 'TICKET-007',
    canCancel: true,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-008',
    eventId: 'event-008',
    eventName: 'VAS活用ワークショップ',
    eventDate: '2026-04-20',
    eventEndDate: '2026-04-20',
    location: '名古屋国際会議場',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-03-01',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 65000,
    status: '支払済み',
    registrationId: 'REG-008',
    ticketId: 'TICKET-008',
    canCancel: true,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-009',
    eventId: 'event-009',
    eventName: '税務対策セミナー 2026',
    eventDate: '2026-06-10',
    eventEndDate: '2026-06-10',
    location: '福岡国際会議場',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-03-05',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 55000,
    status: 'キャンセル済み',
    registrationId: 'REG-009',
    ticketId: 'TICKET-009',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false,
    cancelledDate: '2026-03-10',
    cancellationFee: 5000,
    refundStatus: '確認中'
  },
  {
    id: 'reg-current-010',
    eventId: 'event-010',
    eventName: 'IVPアドバイザー研修',
    eventDate: '2026-04-30',
    eventEndDate: '2026-04-30',
    location: '東京本社',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2026-03-08',
    paymentDivision: '一緒に支払う',
    paymentMethod: '銀行振込',
    amount: 0,
    status: '支払済み',
    registrationId: 'REG-010',
    ticketId: 'TICKET-010',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false
  },
  {
    id: 'reg-current-011',
    eventId: 'event-011',
    eventName: 'VAS春季特別オンライン講座',
    eventDate: '2026-05-20',
    eventEndDate: '2026-05-20',
    location: 'オンライン（Zoom）',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '-',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 12000,
    status: '未払い',
    registrationId: 'REG-011',
    ticketId: 'TICKET-011',
    canCancel: true,
    hasReceipt: false,
    isGroupRegistration: false,
    paymentUrl: 'https://example.com/pay/expired',
    paymentDeadline: '2026-02-01',
    paymentExpired: true
  }
]

// Past Registrations (5 records)
export const pastRegistrations: RegisteredEvent[] = [
  {
    id: 'reg-past-001',
    eventId: 'event-past-001',
    eventName: '不動産投資実践セミナー 第19回',
    eventDate: '2026-01-20',
    eventEndDate: '2026-01-21',
    location: '東京コンファレンスセンター',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2025-12-15',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 150000,
    status: '受付済み',
    registrationId: 'REG-PAST-001',
    ticketId: 'TICKET-PAST-001',
    canCancel: false,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-past-002',
    eventId: 'event-past-002',
    eventName: 'VASマスタークラス 2025冬',
    eventDate: '2025-12-10',
    eventEndDate: '2025-12-10',
    location: 'オンライン（Zoom）',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2025-11-20',
    paymentDivision: '一緒に支払う',
    paymentMethod: '銀行振込',
    amount: 85000,
    status: '受付済み',
    registrationId: 'REG-PAST-002',
    ticketId: 'TICKET-PAST-002',
    canCancel: false,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-past-003',
    eventId: 'event-past-003',
    eventName: '年末税務セミナー',
    eventDate: '2025-12-25',
    eventEndDate: '2025-12-25',
    location: '大阪国際会議場',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '副登録',
    paymentDate: '2025-12-01',
    paymentDivision: '別々に支払う',
    paymentMethod: 'クレジットカード',
    amount: 45000,
    status: '受付済み',
    registrationId: 'REG-PAST-003',
    ticketId: 'TICKET-PAST-003',
    canCancel: false,
    hasReceipt: true,
    isGroupRegistration: false
  },
  {
    id: 'reg-past-004',
    eventId: 'event-past-004',
    eventName: 'IVP定例会 2025年12月',
    eventDate: '2025-12-15',
    eventEndDate: '2025-12-15',
    location: '東京本社',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2025-12-01',
    paymentDivision: '一緒に支払う',
    paymentMethod: 'クレジットカード',
    amount: 0,
    status: '未受付',
    registrationId: 'REG-PAST-004',
    ticketId: 'TICKET-PAST-004',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false
  },
  {
    id: 'reg-past-005',
    eventId: 'event-past-005',
    eventName: '資産運用セミナー 2025秋',
    eventDate: '2025-11-10',
    eventEndDate: '2025-11-10',
    location: '横浜みなとみらい',
    userName: '山田太郎',
    userEmail: 'yamada@example.com',
    userType: '主登録',
    paymentDate: '2025-10-20',
    paymentDivision: '一緒に支払う',
    paymentMethod: '銀行振込',
    amount: 120000,
    status: 'キャンセル済み',
    registrationId: 'REG-PAST-005',
    ticketId: 'TICKET-PAST-005',
    canCancel: false,
    hasReceipt: false,
    isGroupRegistration: false,
    cancelledDate: '2025-10-25',
    cancellationFee: 12000,
    refundStatus: '返金済'
  }
]

// Helper functions
export function getStatusColor(status: RegisteredEvent['status']): string {
  switch (status) {
    case '未払い': return 'text-red-600 bg-red-50 border-red-200'
    case '支払済み': return 'text-emerald-600 bg-emerald-50 border-emerald-200'
    case 'キャンセル待ち': return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'キャンセル済み': return 'text-slate-500 bg-slate-50 border-slate-200'
    case '受付済み': return 'text-blue-600 bg-blue-50 border-blue-200'
    case '未受付': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
  }
}

export function getUserTypeColor(userType: '主登録' | '副登録'): string {
  return userType === '主登録' ? 'bg-blue-600' : 'bg-slate-500'
}

export function getRefundStatusColor(status?: '確認中' | '処理中' | '返金済'): string {
  switch (status) {
    case '確認中': return 'text-orange-600 bg-orange-50 border-orange-200'
    case '処理中': return 'text-blue-600 bg-blue-50 border-blue-200'
    case '返金済': return 'text-emerald-700 bg-emerald-50 border-emerald-200 font-bold'
    default: return 'text-slate-600 bg-slate-50 border-slate-200'
  }
}
