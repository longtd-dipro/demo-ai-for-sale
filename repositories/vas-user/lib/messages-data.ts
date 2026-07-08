/**
 * Messages (メッセージ) - modified to support Direct Messages and Group Chats
 */

import { getBookingsByClient, CURRENT_USER } from './coaching-booking-data'

export type MessageSender = 'advisor' | 'member' | 'system' | 'other_member'

export type MessageRecord = {
  id: string
  thread_key: string // `direct:${advisor_id}:${member_id}` or `group:${group_id}`
  sender: MessageSender
  sender_name?: string // For group chats, if it's someone else
  text: string
  read_at: string | null // ISO
  created_at: string
}

export type AdvisorProfile = {
  id: string
  name: string
  avatar: string
  role: string
}

export type GroupProfile = {
  id: string
  name: string
  avatar: string
  member_count: number
}

export type ThreadSummary = {
  type: 'direct' | 'group'
  id: string // advisor_id or group_id
  profile: { name: string; avatar: string; role?: string; member_count?: number }
  last_message: string | null
  last_message_at: string | null
  unread_count: number
}

const ADVISORS: AdvisorProfile[] = [
  { id: 'tanaka', name: '田中 一郎', avatar: '👨‍💼', role: '資産形成アドバイザー' },
  { id: 'sato', name: '佐藤 美咲', avatar: '👩‍💼', role: '不動産投資アドバイザー' },
  { id: 'suzuki', name: '鈴木 健太', avatar: '👨‍💼', role: 'キャッシュフローアドバイザー' },
  { id: 'yamamoto', name: '山本 花子', avatar: '👩‍💼', role: '資産形成アドバイザー' },
  { id: 'yamada', name: '山田 太郎', avatar: '👨‍💼', role: '資産形成アドバイザー' },
]

const GROUPS: GroupProfile[] = [
  { id: 'g-101', name: '新規投資家交流グループ', avatar: '🏢', member_count: 12 },
  { id: 'g-102', name: 'IVP第20期 メンバー', avatar: '🌟', member_count: 45 },
]

const messagesStore: MessageRecord[] = []

export function directThreadKey(advisorId: string, memberId: string) {
  return `direct:${advisorId}:${memberId}`
}

export function groupThreadKey(groupId: string) {
  return `group:${groupId}`
}

let messageIdCounter = 1
function nextMessageId() {
  return `msg-${++messageIdCounter}`
}

export function getAdvisorById(advisorId: string): AdvisorProfile | null {
  return ADVISORS.find((a) => a.id === advisorId) ?? null
}

export function getGroupById(groupId: string): GroupProfile | null {
  return GROUPS.find((g) => g.id === groupId) ?? null
}

export function getAllAdvisors(): AdvisorProfile[] {
  return [...ADVISORS]
}

export function getAdvisorIdsFromBookings(memberId: string): string[] {
  const bookings = getBookingsByClient(memberId)
  const set = new Set(bookings.map((b) => b.advisor_user_id))
  return Array.from(set)
}

