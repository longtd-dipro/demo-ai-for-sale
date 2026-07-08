/**
 * Temporary registration state before adding to cart.
 * Cart must only contain fully configured registrations.
 * Draft is created when user clicks "今すぐ申し込む" or "カートに追加" on event detail.
 */

import type { CartItem, CartParticipant } from './event-cart-types'
import type { EventData } from './event-pricing-engine'

export const REGISTRATION_DRAFT_STORAGE_KEY = 'mypage_event_registration_draft'

/** Draft shape: partial CartItem plus status. All registration fields optional until user fills. */
export interface RegistrationDraft {
  eventId: string
  type: EventData['type']
  /** Set when user selects 申込方式 */
  participation_type?: CartItem['participation_type'] | null
  group_purchase_type?: CartItem['group_purchase_type']
  /** グループ申込時の購入枚数（総チケット数）。assigned + unassigned = ticket_quantity */
  ticket_quantity?: number
  participants: CartParticipant[]
  selected_sub_user_id?: string
  seat_selection: string[]
  payment_timing?: CartItem['payment_timing'] | null
  coupon_code: string
  status: 'draft'
}

export function createEmptyDraft(eventId: string, eventType: EventData['type']): RegistrationDraft {
  return {
    eventId,
    type: eventType,
    participation_type: null,
    participants: [],
    seat_selection: [],
    payment_timing: null,
    coupon_code: '',
    status: 'draft',
  }
}

export function loadDraftFromStorage(): RegistrationDraft | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(REGISTRATION_DRAFT_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as RegistrationDraft
  } catch {
    return null
  }
}

export function saveDraftToStorage(draft: RegistrationDraft | null): void {
  if (typeof window === 'undefined') return
  try {
    if (draft == null) {
      sessionStorage.removeItem(REGISTRATION_DRAFT_STORAGE_KEY)
    } else {
      sessionStorage.setItem(REGISTRATION_DRAFT_STORAGE_KEY, JSON.stringify(draft))
    }
  } catch {}
}

/**
 * Returns true when draft has all required fields to be added to cart.
 * For グループ: ticket_quantity is source of truth; participants are optional (partial assignment allowed).
 * Rule: participantCount (participants.length) <= ticket_quantity; self = 1, so max others = ticket_quantity - 1.
 */
export function isDraftFullyConfigured(draft: RegistrationDraft): boolean {
  if (!draft.participation_type) return false
  if (!draft.payment_timing) return false
  if (draft.participation_type === '個人' && !draft.participants?.length) return false
  if (draft.participation_type === '副登録' && !draft.selected_sub_user_id) return false
  if (draft.participation_type === '副登録' && !draft.participants?.length) return false
  if (draft.participation_type === 'グループ') {
    const totalTickets = draft.ticket_quantity ?? 0
    if (totalTickets < 1) return false
    if (draft.participants.length > totalTickets) return false
    const others = draft.participants.slice(1)
    if (others.some((p) => !p.email?.trim())) return false
  }
  return true
}

/**
 * Convert validated draft to CartItem (for addItem). Call only after isDraftFullyConfigured.
 * For グループ with 0 participants, injects applicant as self (avoids requiring participant input for unassigned-only).
 */
export function draftToCartItem(
  draft: RegistrationDraft,
  subtotal: number,
  applicant?: { name: string; email: string }
): Omit<CartItem, 'subtotal'> & { subtotal: number } {
  const participants =
    draft.participation_type === 'グループ' &&
    (!draft.participants?.length) &&
    applicant
      ? [{ name: applicant.name, email: applicant.email, message_mode: 'template' as const, template_id: null, message_content: '' }]
      : [...(draft.participants ?? [])]
  const item: Omit<CartItem, 'subtotal'> & { subtotal: number } = {
    event_id: draft.eventId,
    type: draft.type,
    participation_type: draft.participation_type!,
    group_purchase_type: draft.group_purchase_type,
    participants,
    selected_sub_user_id: draft.selected_sub_user_id,
    seat_selection: [...draft.seat_selection],
    coupon_code: draft.coupon_code,
    payment_timing: draft.payment_timing!,
    subtotal,
  }
  if (draft.participation_type === 'グループ' && draft.ticket_quantity != null) {
    item.ticket_quantity = draft.ticket_quantity
  }
  return item
}
