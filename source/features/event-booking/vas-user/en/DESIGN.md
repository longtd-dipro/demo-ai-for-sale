# DESIGN: Event Booking — vas-user (English)

---

## 1. User Flow

<div style="display:flex;flex-direction:row;align-items:center;gap:16px;font-family:sans-serif;padding:24px 0;">
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Screen 1</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Event List</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Screen 2</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Event Detail</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events/:id</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Screen 3</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Checkout</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/checkout</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #2da44e;background:#edfdf0;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Screen 4</div>
    <div style="font-size:13px;color:#2da44e;margin-top:4px">Success Popup</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">overlay on /checkout</div>
  </div>
</div>

---

## 2. Data Model

### 2.1 TypeScript Interfaces

```typescript
// lib/mock/events.ts

export interface Instructor {
  name: string       // "Taro Tanaka"
  title: string      // "CFO Consultant / Former Public Company Finance Director"
  bio: string        // Biography text (max 3 lines)
}

export interface CurriculumItem {
  time: string       // "13:00〜"
  title: string      // Session title
  desc: string       // Description text
}

export interface Event {
  id: string                // "event-001"
  title: string             // Event title
  category: string          // "投資" | "マーケティング" | "リーダーシップ" | "アウトドア" | "写真" | "テクノロジー" | "ビジネス"
  date: string              // "2026-09-15"
  timeStart: string         // "13:00"
  timeEnd: string           // "17:00"
  duration: string          // "4時間"
  venue: string             // "東京ビジネスセンター"
  capacity: number          // 50
  price: number             // 80000
  rating: number            // 1–5
  isGroup: boolean          // Group booking eligibility flag
  isOnline: boolean         // Online event flag
  isFeatured: boolean       // Hero banner display flag
  gradientStart: string     // "#1E1B4B"
  gradientEnd: string       // "#312E81"
  instructor: Instructor
  curriculum: CurriculumItem[]  // Empty array uses default 4-item fallback
}

// store/bookingSlice.ts

export interface Participant {
  name: string
  email: string
  phone: string
  company: string
  role: string
}

export interface BookingState {
  selectedEvent: Event | null
  quantity: number                    // Initial: 1, Range: 1–50
  registrationType: 'individual' | 'group'
  paymentTiming: 'now' | 'later'
  purchaseType: 'gift' | 'bundle'
  participants: Participant[]         // Initial: [{ name:'', email:'', phone:'', company:'', role:'' }]
  showSuccessPopup: boolean
}
```

### 2.2 Mock Data Shape

```typescript
// MOCK_EVENTS — 9+ items (for pagination display)
const MOCK_EVENTS: Event[] = [
  {
    id: 'event-001',
    title: '上場者向け投資戦略セミナー',
    category: '投資',
    date: '2026-09-15',
    timeStart: '13:00',
    timeEnd: '17:00',
    duration: '4時間',
    venue: '東京ビジネスセンター',
    capacity: 50,
    price: 80000,
    rating: 4,
    isGroup: true,
    isOnline: false,
    isFeatured: true,
    gradientStart: '#1E1B4B',
    gradientEnd: '#312E81',
    instructor: { name: '田中 太郎', title: 'CFOコンサルタント', bio: '元上場企業財務部長。15年の投資経験を持つ。' },
    curriculum: [],
  },
  // ... 8+ more items
]
```

---

## 3. Component Tree

