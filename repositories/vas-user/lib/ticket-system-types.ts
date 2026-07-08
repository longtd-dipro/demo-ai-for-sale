// Domain Types for Group Registration & Ticket System

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED'

export type TicketStatus = 
  | 'UNASSIGNED'
  | 'INVITED'
  | 'ASSIGNED'
  | 'CHECKED_IN'
  | 'CANCELLED'

export interface Event {
  id: string
  name: string
  group_registration_enabled: boolean
  max_tickets_per_user: number | null
  registration_deadline: string // ISO datetime
  event_start_at: string // ISO datetime
  event_end_at: string // ISO datetime
  capacity: number
  current_attendees: number
  venue?: {
    name: string
    address: string
  }
  defaultPrice: number
}

export interface Registration {
  id: string
  event_id: string
  purchaser_member_id: string
  quantity: number
  total_amount: number
  payment_status: PaymentStatus
  created_at: string
  updated_at?: string
}

export interface Ticket {
  id: string
  event_id: string
  registration_id: string
  member_id: string | null
  invited_email: string | null
  invitation_token: string | null
  invitation_expires_at: string | null
  status: TicketStatus
  qr_code: string | null
  assigned_at: string | null
  checked_in_at: string | null
  created_at: string
  updated_at?: string
}

export interface Member {
  id: string
  name: string
  email: string
  memberStatus: string
}

// Ticket Summary for My Page
export interface TicketSummary {
  event_id: string
  event_name: string
  total: number
  assigned: number
  invited: number
  unassigned: number
  checked_in: number
}

// API Request/Response Types
export interface CreateRegistrationRequest {
  event_id: string
  quantity: number
  payment_method: 'credit' | 'bank'
  auto_assign_first?: boolean
}

export interface CreateRegistrationResponse {
  success: boolean
  registration: Registration
  tickets: Ticket[]
  message: string
}

export interface InviteTicketRequest {
  email: string
}

export interface InviteTicketResponse {
  success: boolean
  ticket: Ticket
  invitation_url: string
  message: string
}

export interface ClaimTicketRequest {
  token: string
}

export interface ClaimTicketResponse {
  success: boolean
  ticket: Ticket
  qr_code: string
  message: string
}

export interface RevokeInvitationResponse {
  success: boolean
  ticket: Ticket
  message: string
}

export interface UnassignTicketResponse {
  success: boolean
  ticket: Ticket
  message: string
}

// State Machine Validation
export const VALID_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  UNASSIGNED: ['INVITED', 'ASSIGNED'],
  INVITED: ['ASSIGNED', 'UNASSIGNED'],
  ASSIGNED: ['CHECKED_IN', 'UNASSIGNED'],
  CHECKED_IN: [], // Terminal state
  CANCELLED: []
}

// Error Types
export class TicketError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message)
    this.name = 'TicketError'
  }
}

export const ErrorCodes = {
  // Validation Errors
  GROUP_REGISTRATION_DISABLED: 'GROUP_REGISTRATION_DISABLED',
  EXCEEDS_MAX_TICKETS: 'EXCEEDS_MAX_TICKETS',
  REGISTRATION_DEADLINE_PASSED: 'REGISTRATION_DEADLINE_PASSED',
  EVENT_CAPACITY_EXCEEDED: 'EVENT_CAPACITY_EXCEEDED',
  
  // Ticket State Errors
  INVALID_TICKET_STATUS: 'INVALID_TICKET_STATUS',
  TICKET_NOT_FOUND: 'TICKET_NOT_FOUND',
  UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS',
  
  // Invitation Errors
  INVALID_INVITATION_TOKEN: 'INVALID_INVITATION_TOKEN',
  INVITATION_EXPIRED: 'INVITATION_EXPIRED',
  EMAIL_MISMATCH: 'EMAIL_MISMATCH',
  DUPLICATE_INVITATION: 'DUPLICATE_INVITATION',
  
  // Check-in Errors
  ALREADY_CHECKED_IN: 'ALREADY_CHECKED_IN',
  INVALID_QR_CODE: 'INVALID_QR_CODE',
  TICKET_CANCELLED: 'TICKET_CANCELLED',
  
  // Concurrency Errors
  TICKET_ALREADY_CLAIMED: 'TICKET_ALREADY_CLAIMED',
  RACE_CONDITION_DETECTED: 'RACE_CONDITION_DETECTED'
} as const

// Audit Log
export interface AuditLog {
  id: string
  ticket_id: string
  action: string
  actor_id: string
  actor_type: 'MEMBER' | 'ADMIN'
  old_status?: TicketStatus
  new_status?: TicketStatus
  metadata?: Record<string, any>
  created_at: string
}
