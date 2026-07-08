// Mock Event Data
import { EventData, UserProfile } from './event-pricing-engine'

export const mockUsers: UserProfile[] = [
    {
        id: 'user-a',
        name: '山田 太郎',
        email: 'yamada@example.com',
        memberStatus: 'IVP会員',
        businessCategory: 'VOCメンバー',
        attendanceHistory: '再受講',
    },
    {
        id: 'user-b',
        name: '佐藤 花子',
        email: 'sato@example.com',
        memberStatus: '非会員',
    },
    {
        id: 'user-c',
        name: '鈴木 一郎',
        email: 'suzuki@example.com',
        memberStatus: 'IVP会員',
        businessCategory: 'IVPアドバイザー',
        attendanceHistory: '新規',
    },
]

export const mockEvents: EventData[] = [
    {
        id: 'event-001',
        title: '不動産投資実践セミナー 第20回',
        description: '物件選定から融資戦略まで、実践的なノウハウを学べる2日間の集中セミナーです。',
        type: 'オフライン',
        startDate: '2026-03-15',
        endDate: '2026-03-16',
        registrationDeadline: '2026-03-10',
        thumbnail: '/api/placeholder/400/250',
        defaultPrice: 150000,
        capacity: 100,
        currentAttendees: 67,
        registrationConditions: {
            memberStatus: ['IVP会員'],
        },
        priceRules: [
            {
                id: 'rule-001',
                name: '再受講割引',
                priority: 1,
                conditions: {
                    memberStatus: ['IVP会員'],
                    attendanceHistory: ['再受講'],
                },
                price: 70000,
            },
            {
                id: 'rule-002',
                name: 'IVP会員新規',
                priority: 2,
                conditions: {
                    memberStatus: ['IVP会員'],
                    attendanceHistory: ['新規'],
                },
                price: 100000,
            },
        ],
        venue: {
            name: '東京コンファレンスセンター',
            venueMapUrl: '/api/placeholder/800/600',
            zones: [
                {
                    id: 'zone-a',
                    name: 'Aゾーン',
                    rows: 8,
                    cols: 10,
                    seats: generateSeats('zone-a', 8, 10),
                    mapPosition: { x: 15, y: 25, width: 35, height: 50 },
                },
                {
                    id: 'zone-b',
                    name: 'Bゾーン',
                    rows: 6,
                    cols: 8,
                    seats: generateSeats('zone-b', 6, 8),
                    mapPosition: { x: 55, y: 30, width: 30, height: 40 },
                },
            ],
        },
    },
    {
        id: 'event-002',
        title: 'オンライン資産形成セミナー',
        description: 'Zoomを使ったオンラインセミナー。全国どこからでも参加可能です。',
        type: 'オンライン',
        startDate: '2026-03-20',
        endDate: '2026-03-20',
        registrationDeadline: '2026-03-18',
        thumbnail: '/api/placeholder/400/250',
        defaultPrice: 50000,
        capacity: 500,
        currentAttendees: 234,
        priceRules: [
            {
                id: 'rule-003',
                name: '早期申込割引',
                priority: 1,
                conditions: {},
                price: 40000,
            },
        ],
    },
    {
        id: 'event-003',
        title: 'キャッシュフロー最適化ワークショップ',
        description: '実際の事例を使った実践的なワークショップです。',
        type: 'オフライン',
        startDate: '2026-04-10',
        endDate: '2026-04-10',
        registrationDeadline: '2026-04-05',
        thumbnail: '/api/placeholder/400/250',
        defaultPrice: 80000,
        capacity: 50,
        currentAttendees: 12,
        priceRules: [],
        venue: {
            name: '大阪ビジネスセンター',
            venueMapUrl: '/api/placeholder/800/600',
            zones: [
                {
                    id: 'zone-c',
                    name: 'メインホール',
                    rows: 5,
                    cols: 10,
                    seats: generateSeats('zone-c', 5, 10),
                    mapPosition: { x: 15, y: 25, width: 70, height: 60 },
                },
            ],
        },
    },
    {
        id: 'event-004',
        title: 'ハイブリッド不動産投資カンファレンス 2026',
        description: '会場参加とオンライン参加の両方に対応した大規模カンファレンス。著名な投資家による講演とパネルディスカッション。',
        type: 'オンライン・オフライン',
        startDate: '2026-04-25',
        endDate: '2026-04-26',
        registrationDeadline: '2026-04-20',
        thumbnail: '/api/placeholder/400/250',
        defaultPrice: 120000,
        capacity: 200,
        currentAttendees: 89,
        onlineAttendees: 45,
        offlineAttendees: 44,
        priceRules: [
            {
                id: 'rule-004',
                name: 'IVP会員割引',
                priority: 1,
                conditions: {
                    memberStatus: ['IVP会員'],
                },
                price: 90000,
            },
            {
                id: 'rule-005',
                name: 'オンライン参加割引',
                priority: 2,
                conditions: {},
                price: 80000,
            },
        ],
        venue: {
            name: '東京国際フォーラム',
            venueMapUrl: '/api/placeholder/800/600',
            zones: [
                {
                    id: 'zone-main',
                    name: 'メインホール',
                    rows: 10,
                    cols: 15,
                    seats: generateSeats('zone-main', 10, 15),
                    mapPosition: { x: 20, y: 30, width: 40, height: 50 },
                },
                {
                    id: 'zone-balcony',
                    name: 'バルコニー席',
                    rows: 5,
                    cols: 12,
                    seats: generateSeats('zone-balcony', 5, 12),
                    mapPosition: { x: 20, y: 10, width: 40, height: 15 },
                },
            ],
        },
    },
    {
        id: 'event-005',
        title: 'オンライン＋現地見学ツアー',
        description: 'オンラインセミナーと実際の物件見学を組み合わせた実践型プログラム。',
        type: 'オンライン・オフライン',
        startDate: '2026-05-10',
        endDate: '2026-05-11',
        registrationDeadline: '2026-05-05',
        thumbnail: '/api/placeholder/400/250',
        defaultPrice: 95000,
        capacity: 30,
        currentAttendees: 18,
        onlineAttendees: 8,
        offlineAttendees: 10,
        priceRules: [
            {
                id: 'rule-006',
                name: '再受講者特典',
                priority: 1,
                conditions: {
                    attendanceHistory: ['再受講'],
                },
                price: 65000,
            },
        ],
        venue: {
            name: '横浜みなとみらいセンター + 現地物件',
            venueMapUrl: '/api/placeholder/800/600',
            zones: [
                {
                    id: 'zone-seminar',
                    name: 'セミナールーム',
                    rows: 4,
                    cols: 8,
                    seats: generateSeats('zone-seminar', 4, 8),
                    mapPosition: { x: 25, y: 25, width: 50, height: 50 },
                },
            ],
        },
    },
]

function generateSeats(zoneId: string, rows: number, cols: number) {
    const seats = []
    const reservedSeats = Math.floor(Math.random() * (rows * cols * 0.3)) // Random 30% reserved
    
    for (let r = 1; r <= rows; r++) {
        for (let c = 1; c <= cols; c++) {
            const seatNumber = `${String.fromCharCode(64 + r)}${c}`
            const isReserved = Math.random() < 0.2 // 20% chance reserved
            
            seats.push({
                id: `${zoneId}-${r}-${c}`,
                row: r,
                col: c,
                zone: zoneId,
                status: isReserved ? 'reserved' : 'available',
                seatNumber,
            })
        }
    }
    
    return seats
}
