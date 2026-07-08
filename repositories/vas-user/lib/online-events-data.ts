// Mock Data for Online Events Attendance
export interface OnlineEventRegistration {
  id: string
  eventId: string
  eventName: string
  eventType: 'オンライン' | 'ハイブリッド'
  eventDate: string
  eventStartTime: string
  eventEndTime: string
  eventEndDate: string
  thumbnail: string
  registrationStatus: '支払済み' | '未払い' | 'キャンセル待ち' | 'キャンセル済み'
  isCancelled: boolean
  
  // Hybrid specific
  attendanceType?: 'オンライン参加' | '会場参加'
  
  // Online access
  zoomUrl: string
  zoomMeetingId?: string
  zoomPasscode?: string
  
  // Archive settings
  allowMissedStreaming: boolean
  archiveUrl?: string
  archiveStartAt?: string
  archiveEndAt?: string
  
  // Additional info
  registrationId: string
  paymentDate: string
}

// Upcoming Online Events
export const upcomingOnlineEvents: OnlineEventRegistration[] = [
  {
    id: 'online-001',
    eventId: 'event-002',
    eventName: 'VASマスタークラス 2026春',
    eventType: 'オンライン',
    eventDate: '2026-03-25',
    eventStartTime: '13:00',
    eventEndTime: '17:00',
    eventEndDate: '2026-03-25',
    thumbnail: '/api/placeholder/400/250',
    registrationStatus: '支払済み',
    isCancelled: false,
    zoomUrl: 'https://zoom.us/j/123456789',
    zoomMeetingId: '123 456 789',
    zoomPasscode: 'VAS2026',
    allowMissedStreaming: true,
    archiveStartAt: '2026-03-25T18:00:00+09:00',
    archiveEndAt: '2026-04-25T23:59:59+09:00',
    archiveUrl: 'https://vimeo.com/archive/vas-2026-spring',
    registrationId: 'REG-002',
    paymentDate: '2026-02-15'
  },
  {
    id: 'online-002',
    eventId: 'event-hybrid-001',
    eventName: '不動産投資ハイブリッドセミナー',
    eventType: 'ハイブリッド',
    eventDate: '2026-04-10',
    eventStartTime: '10:00',
    eventEndTime: '16:00',
    eventEndDate: '2026-04-10',
    thumbnail: '/api/placeholder/400/250',
    registrationStatus: '支払済み',
    isCancelled: false,
    attendanceType: 'オンライン参加',
    zoomUrl: 'https://zoom.us/j/987654321',
    zoomMeetingId: '987 654 321',
    zoomPasscode: 'HYBRID2026',
    allowMissedStreaming: true,
    archiveStartAt: '2026-04-10T17:00:00+09:00',
    archiveEndAt: '2026-05-10T23:59:59+09:00',
    archiveUrl: 'https://vimeo.com/archive/hybrid-2026',
    registrationId: 'REG-HYBRID-001',
    paymentDate: '2026-02-20'
  },
  {
    id: 'online-003',
    eventId: 'event-online-002',
    eventName: 'IVP定例会オンライン 2026年3月',
    eventType: 'オンライン',
    eventDate: '2026-03-20',
    eventStartTime: '14:00',
    eventEndTime: '16:00',
    eventEndDate: '2026-03-20',
    thumbnail: '/api/placeholder/400/250',
    registrationStatus: '支払済み',
    isCancelled: false,
    zoomUrl: 'https://zoom.us/j/111222333',
    zoomMeetingId: '111 222 333',
    zoomPasscode: 'IVP0320',
    allowMissedStreaming: false, // No archive for this event
    registrationId: 'REG-ONLINE-002',
    paymentDate: '2026-02-18'
  }
]

// Past Events with Archive
export const archiveOnlineEvents: OnlineEventRegistration[] = [
  {
    id: 'online-archive-001',
    eventId: 'event-past-online-001',
    eventName: 'VASマスタークラス 2026冬',
    eventType: 'オンライン',
    eventDate: '2026-01-20',
    eventStartTime: '13:00',
    eventEndTime: '17:00',
    eventEndDate: '2026-01-20',
    thumbnail: '/api/placeholder/400/250',
    registrationStatus: '支払済み',
    isCancelled: false,
    zoomUrl: 'https://zoom.us/j/archived001',
    allowMissedStreaming: true,
    archiveStartAt: '2026-01-20T18:00:00+09:00',
    archiveEndAt: '2026-07-20T23:59:59+09:00', // Still available
    archiveUrl: 'https://vimeo.com/archive/vas-2026-winter',
    registrationId: 'REG-ARCHIVE-001',
    paymentDate: '2025-12-15'
  },
  {
    id: 'online-archive-002',
    eventId: 'event-past-online-002',
    eventName: '年末特別オンラインセミナー',
    eventType: 'オンライン',
    eventDate: '2025-12-28',
    eventStartTime: '10:00',
    eventEndTime: '12:00',
    eventEndDate: '2025-12-28',
    thumbnail: '/api/placeholder/400/250',
    registrationStatus: '支払済み',
    isCancelled: false,
    zoomUrl: 'https://zoom.us/j/archived002',
    allowMissedStreaming: true,
    archiveStartAt: '2025-12-28T13:00:00+09:00',
    archiveEndAt: '2026-01-28T23:59:59+09:00', // Expired
    archiveUrl: 'https://vimeo.com/archive/year-end-2025',
    registrationId: 'REG-ARCHIVE-002',
    paymentDate: '2025-12-10'
  }
]