```
app/
├── events/
│   └── page.tsx                    ← Screen 1: Event List Page (route-level component)
│       ├── components/event-booking/HeroBanner.tsx       Props: { event: Event }
│       ├── [Tab Navigation — inline]                     State: activeTab (useState)
│       ├── [Left Sidebar — inline]                       State: selectedCategories (useState)
│       ├── components/event-booking/EventCard.tsx × N    Props: { event: Event }
│       └── [Pagination — inline]                         State: currentPage (useState)
│
├── events/[id]/
│   └── page.tsx                    ← Screen 2: Event Detail Page
│       ├── [EventHeader — inline]
│       ├── [InstructorSection — inline]
│       ├── [CurriculumTimeline — inline]
│       ├── [NotesAccordion — inline]     State: notesOpen (useState)
│       └── [RightSidebar sticky — inline]
│           └── components/event-booking/QuantitySelector.tsx  Props: { value: number; onChange: (n: number) => void }
│
├── checkout/
│   └── page.tsx                    ← Screen 3: Checkout Page
│       ├── [StepIndicator — inline]
│       ├── [Section① LoginInfo — inline]
│       ├── [Section② PaymentTiming — inline]
│       ├── [OrderSummary — inline]
│       ├── [GroupInfoAccordion — inline]  State: groupOpen (useState)
│       ├── [PurchaseType — inline]
│       ├── components/event-booking/QuantitySelector.tsx
│       ├── [ParticipantForm — inline]
│       ├── [Section③ SeatPicker — inline]
│       ├── [TotalDiscountRow — inline]
│       ├── [PaymentMethod — inline]       State: ccTab (useState)
│       ├── [RightStickyPanel — inline]
│       └── components/event-booking/SuccessPopup.tsx    Props: { event: Event; quantity: number; onClose: () => void }
│
store/
├── index.ts                        ← Redux store configuration
└── bookingSlice.ts                 ← BookingState management (RTK slice)
│
lib/
└── mock/
    └── events.ts                   ← Event type definitions + MOCK_EVENTS array
│
components/event-booking/
├── HeroBanner.tsx                  ← Hero banner
├── EventCard.tsx                   ← Event card
├── QuantitySelector.tsx            ← − / ＋ quantity selector
└── SuccessPopup.tsx                ← Success modal
```

---

## 4. Screen Specs

### Screen 1 — Event List (`/events`)

**Figma node:** `24012:87271`

**Layout:**
- Canvas width: 1440px, content max-width: 1360px (padding: 40px each side)
- Navbar: height 64px, bg `#0B0118`
- Hero banner: height 288px, bg `linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)`
- Tab navigation: height 52px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Content area: `grid-template-columns: 220px 1fr`, gap: 24px, padding: `24px 40px`

**Navbar elements:**
| Element | Spec |
|---|---|
| Logo circle | 28×28px, gradient `#EC4899→#7C3AED` (diagonal) |
| Logo text "Hapaniss" | 18px Bold, white |
| Nav links | 14px Regular, `#C4B5E6`, gap: 32px |
| Nav items | セミナー・ワークショップ・勉強会・オンライン |
| User avatar | 36×36px circle, bg `#7C3AED`, white "U" |

**Hero Banner elements:**
| Element | Spec |
|---|---|
| "おすすめイベント" badge | pill, bg `rgba(236,72,153,0.25)`, text `#F9A8D4`, 11px Medium |
| Hero title | 36px Black (weight:900), white |
| Subtitle | 15px Regular, `#C4B5E6` |
| Price label | 15px SemiBold, `#F9A8D4` |
| CTA button | bg `#7C3AED`, white 14px Bold, h=44, radius=8, px=28 |
| Right chart decoration | 480×240px, bg `rgba(255,255,255,0.06)`, radius:12px, green/red bars |

**Tab Navigation:**
- Active tab: color `#7C3AED`, 14px SemiBold, 3px purple underline
- Default tab: color `#6B7280`, 14px Regular
- Tab items: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
- Tab gap: 40px

**Left Sidebar (220px wide):**
| Element | Spec |
|---|---|
| Header "カテゴリ" | 14px Bold, `#1E1B4B` |
| Divider | 1px `#E5E7EB`, mt:8 mb:16 |
| Checkbox | 16×16, radius:4px. Active: bg `#7C3AED` + white ✓ |
| Category label | 13px Regular, `#374151`, ml:10 |
| Count "(24)" | 12px Regular, `#9CA3AF`, right-aligned |
| Categories | 投資・マーケティング・リーダーシップ・アウトドア・写真・テクノロジー・ビジネス |

