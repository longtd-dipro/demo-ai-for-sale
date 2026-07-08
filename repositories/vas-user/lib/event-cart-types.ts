// Cart data model for multi-event checkout
import type { EventData } from './event-pricing-engine'

export type ParticipationMethod = '個人' | 'グループ' | '副登録'
export type HybridParticipation = 'online' | 'offline'

export interface CartParticipant {
  name: string
  email: string
  message_mode?: 'template' | 'custom'
  template_id?: string | null
  message_content?: string
}

/** グループ申込時の購入方法: ギフト | 代理 */
export type GroupPurchaseType = 'gift' | 'proxy'

export interface CartItem {
  event_id: string
  type: EventData['type'] // オンライン | オフライン | オンライン・オフライン
  participation_type: ParticipationMethod
  /** グループの場合: どのように購入しますか？ (申込タイプ) */
  group_purchase_type?: GroupPurchaseType
  /** For hybrid: オンライン参加 | 会場参加 */
  hybrid_mode?: HybridParticipation
  /**
   * グループ申込時の購入枚数（総チケット数）。未指定時は participants.length で算出。
   * assignedTickets = participants.length, unassignedTickets = ticket_quantity - participants.length.
   */
  ticket_quantity?: number
  participants: CartParticipant[]
  /** 副登録の場合: 選択した共同利用者のID */
  selected_sub_user_id?: string
  seat_selection: string[] // seat ids or labels e.g. ['A5', 'B3']
  coupon_code: string
  payment_timing?: 'now' | 'separate' | 'later'
  /** Cached subtotal (recomputed from event + price engine when needed) */
  subtotal: number
  /** Optional: configured in drawer then shown on checkout */
  _configured?: boolean
}

export const CART_STORAGE_KEY = 'mypage_event_cart'

/**
 * Post-purchase ticket payload: assigned tickets (issued) and unassigned tickets.
 * assignedTickets + unassignedTickets = totalTickets (ticket_quantity).
 */
export interface GroupOrderTicketPayload {
  eventId: string
  tickets: Array<
    | { status: 'issued'; participantAssigned: true; participant?: string }
    | { status: 'unassigned'; participantAssigned: false }
  >
}

export function getTypeBadgeLabel(type: EventData['type']): string {
  if (type === 'オンライン') return 'オンライン'
  if (type === 'オフライン') return '対面'
  if (type === 'オンライン・オフライン') return 'ハイブリッド'
  return type
}
