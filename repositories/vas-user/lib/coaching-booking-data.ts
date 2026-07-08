/**
 * Coaching Booking - shared types and mock store (Spec v3)
 * Booking table: advisor_user_id, client_user_id, session_number, duration, scheduled_at, method, status
 */

export type BookingStatus = '予約済み' | '日程未確定' | '完了' | 'キャンセル'

export type BookingRecord = {
  id: number
  booking_group_id: number
  advisor_user_id: string
  advisor_name: string
  advisor_avatar: string
  client_user_id: string
  client_name: string
  session_number: number
  category: string
  duration: number | null // 分。第1回必須、第2回以降 optional
  scheduled_at: string | null // ISO datetime
  method: string | null // Zoom / 電話
  status: BookingStatus
  price: number | null
  satisfaction_rating: number | null // 1-5 star satisfaction score
  created_at: string
  updated_at: string
}

// Current user (mock). In real app from auth.
export const CURRENT_USER = {
  id: 'user-client-1',
  name: '太陽 様',
  isAdvisory: true, // has badge IVPアドバイザリー → can see /mypage/advisory
  advisorId: 'tanaka' as string | null, // when isAdvisory, which advisor profile (for 自分が担当するセッション)
}

// Mock advisor users (for display names / avatar)
export const MOCK_ADVISORS: Record<string, { name: string; avatar: string }> = {
  tanaka: { name: '田中 一郎', avatar: '👨‍💼' },
  sato: { name: '佐藤 美咲', avatar: '👩‍💼' },
  suzuki: { name: '鈴木 健太', avatar: '👨‍💼' },
  yamamoto: { name: '山本 花子', avatar: '👩‍💼' },
}

// In-memory store for demo. Replace with API.
let bookingIdCounter = 100
let groupIdCounter = 10

const bookingsStore: BookingRecord[] = []

function nextId() {
  return ++bookingIdCounter
}
function nextGroupId() {
  return ++groupIdCounter
}

/** Get bookings where current user is client */
export function getBookingsByClient(clientUserId: string): BookingRecord[] {
  return bookingsStore.filter((b) => b.client_user_id === clientUserId)
}

/** Get bookings where current user is advisor */
export function getBookingsByAdvisor(advisorUserId: string): BookingRecord[] {
  return bookingsStore.filter((b) => b.advisor_user_id === advisorUserId)
}

/** Create N booking records (session 1 = 予約済み with schedule, session 2+ = 日程未確定) */
export function createBookingGroup(params: {
  advisor_user_id: string
  advisor_name: string
  advisor_avatar: string
  client_user_id: string
  client_name: string
  category: string
  sessions: Array<{ sessionNumber: number; duration: number | null; price: number }>
  firstSessionScheduledAt: string | null
  firstSessionMethod: string | null
}): BookingRecord[] {
  const groupId = nextGroupId()
  const now = new Date().toISOString()
  const records: BookingRecord[] = []

  params.sessions.forEach((s, idx) => {
    const isFirst = idx === 0
    const record: BookingRecord = {
      id: nextId(),
      booking_group_id: groupId,
      advisor_user_id: params.advisor_user_id,
      advisor_name: params.advisor_name,
      advisor_avatar: params.advisor_avatar,
      client_user_id: params.client_user_id,
      client_name: params.client_name,
      session_number: s.sessionNumber,
      category: params.category,
      duration: s.duration,
      scheduled_at: isFirst ? params.firstSessionScheduledAt : null,
      method: isFirst ? params.firstSessionMethod : null,
      status: isFirst && params.firstSessionScheduledAt ? '予約済み' : '日程未確定',
      price: s.price,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    }
    records.push(record)
    bookingsStore.push(record)
  })

  return records
}

/** Update schedule for a booking (日程を登録する) */
export function updateBookingSchedule(
  bookingId: number,
  scheduledAt: string,
  method: string
): BookingRecord | null {
  const b = bookingsStore.find((x) => x.id === bookingId)
  if (!b) return null
  b.scheduled_at = scheduledAt
  b.method = method
  b.status = '予約済み'
  b.updated_at = new Date().toISOString()
  return b
}

/** Get single booking by id */
export function getBookingById(id: number): BookingRecord | null {
  return bookingsStore.find((b) => b.id === id) ?? null
}