**Event Card (3-column grid):**
| Element | Spec |
|---|---|
| Card width | `calc((100% - 40px) / 3)` ≈ 356px |
| Background | `#FFFFFF`, radius:12px, shadow: `0 4px 16px rgba(0,0,0,0.08)` |
| Thumbnail | h=180px, category gradient |
| Group badge | bg `rgba(109,40,217,0.88)`, white, 11px Medium, top-left |
| Online badge | bg `rgba(5,150,105,0.88)`, white, 11px Medium |
| Category pill | bg `#EDE9FF`, text `#7C3AED`, 11px Medium |
| Title | 14px SemiBold, `#1E1B4B`, 2-line max |
| Date | 12px Regular, `#6B7280` |
| Star rating | `#FBBF24` |
| Price | 14px Bold, `#7C3AED` |
| "詳細を見る" button | full width, h=36, bg `#7C3AED`, white |

**Pagination:**
- Active page: bg `#7C3AED`, white, 14px Bold
- Default: bg white, border `#E5E7EB`, text `#6B7280`
- Size: 36×36px, radius:8px, gap:8px

---

### Screen 2 — Event Detail (`/events/:id`)

**Figma node:** `24012:88096`

**Layout:**
- bg: `#EEEAF5`
- Top nav: height 56px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Main layout: `grid-template-columns: 1fr 340px`, gap:40px, padding: `32px 40px`

**Top Nav elements:**
| Element | Spec |
|---|---|
| Back link | "＜ セミナー詳細に戻る" 14px Regular, `#7C3AED` |
| Page title | Event name (truncated) 13px Regular, `#6B7280`, centered |
| Cart icon | 36×36 circle, bg `#F5F3FF` |

**Left Column — Event Header Card:**
```
bg: #FFFFFF, radius:12px, padding:24px
shadow: 0 2px 12px rgba(0,0,0,0.06)
grid-template-columns: 200px 1fr, gap:24px
```
| Element | Spec |
|---|---|
| Thumbnail | 200×160px, radius:8px, category gradient |
| "有料" badge | bg `#FFF3E0`, text `#D97706`, 11px Bold |
| Title (h1) | 24px Bold, `#1E1B4B` |
| Description | 13px Regular, `#6B7280`, max 2 lines |
| Meta row | 12px Regular, `#6B7280`, flex row gap:24px |
| Meta items | 📅 date · ⏰ time (duration) · 📍 venue · 👥 capacity |

**Left Column — Instructor Section:**
```
bg: #FFFFFF, radius:12px, padding: 20px 24px, mt:16px
display:flex, gap:16px
```
| Element | Spec |
|---|---|
| Photo (placeholder) | 72×72px circle, gradient `#4C1D95→#6D28D9`, white initial 24px Bold |
| Name | 15px Bold, `#1E1B4B` |
| Title | 12px Medium, `#7C3AED` |
| Bio | 12px Regular, `#6B7280`, max 3 lines |

**Left Column — Curriculum Section:**
```
bg: #FFFFFF, radius:12px, padding:24px, mt:16px
```
- Header: "カリキュラム／アジェンダ" 16px Bold, `#1E1B4B`
- Timeline items (4): `grid-template-columns: 24px 80px 1fr`, gap:12px
  - Dot: 12×12px circle, `#7C3AED`
  - Connector line: 2px, `#DDD6FE`
  - Time: 12px Medium, `#7C3AED`
  - Title: 13px SemiBold, `#1E1B4B`
  - Description: 11px Regular, `#6B7280`

**Left Column — Notes Accordion:**
```
bg: #FFFFFF, radius:12px, border: 1px solid #E5E7EB
Default: collapsed (h=56px)
```
- Label: "⚠ 受講に関する注意事項" 13px Medium, `#374151`
- Arrow: "∨" right-aligned, `#9CA3AF`