// Helper function to check if event should be displayed
export function shouldDisplayEvent(event: OnlineEventRegistration): boolean {
  // Must be paid and not cancelled
  if (event.registrationStatus !== '支払済み' || event.isCancelled) {
    return false
  }
  
  // Must be online or hybrid
  if (event.eventType !== 'オンライン' && event.eventType !== 'ハイブリッド') {
    return false
  }
  
  const now = new Date()
  const eventDate = new Date(event.eventDate + 'T' + event.eventEndTime + ':00+09:00')
  
  // If event not started yet, always show
  if (eventDate > now) {
    return true
  }
  
  // If event ended, only show if archive is available
  if (event.allowMissedStreaming && event.archiveEndAt) {
    const archiveEnd = new Date(event.archiveEndAt)
    return now <= archiveEnd
  }
  
  return false
}

// Helper function to get event status
export function getEventStatus(event: OnlineEventRegistration): {
  type: 'upcoming' | 'today' | 'archive' | 'expired'
  label: string
  color: string
  daysUntil?: number
} {
  const now = new Date()
  const eventDate = new Date(event.eventDate + 'T' + event.eventStartTime + ':00+09:00')
  const eventEnd = new Date(event.eventDate + 'T' + event.eventEndTime + ':00+09:00')
  
  // Check if event is today
  const isToday = now.toDateString() === eventDate.toDateString()
  
  // Event not started yet
  if (eventDate > now) {
    const daysUntil = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    
    if (isToday) {
      return {
        type: 'today',
        label: '本日開催',
        color: 'bg-emerald-600',
        daysUntil: 0
      }
    }
    
    return {
      type: 'upcoming',
      label: `開催まであと${daysUntil}日`,
      color: 'bg-blue-600',
      daysUntil
    }
  }
  
  // Event ended - check archive
  if (event.allowMissedStreaming && event.archiveEndAt) {
    const archiveEnd = new Date(event.archiveEndAt)
    
    if (now <= archiveEnd) {
      return {
        type: 'archive',
        label: 'アーカイブ配信中',
        color: 'bg-purple-600'
      }
    } else {
      return {
        type: 'expired',
        label: '配信期間終了',
        color: 'bg-slate-400'
      }
    }
  }
  
  return {
    type: 'expired',
    label: '終了',
    color: 'bg-slate-400'
  }
}

// Helper function to check if Zoom button should be shown
export function shouldShowZoomButton(event: OnlineEventRegistration): boolean {
  const now = new Date()
  const eventEnd = new Date(event.eventDate + 'T' + event.eventEndTime + ':00+09:00')
  
  // Event must not be ended
  if (eventEnd <= now) {
    return false
  }
  
  // Must be paid and not cancelled
  if (event.registrationStatus !== '支払済み' || event.isCancelled) {
    return false
  }
  
  // If hybrid, check attendance type
  if (event.eventType === 'ハイブリッド') {
    return event.attendanceType === 'オンライン参加'
  }
  
  return true
}

// Helper function to check if Archive button should be shown
export function shouldShowArchiveButton(event: OnlineEventRegistration): boolean {
  const now = new Date()
  const eventEnd = new Date(event.eventDate + 'T' + event.eventEndTime + ':00+09:00')
  
  // Event must be ended
  if (eventEnd > now) {
    return false
  }
  
  // Must have archive enabled
  if (!event.allowMissedStreaming || !event.archiveUrl || !event.archiveEndAt) {
    return false
  }
  
  // Must be within archive period
  const archiveEnd = new Date(event.archiveEndAt)
  return now <= archiveEnd
}

// Helper function to format archive period
export function formatArchivePeriod(event: OnlineEventRegistration): string {
  if (!event.archiveStartAt || !event.archiveEndAt) {
    return ''
  }
  
  const start = new Date(event.archiveStartAt)
  const end = new Date(event.archiveEndAt)
  
  const formatDate = (date: Date) => {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }
  
  return `${formatDate(start)} ～ ${formatDate(end)}`
}