// Seed initial data so list is not empty
function seed() {
  const now = new Date().toISOString()
  const clientId = CURRENT_USER.id
  const clientName = CURRENT_USER.name

  const seedData: BookingRecord[] = [
    {
      id: 1,
      booking_group_id: 1,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 1,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: '2026-02-15T14:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 2,
      booking_group_id: 1,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 2,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: null,
      method: null,
      status: '日程未確定',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // Additional upcoming sessions for current user
    {
      id: 18,
      booking_group_id: 16,
      advisor_user_id: 'yamamoto',
      advisor_name: '山本 花子',
      advisor_avatar: '👩‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 1,
      category: 'ライフプラン相談',
      duration: 90,
      scheduled_at: '2026-03-10T11:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 19,
      booking_group_id: 16,
      advisor_user_id: 'yamamoto',
      advisor_name: '山本 花子',
      advisor_avatar: '👩‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 2,
      category: 'ライフプラン相談',
      duration: 90,
      scheduled_at: null,
      method: null,
      status: '日程未確定',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 20,
      booking_group_id: 17,
      advisor_user_id: 'sato',
      advisor_name: '佐藤 美咲',
      advisor_avatar: '👩‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 2,
      category: '不動産投資相談',
      duration: 60,
      scheduled_at: '2026-03-18T14:00:00+09:00',
      method: '電話',
      status: '予約済み',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 21,
      booking_group_id: 18,
      advisor_user_id: 'suzuki',
      advisor_name: '鈴木 健太',
      advisor_avatar: '👨‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 2,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: '2026-03-25T10:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 22,
      booking_group_id: 18,
      advisor_user_id: 'suzuki',
      advisor_name: '鈴木 健太',
      advisor_avatar: '👨‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 3,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: null,
      method: null,
      status: '日程未確定',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: 3,
      booking_group_id: 2,
      advisor_user_id: 'sato',
      advisor_name: '佐藤 美咲',
      advisor_avatar: '👩‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 1,
      category: '不動産投資相談',
      duration: 90,
      scheduled_at: '2026-01-25T16:00:00+09:00',
      method: '電話',
      status: '完了',
      price: 25000,
      satisfaction_rating: 5,
      created_at: now,
      updated_at: now,
    },
    {
      id: 4,
      booking_group_id: 3,
      advisor_user_id: 'suzuki',
      advisor_name: '鈴木 健太',
      advisor_avatar: '👨‍💼',
      client_user_id: clientId,
      client_name: clientName,
      session_number: 1,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: '2026-01-10T10:00:00+09:00',
      method: 'Zoom',
      status: '完了',
      price: 18000,
      satisfaction_rating: 4,
      created_at: now,
      updated_at: now,
    },
    // Advisory side - March 2026 dummy data (all statuses, multiple clients)
    // id: 5 – 予約済み
    {
      id: 5,
      booking_group_id: 4,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-1',
      client_name: '山田 花子',
      session_number: 1,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: '2026-03-01T09:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 6 – 日程未確定 (no date)
    {
      id: 6,
      booking_group_id: 4,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-1',
      client_name: '山田 花子',
      session_number: 2,
      category: '資産形成相談',
      duration: null,
      scheduled_at: null,
      method: null,
      status: '日程未確定',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 7 – 完了 on Mar 3
    {
      id: 7,
      booking_group_id: 5,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-2',
      client_name: '佐々木 健',
      session_number: 1,
      category: '不動産投資相談',
      duration: 90,
      scheduled_at: '2026-03-03T10:00:00+09:00',
      method: '電話',
      status: '完了',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 8 – 予約済み on Mar 5
    {
      id: 8,
      booking_group_id: 6,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-3',
      client_name: '中村 美月',
      session_number: 1,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: '2026-03-05T14:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 9 – キャンセル on Mar 7
    {
      id: 9,
      booking_group_id: 7,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-4',
      client_name: '高橋 大輔',
      session_number: 1,
      category: '不動産投資相談',
      duration: 60,
      scheduled_at: '2026-03-07T11:00:00+09:00',
      method: 'Zoom',
      status: 'キャンセル',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 10 – 予約済み on Mar 10
    {
      id: 10,
      booking_group_id: 8,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-5',
      client_name: '伊藤 さくら',
      session_number: 2,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: '2026-03-10T15:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 11 – 完了 on Mar 12
    {
      id: 11,
      booking_group_id: 9,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-2',
      client_name: '佐々木 健',
      session_number: 2,
      category: '不動産投資相談',
      duration: 90,
      scheduled_at: '2026-03-12T10:00:00+09:00',
      method: '電話',
      status: '完了',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 12 – キャンセル on Mar 12 (same day, different client)
    {
      id: 12,
      booking_group_id: 10,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-6',
      client_name: '松本 陽子',
      session_number: 1,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: '2026-03-12T16:00:00+09:00',
      method: 'Zoom',
      status: 'キャンセル',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 13 – 予約済み on Mar 15
    {
      id: 13,
      booking_group_id: 11,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-3',
      client_name: '中村 美月',
      session_number: 2,
      category: 'キャッシュフロー相談',
      duration: 60,
      scheduled_at: '2026-03-15T13:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 14 – 日程未確定 on Mar 18
    {
      id: 14,
      booking_group_id: 12,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-7',
      client_name: '渡辺 拓也',
      session_number: 1,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: '2026-03-18T10:00:00+09:00',
      method: '電話',
      status: '日程未確定',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 15 – 予約済み on Mar 20
    {
      id: 15,
      booking_group_id: 13,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-8',
      client_name: '小林 美歌',
      session_number: 1,
      category: '不動産投資相談',
      duration: 90,
      scheduled_at: '2026-03-20T14:00:00+09:00',
      method: 'Zoom',
      status: '予約済み',
      price: 25000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 16 – 完了 on Mar 25
    {
      id: 16,
      booking_group_id: 14,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-5',
      client_name: '伊藤 さくら',
      session_number: 3,
      category: '資産形成相談',
      duration: 60,
      scheduled_at: '2026-03-25T11:00:00+09:00',
      method: 'Zoom',
      status: '完了',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
    // id: 17 – 予約済み on Mar 28
    {
      id: 17,
      booking_group_id: 15,
      advisor_user_id: 'tanaka',
      advisor_name: '田中 一郎',
      advisor_avatar: '👨‍💼',
      client_user_id: 'user-other-4',
      client_name: '高橋 大輔',
      session_number: 2,
      category: 'ライフプラン相談',
      duration: 60,
      scheduled_at: '2026-03-28T10:00:00+09:00',
      method: '電話',
      status: '予約済み',
      price: 18000,
      satisfaction_rating: null,
      created_at: now,
      updated_at: now,
    },
  ]
  seedData.forEach((b) => {
    if (!bookingsStore.find((x) => x.id === b.id)) {
      bookingsStore.push(b)
      if (b.id >= bookingIdCounter) bookingIdCounter = b.id
    }
  })
}
seed()