**Right Sidebar (sticky, 340px wide):**
```
bg: #FFFFFF, radius:16px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky, top:24px
```
| Element | Spec |
|---|---|
| Tab row | bg `#F5F3FF`, h=48px, grid 1fr 1fr |
| Active tab | bg `#7C3AED`, text white, 13px SemiBold |
| Inactive tab | transparent, text `#7C3AED` |
| Dropdown | h=40, bg `#F7F5FF`, border `#DDD6FE`, radius:8px |
| "参加人数" label | 12px Medium, `#6B7280` |
| Quantity row | − btn (36×36, bg `#EDE9FF`) + number (20px Bold) + ＋ btn (36×36, bg `#7C3AED`) |
| Price | 28px Bold, `#1E1B4B` |
| "/ 1名" suffix | 13px Regular, `#6B7280` |
| "カートに追加" | full width, h=44, bg white, border `#7C3AED`, text `#7C3AED` (Phase 1: disabled) |
| "今すぐ予約する" | full width, h=48, bg `#7C3AED`, white 15px Bold, radius:8px |
| Security badge | "✅ 安全なオンライン決済..." 11px Regular, `#059669` |
| Sub-links | 11px Regular, `#7C3AED`, centered |

---

### Screen 3 — Checkout (`/checkout`)

**Figma node:** `24012:88302`

**Layout:**
- bg: `#EEEAF5`
- Header: height 60px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Step indicator: bg `#FFFFFF`, border-bottom `1px solid #F3F4F6`
- Main layout: `grid-template-columns: 1fr 340px`, gap:24px, padding: `24px 40px`

**Header elements:**
| Element | Spec |
|---|---|
| Back button | "＜ 戻る" 14px Medium, `#7C3AED` |
| "CHECKOUT" | 18px Bold, `#1E1B4B`, absolute centered |
| Icons | 🛒 👤, right side |

**Step Indicator:**
- Active: circle 28×28 bg `#7C3AED` white text + label 13px SemiBold `#7C3AED`
- Inactive: circle bg `#E5E7EB` text `#9CA3AF` + label 13px Regular `#9CA3AF`
- Connector: 48px, 2px, `#E5E7EB`
- Steps: ① ログイン情報 · ② 決済区分 · ③ 座席選択

**Section card pattern:**
```
bg: #FFFFFF, radius:12px, padding: 20px 24px
shadow: 0 2px 8px rgba(0,0,0,0.05), mb:12px
```

**Section ① Login Info:**
- User row: bg `#F7F5FF`, radius:8px, h=44px, padding: 12px 16px
- Content: name (13px Medium) + "✓ 確認済み" (green pill) + "変更する" link (right)

**Section ② Payment Timing:**
- Horizontal radio layout: "今すぐ払う" (default selected) / "後で払う"
- Radio: 18×18, border `#7C3AED`, filled `#7C3AED` + white dot

**Order Summary:**
- Event thumbnail (60×60, gradient) + title 13px Bold + date 12px gray

**Group Info (accordion):**
- bg `#F0FDF4`, text `#065F46`, 13px Medium

**Purchase Type (2 options):**
- Two full-width buttons: h=52, radius:10px
  - Unselected: border `#E5E7EB`, bg white
  - Selected: border 2px `#7C3AED`, bg `#F5F3FF`, text `#7C3AED`

**Quantity:**
- − button: 40×40, bg `#EDE9FF`, text `#7C3AED`
- Number: 24px Bold, `#1E1B4B`
- ＋ button: 40×40, bg `#7C3AED`, white
- Guidance: "最小1名 / 最大50名 / 残り47名" 11px Regular, `#9CA3AF`

**Participant Info (table):**
| Column | Width |
|---|---|
| 参加者名 | 160px |
| メール | 180px |
| 電話番号 | 130px |
| 会社名 | 130px |
| 役職 | 120px |
- Fields: h=36, bg `#F9FAFB`, border `#E5E7EB`, radius:6px, 12px Regular
- "＋ 参加者を追加": 13px Regular, `#7C3AED`

