// Pricing Engine Logic for Events
export type UserProfile = {
    id: string
    name: string
    email?: string
    memberStatus: '会員' | 'IVP会員' | 'VAS会員' | '非会員'
    businessCategory?: 'VOCメンバー' | 'IVPアドバイザー'
    attendanceHistory?: '再受講' | '新規'
}

export type PriceRule = {
    id: string
    name: string
    priority: number
    conditions: {
        memberStatus?: string[]
        businessCategory?: string[]
        attendanceHistory?: string[]
    }
    price: number
}

export type RegistrationCondition = {
    memberStatus?: string[]
    businessCategory?: string[]
    minAttendanceCount?: number
}

export type EventData = {
    id: string
    title: string
    description: string
    type: 'オンライン' | 'オフライン' | 'オンライン・オフライン'
    startDate: string
    endDate: string
    registrationDeadline: string
    thumbnail: string
    defaultPrice: number
    priceRules: PriceRule[]
    registrationConditions?: RegistrationCondition
    venue?: {
        name: string
        venueMapUrl?: string // Admin uploaded venue map
        zones: SeatZone[]
    }
    capacity?: number
    currentAttendees?: number
    // For hybrid events
    onlineAttendees?: number
    offlineAttendees?: number
}

export type SeatZone = {
    id: string
    name: string
    rows: number
    cols: number
    seats: Seat[]
    // Position on venue map (for overlay display)
    mapPosition?: {
        x: number // percentage from left
        y: number // percentage from top
        width: number // percentage width
        height: number // percentage height
    }
}

export type Seat = {
    id: string
    row: number
    col: number
    zone: string
    status: 'available' | 'reserved' | 'selected'
    seatNumber: string
}

// Pricing Engine
export class EventPricingEngine {
    static checkEligibility(user: UserProfile, event: EventData): boolean {
        const conditions = event.registrationConditions
        
        if (!conditions) return true
        
        // Check member status
        if (conditions.memberStatus && !conditions.memberStatus.includes(user.memberStatus)) {
            return false
        }
        
        // Check business category
        if (conditions.businessCategory && user.businessCategory) {
            if (!conditions.businessCategory.includes(user.businessCategory)) {
                return false
            }
        }
        
        return true
    }
    
    static calculatePrice(user: UserProfile, event: EventData): {
        price: number
        ruleName?: string
        eligible: boolean
    } {
        // Check eligibility first
        if (!this.checkEligibility(user, event)) {
            return {
                price: 0,
                eligible: false
            }
        }
        
        // Sort rules by priority (lower number = higher priority)
        const sortedRules = [...event.priceRules].sort((a, b) => a.priority - b.priority)
        
        // Find first matching rule
        for (const rule of sortedRules) {
            if (this.matchesRule(user, rule)) {
                return {
                    price: rule.price,
                    ruleName: rule.name,
                    eligible: true
                }
            }
        }
        
        // No rule matched, return default price
        return {
            price: event.defaultPrice,
            ruleName: '一般受講料',
            eligible: true
        }
    }
    
    private static matchesRule(user: UserProfile, rule: PriceRule): boolean {
        const conditions = rule.conditions
        
        // Check member status
        if (conditions.memberStatus && !conditions.memberStatus.includes(user.memberStatus)) {
            return false
        }
        
        // Check business category
        if (conditions.businessCategory && user.businessCategory) {
            if (!conditions.businessCategory.includes(user.businessCategory)) {
                return false
            }
        }
        
        // Check attendance history
        if (conditions.attendanceHistory && user.attendanceHistory) {
            if (!conditions.attendanceHistory.includes(user.attendanceHistory)) {
                return false
            }
        }
        
        return true
    }
}