export function getThreadsForMember(memberId: string): ThreadSummary[] {
  const byThread = new Map<string, { messages: MessageRecord[] }>()
  
  // Collect all messages involving the member (direct threads or group threads)
  messagesStore.forEach((m) => {
    // Only include groups member is part of (we assume member is in all groups for mock)
    // and direct messages involving member
    if (m.thread_key.startsWith('direct:') && !m.thread_key.endsWith(`:${memberId}`)) return
    
    if (!byThread.has(m.thread_key)) byThread.set(m.thread_key, { messages: [] })
    byThread.get(m.thread_key)!.messages.push(m)
  })

  // Ensure groups with no messages also appear (for simplicity, we assume user is in all mocked groups)
  GROUPS.forEach((g) => {
    const key = groupThreadKey(g.id)
    if (!byThread.has(key)) byThread.set(key, { messages: [] })
  })

  const summaries: ThreadSummary[] = []
  
  byThread.forEach(({ messages }, key) => {
    const sorted = [...messages].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    const last = sorted[0]
    const unread = messages.filter(
      (m) => m.sender !== 'member' && m.read_at == null
    ).length

    if (key.startsWith('direct:')) {
      const parts = key.split(':') // direct:advisorId:memberId
      const advisorId = parts[1]
      const advisor = getAdvisorById(advisorId)
      if (!advisor) return
      summaries.push({
        type: 'direct',
        id: advisorId,
        profile: { name: advisor.name, avatar: advisor.avatar, role: advisor.role },
        last_message: last?.text ?? null,
        last_message_at: last?.created_at ?? null,
        unread_count: unread,
      })
    } else if (key.startsWith('group:')) {
      const groupId = key.split(':')[1]
      const group = getGroupById(groupId)
      if (!group) return
      summaries.push({
        type: 'group',
        id: groupId,
        profile: { name: group.name, avatar: group.avatar, member_count: group.member_count },
        last_message: last?.text ?? null,
        last_message_at: last?.created_at ?? null,
        unread_count: unread,
      })
    }
  })

  // Direct threads from coaching bookings (no messages yet)
  const existingDirectIds = new Set(
    summaries.filter((s) => s.type === 'direct').map((s) => s.id)
  )
  for (const advisorId of getAdvisorIdsFromBookings(memberId)) {
    if (existingDirectIds.has(advisorId)) continue
    const advisor = getAdvisorById(advisorId)
    if (!advisor) continue
    summaries.push({
      type: 'direct',
      id: advisorId,
      profile: { name: advisor.name, avatar: advisor.avatar, role: advisor.role },
      last_message: null,
      last_message_at: null,
      unread_count: 0,
    })
  }

  summaries.sort((a, b) => {
    const ta = a.last_message_at ? new Date(a.last_message_at).getTime() : 0
    const tb = b.last_message_at ? new Date(b.last_message_at).getTime() : 0
    return tb - ta
  })

  return summaries
}

export function getMessagesForThread(threadType: 'direct' | 'group', chatId: string, memberId: string): MessageRecord[] {
  const key = threadType === 'direct' ? directThreadKey(chatId, memberId) : groupThreadKey(chatId)
  return messagesStore
    .filter((m) => m.thread_key === key)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

export function sendMessage(params: {
  thread_type: 'direct' | 'group'
  chat_id: string
  member_id: string
  sender: MessageSender
  sender_name?: string
  text: string
}): MessageRecord {
  const key = params.thread_type === 'direct' ? directThreadKey(params.chat_id, params.member_id) : groupThreadKey(params.chat_id)
  const msg: MessageRecord = {
    id: nextMessageId(),
    thread_key: key,
    sender: params.sender,
    sender_name: params.sender_name,
    text: params.text,
    read_at: null,
    created_at: new Date().toISOString(),
  }
  messagesStore.push(msg)
  return msg
}

export function markThreadAsReadByMember(threadType: 'direct' | 'group', chatId: string, memberId: string): void {
  const key = threadType === 'direct' ? directThreadKey(chatId, memberId) : groupThreadKey(chatId)
  const now = new Date().toISOString()
  messagesStore.forEach((m) => {
    if (m.thread_key === key && m.sender !== 'member') m.read_at = now
  })
}

export function getTotalUnreadForMember(memberId: string): number {
  const threads = getThreadsForMember(memberId)
  return threads.reduce((sum, t) => sum + t.unread_count, 0)
}

function seed() {
  const memberId = CURRENT_USER?.id || 'm-1'
  
  // Seed direct
  sendMessage({
    thread_type: 'direct', chat_id: 'tanaka', member_id: memberId,
    sender: 'advisor', text: 'こんにちは。セッションのご予約ありがとうございます。',
  })
  sendMessage({
    thread_type: 'direct', chat_id: 'tanaka', member_id: memberId,
    sender: 'member', text: '来週の面談について確認させてください。',
  })
  sendMessage({
    thread_type: 'direct', chat_id: 'sato', member_id: memberId,
    sender: 'advisor', text: '3月の面談日程のご案内です。',
  })

  // Seed group
  sendMessage({
    thread_type: 'group', chat_id: 'g-101', member_id: memberId,
    sender: 'other_member', sender_name: '管理者', text: '皆さん、よろしくお願いします。',
  })
  sendMessage({
    thread_type: 'group', chat_id: 'g-101', member_id: memberId,
    sender: 'system', text: '田中さんがグループに参加しました。',
  })
}
seed()
