// Mock Data for Ticket System Testing

import {
  Event,
  Registration,
  Ticket,
  Member,
  TicketSummary
} from './ticket-system-types'

export const mockMembers: Member[] = [
  {
    id: 'member-001',
    name: '山田太郎',
    email: 'yamada@example.com',
    memberStatus: 'IVP会員'
  },
  {
    id: 'member-002',
    name: '佐藤花子',
    email: 'sato@example.com',
    memberStatus: 'IVP会員'
  },
  {
    id: 'member-003',
    name: '鈴木一郎',
    email: 'suzuki@example.com',
    memberStatus: '一般会員'
  }
]

export const mockEventsWithGroupRegistration: Event[] = [
  {
    id: 'event-group-001',
    name: '不動産投資セミナー 2026春',
    group_registration_enabled: true,
    max_tickets_per_user: 5,
    registration_deadline: '2026-03-20T23:59:59Z',
    event_start_at: '2026-03-25T10:00:00Z',
    event_end_at: '2026-03-25T17:00:00Z',
    capacity: 100,
    current_attendees: 45,
    venue: {
      name: '東京コンファレンスセンター',
      address: '東京都千代田区丸の内1-1-1'
    },
    defaultPrice: 18000
  },
  {
    id: 'event-group-002',
    name: 'VASマスタークラス',
    group_registration_enabled: true,
    max_tickets_per_user: 10,
    registration_deadline: '2026-04-10T23:59:59Z',
    event_start_at: '2026-04-15T13:00:00Z',
    event_end_at: '2026-04-15T18:00:00Z',
    capacity: 50,
    current_attendees: 20,
    defaultPrice: 25000
  }
]

// Sample Registration with Group Tickets
export const mockRegistrations: Registration[] = [
  {
    id: 'reg-001',
    event_id: 'event-group-001',
    purchaser_member_id: 'member-001',
    quantity: 3,
    total_amount: 54000,
    payment_status: 'PAID',
    created_at: '2026-02-20T10:30:00Z'
  },
  {
    id: 'reg-002',
    event_id: 'event-group-002',
    purchaser_member_id: 'member-001',
    quantity: 2,
    total_amount: 50000,
    payment_status: 'PAID',
    created_at: '2026-02-21T14:20:00Z'
  }
]

// Sample Tickets in Different States
export const mockTickets: Ticket[] = [
  // Registration reg-001 (3 tickets)
  {
    id: 'ticket-001',
    event_id: 'event-group-001',
    registration_id: 'reg-001',
    member_id: 'member-001',
    invited_email: null,
    invitation_token: null,
    invitation_expires_at: null,
    status: 'ASSIGNED',
    qr_code: 'QR_001_HASHED_SIGNATURE',
    assigned_at: '2026-02-20T10:30:00Z',
    checked_in_at: null,
    created_at: '2026-02-20T10:30:00Z'
  },
  {
    id: 'ticket-002',
    event_id: 'event-group-001',
    registration_id: 'reg-001',
    member_id: null,
    invited_email: 'child@example.com',
    invitation_token: 'INV_TOKEN_ABC123XYZ789DEF456GHI',
    invitation_expires_at: '2026-03-01T10:30:00Z',
    status: 'INVITED',
    qr_code: null,
    assigned_at: null,
    checked_in_at: null,
    created_at: '2026-02-20T10:30:00Z'
  },
  {
    id: 'ticket-003',
    event_id: 'event-group-001',
    registration_id: 'reg-001',
    member_id: null,
    invited_email: null,
    invitation_token: null,
    invitation_expires_at: null,
    status: 'UNASSIGNED',
    qr_code: null,
    assigned_at: null,
    checked_in_at: null,
    created_at: '2026-02-20T10:30:00Z'
  },
  
  // Registration reg-002 (2 tickets)
  {
    id: 'ticket-004',
    event_id: 'event-group-002',
    registration_id: 'reg-002',
    member_id: 'member-001',
    invited_email: null,
    invitation_token: null,
    invitation_expires_at: null,
    status: 'CHECKED_IN',
    qr_code: 'QR_004_HASHED_SIGNATURE',
    assigned_at: '2026-02-21T14:20:00Z',
    checked_in_at: '2026-04-15T12:45:00Z',
    created_at: '2026-02-21T14:20:00Z'
  },
  {
    id: 'ticket-005',
    event_id: 'event-group-002',
    registration_id: 'reg-002',
    member_id: 'member-002',
    invited_email: null,
    invitation_token: null,
    invitation_expires_at: null,
    status: 'ASSIGNED',
    qr_code: 'QR_005_HASHED_SIGNATURE',
    assigned_at: '2026-02-22T09:15:00Z',
    checked_in_at: null,
    created_at: '2026-02-21T14:20:00Z'
  }
]

// Helper function to get ticket summary
export function getTicketSummary(memberId: string): TicketSummary[] {
  const registrations = mockRegistrations.filter(r => r.purchaser_member_id === memberId)
  
  return registrations.map(reg => {
    const tickets = mockTickets.filter(t => t.registration_id === reg.id)
    const event = mockEventsWithGroupRegistration.find(e => e.id === reg.event_id)!
    
    return {
      event_id: reg.event_id,
      event_name: event.name,
      total: tickets.length,
      assigned: tickets.filter(t => t.status === 'ASSIGNED' || t.status === 'CHECKED_IN').length,
      invited: tickets.filter(t => t.status === 'INVITED').length,
      unassigned: tickets.filter(t => t.status === 'UNASSIGNED').length,
      checked_in: tickets.filter(t => t.status === 'CHECKED_IN').length
    }
  })
}

// Helper: Get tickets by registration
export function getTicketsByRegistration(registrationId: string): Ticket[] {
  return mockTickets.filter(t => t.registration_id === registrationId)
}

// Helper: Get user's registrations
export function getUserRegistrations(memberId: string): Registration[] {
  return mockRegistrations.filter(r => r.purchaser_member_id === memberId)
}