**Section ③ Seat Selection:**
- Warning banner: bg `#FFFBEB`, text `#D97706`, 11px, radius:6px, padding: 8px 12px
- Sales type (3 options): h=40, radius:8px. Active: border `#7C3AED`, bg `#F5F3FF`
  - 一般に販売 / 個別に申し込む / まとめて申し込む
- Hall map: h=140, bg `linear-gradient(135deg, #7C3AED, #4C1D95)`, radius:12px
  - "メインホール" 18px Bold white (centered)
  - "← ステージ →" 12px rgba(255,255,255,0.7)
- Calendar seat picker: bg `#F7F5FF`, radius:10px, padding:16px
  - 7 columns (Mon–Sun) × 2 row grid
  - Available: bg `#7C3AED`, text white, "A-11" 10px
  - Reserved: bg `#EDE9FF`, text `#9CA3AF`, "予約済" 10px

**Total + Discount row:**
- Total: 26px Bold, `#1E1B4B`
- "ディスカウントコードを追加 ＋": 12px Regular, `#7C3AED`

**Payment Method:**
- Tabs: "💳 クレジットカード" / "🏦 銀行振込"
- Active: bg `#F5F3FF`, border-bottom 2px `#7C3AED`, text `#7C3AED`
- Credit card form (when active):
  - Card number (full width): h=44, placeholder "0000 0000 0000 0000"
  - 3-column: Expiry "MM / YY" / CVV / Cardholder name
  - Fields: bg `#F9FAFB`, border `#E5E7EB`, radius:8px

**Right Sticky Panel (340px wide):**
```
bg: #FFFFFF, radius:16px, padding:24px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky, top:24px
```
| Element | Spec |
|---|---|
| Header "ご注文内容" | 15px Bold, `#1E1B4B` |
| Subtotal row | label 13px `#6B7280` + value 13px Medium `#1E1B4B` |
| Discount row | same pattern, value "−¥0" |
| Divider | 1px `#E5E7EB`, my:12 |
| "合計金額" label | 13px Regular, `#6B7280` |
| Total amount | 24px Bold, `#DC2626` (red) |
| Discount code input | h=40, bg `#F7F5FF`, border `#DDD6FE`, radius:8px |
| "注文を確定する" | full width, h=52, bg `#7C3AED`, white 15px Bold, radius:10px |
| Sub-links | 11px Regular, `#7C3AED`, centered |
| Warning text | "⚠ 返金・キャンセルポリシー..." 10px `#D97706`, bg `#FFFBEB`, radius:6px |

---

### Screen 4 — Success Popup (overlay on Checkout)

**Figma node:** `24012:88829`

**Overlay:**
```
position: fixed, inset:0, z-index:100
bg: rgba(30,27,75,0.55)
```

**Modal:**
```
width: 480px
bg: #FFFFFF
radius: 20px
padding: 40px
shadow: 0 24px 64px rgba(30,27,75,0.28)
position: centered (fixed + flexbox)
```
| Element | Spec |
|---|---|
| Top gradient strip | h=6px, bg `linear-gradient(to right, #EC4899, #7C3AED)` |
| Check circle | 80×80px, bg `linear-gradient(135deg, #EC4899, #7C3AED)`, white "✓" 36px Bold |
| Main message | "ご予約が完了しました！" 22px Bold, `#1E1B4B`, centered, mt:20 |
| Sub message | 13px Regular, `#6B7280`, centered, mt:8 |
| Event tag | bg `#F5F3FF`, radius:10px, h=44, padding: 0 16px, 12px Medium `#4C1D95` |
| "一覧に戻る" button | full width, h=52, bg `linear-gradient(to right, #7C3AED, #4C1D95)`, white 16px Bold, radius:12px |
| Close "×" | 28×28 circle, bg `#F3F4F6`, text `#9CA3AF`, absolute top-right |

---

## 5. Design Tokens

### Colors
| Token | HEX | Usage |
|---|---|---|
| `purple-400` | `#7C3AED` | Primary CTA, active states, prices |
| `purple-900` | `#1E1B4B` | Page titles, dark body text |
| `purple-50` | `#F5F3FF` | Card hover, light accent |
| `purple-100` | `#EDE9FF` | Category badge background |
| `pink-400` | `#EC4899` | Logo accent, gradient |
| `bg-page` | `#EEEAF5` | Page background |
| `bg-navbar` | `#0B0118` | Navbar background |
| `red-price` | `#DC2626` | Checkout total price |
| `text-secondary` | `#6B7280` | Meta info, descriptions |
| `border-light` | `#E5E7EB` | Dividers, input borders |
| `green-success` | `#059669` | Security badge, success state |
| `orange-warning` | `#D97706` | Warning text, 有料 badge |
| `star-yellow` | `#FBBF24` | Star rating |

### Typography
| Style | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| Hero title | Noto Sans JP | 900 | 36px | 44px |
| Page title | Noto Sans JP | 700 | 24px | 32px |
| Section title | Noto Sans JP | 700 | 18px | 28px |
| Card title | Noto Sans JP | 600 | 14px | 22px |
| Body default | Noto Sans JP | 400 | 14px | 22px |
| Label | Noto Sans JP | 500 | 13px | 20px |
| Price large | Noto Sans JP | 700 | 28px | 36px |
| Badge | Noto Sans JP | 500 | 11px | — |

### Border Radius
| Element | Radius |
|---|---|
| Card | 12px |
| Primary button | 8px |
| Badge / pill | 9999px |
| Input field | 8px |
| Modal popup | 20px |
| Sidebar panel | 16px |

---

## 6. Business Rules

| Rule | Implementation |
|---|---|
| **BR-01** Quantity range | min=1, max=50. Clamped in bookingSlice.setQuantity() |
| **BR-02** Remaining capacity | Fixed "残り47名" (Phase 1 mock) |
| **BR-03** Fee calculation | `total = event.price * quantity` (computed in bookingSlice) |
| **BR-04** Individual/Group tab | UI display change only. Both lead to same /checkout |
| **BR-05** Payment timing | "Pay Now" = show card form. "Pay Later" = Phase 1 mock only |
| **BR-06** Payment delegation | Phase 1: card form is UI only, no submission |
| **BR-07** Seat selection scope | ⚠ Warning text only. Selection is UI mock |
| **BR-08** Success popup trigger | "注文を確定する" click → bookingSlice.confirmOrder() → showSuccessPopup=true |
| **BR-09** Cancellation policy | Placeholder text (TBD) |
| **BR-10** Participant form rows | Row per participants.length. addParticipant() adds rows |

---

## 7. API Catalog

> **Phase 1 Scope**: All data is mocked. No external API calls.

| # | Endpoint | Method | Phase | Note |
|---|---|---|---|---|
| 1 | — | — | Phase 2 | Event list `GET /api/events` |
| 2 | — | — | Phase 2 | Event detail `GET /api/events/:id` |
| 3 | — | — | Phase 2 | Confirm booking `POST /api/bookings` |
| 4 | — | — | Phase 2 | Validate discount `POST /api/discounts/validate` |

**Phase 1 replacements:**
- `lib/mock/events.ts` → `MOCK_EVENTS: Event[]`
- Redux bookingSlice → client-side state management
- `confirmOrder()` → `showSuccessPopup = true` (no error handling)

---

## 8. Non-Regression Risks

| Existing Feature | File | Risk |
|---|---|---|
| bookingSlice existing state | `store/bookingSlice.ts` | New field additions may break existing reducers |
| EventCard dispatch | `components/event-booking/EventCard.tsx` | Depends on `setSelectedEvent` action |
| EventDetailPage useEffect | `app/events/[id]/page.tsx` | Side effects on `id` param change |
| CheckoutPage total computation | `app/checkout/page.tsx` | Division by zero risk when event or quantity is null |
| SuccessPopup onClose | `components/event-booking/SuccessPopup.tsx` | `resetBooking()` clears all state including participants |
