# DESIGN — Event Booking Frontend (vas-user)

**Feature:** event-booking
**Repo:** vas-user (`repositories/vas-user`)
**Stack:** Next.js 16 (App Router) / React 19 / TypeScript
**Tech Lead:** AI Tech Lead
**Date:** 2026-07-08
**Scope:** Frontend only — mock data, no API calls

---

## 1. Routing

| Route | File | Screen |
|---|---|---|
| `/events` | `app/events/page.tsx` | Event List |
| `/events/[id]` | `app/events/[id]/page.tsx` | Event Detail |
| `/checkout` | `app/checkout/page.tsx` | Checkout |

Success Popup: overlay component rendered inside `/checkout` — không cần route riêng.

---

## 2. Mock Data

**File:** `lib/mock/events.ts`

```ts
export type Event = {
  id: string
  title: string
  category: string
  date: string
  timeStart: string
  timeEnd: string
  duration: string
  venue: string
  capacity: number
  price: number
  rating: number
  isGroup: boolean
  isOnline: boolean
  instructor: {
    name: string
    title: string
    bio: string
  }
  curriculum: { time: string; title: string; desc: string }[]
  gradientStart: string
  gradientEnd: string
}

export const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: 'キャッシュフロー最適化ワークショップ',
    category: '投資',
    date: '2026-09-15',
    timeStart: '13:00', timeEnd: '17:00', duration: '4時間',
    venue: '東京ビジネスセンター', capacity: 50,
    price: 80000, rating: 4,
    isGroup: true, isOnline: false,
    instructor: { name: '田中 太郎', title: 'CFOコンサルタント / 元上場企業財務部長', bio: '20年以上のキャリアを持つ財務専門家。' },
    curriculum: [
      { time: '13:00〜', title: 'イントロダクションと本コースのゴール', desc: 'オリエンテーション・学習目標設定' },
      { time: '14:30〜', title: '基礎理論の徹底解説', desc: 'キャッシュフロー計算書の読み方' },
      { time: '15:30〜', title: '実践ワークショップ', desc: '実財務データを使ったグループ演習' },
      { time: '16:30〜', title: 'Q&Aセッションと総括', desc: '質疑応答・まとめ・次ステップ' },
    ],
    gradientStart: '#1E1B4B', gradientEnd: '#312E81',
  },
  { id: '2', title: 'デジタルマーケティング実践講座', category: 'マーケティング', date: '2026-09-20', timeStart: '10:00', timeEnd: '16:00', duration: '6時間', venue: 'オンライン', capacity: 100, price: 25000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '鈴木 花子', title: 'マーケティングディレクター', bio: 'SNS戦略の専門家。' }, curriculum: [], gradientStart: '#0C4A6E', gradientEnd: '#0E7490' },
  { id: '3', title: 'リーダーシップ強化セミナー', category: 'リーダーシップ', date: '2026-09-22', timeStart: '09:00', timeEnd: '17:00', duration: '8時間', venue: '大阪ビジネスホール', capacity: 30, price: 45000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '佐藤 次郎', title: '組織開発コンサルタント', bio: '上場企業の組織変革を支援。' }, curriculum: [], gradientStart: '#1F2937', gradientEnd: '#374151' },
  { id: '4', title: 'SNSブランディング戦略講座', category: 'マーケティング', date: '2026-10-01', timeStart: '13:00', timeEnd: '17:00', duration: '4時間', venue: 'オンライン', capacity: 80, price: 18000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '山本 美咲', title: 'SNSマーケター', bio: 'インフルエンサーマーケティングの第一人者。' }, curriculum: [], gradientStart: '#0C4A6E', gradientEnd: '#0E7490' },
  { id: '5', title: '株式投資ポートフォリオ管理', category: '投資', date: '2026-10-05', timeStart: '14:00', timeEnd: '17:00', duration: '3時間', venue: '東京証券会館', capacity: 40, price: 35000, rating: 4, isGroup: false, isOnline: false, instructor: { name: '高橋 健一', title: 'ファンドマネージャー', bio: '20年以上の株式運用経験。' }, curriculum: [], gradientStart: '#1E1B4B', gradientEnd: '#312E81' },
  { id: '6', title: '野外サバイバルスキル体験会', category: 'アウトドア', date: '2026-10-10', timeStart: '09:00', timeEnd: '17:00', duration: '8時間', venue: '奥多摩自然公園', capacity: 20, price: 12000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '中村 剛', title: 'アウトドアインストラクター', bio: '自衛隊出身のサバイバル専門家。' }, curriculum: [], gradientStart: '#14532D', gradientEnd: '#166534' },
  { id: '7', title: 'データ分析・AI活用入門', category: 'テクノロジー', date: '2026-10-12', timeStart: '10:00', timeEnd: '16:00', duration: '6時間', venue: 'オンライン', capacity: 120, price: 30000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '伊藤 データ', title: 'データサイエンティスト', bio: 'Google出身のAIエンジニア。' }, curriculum: [], gradientStart: '#0F172A', gradientEnd: '#1E3A5F' },
  { id: '8', title: 'ビジネス交渉術マスタークラス', category: 'ビジネス', date: '2026-10-18', timeStart: '13:00', timeEnd: '18:00', duration: '5時間', venue: '新宿ビジネスタワー', capacity: 25, price: 55000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '渡辺 博', title: '交渉コンサルタント', bio: '外資系企業でM&Aを担当。' }, curriculum: [], gradientStart: '#18181B', gradientEnd: '#3F3F46' },
  { id: '9', title: '風景写真撮影テクニック講座', category: '写真', date: '2026-10-20', timeStart: '09:00', timeEnd: '13:00', duration: '4時間', venue: '代々木公園', capacity: 15, price: 15000, rating: 4, isGroup: false, isOnline: false, instructor: { name: '小林 写真', title: 'フォトグラファー', bio: '風景写真の第一人者。' }, curriculum: [], gradientStart: '#1C1917', gradientEnd: '#292524' },
]

export const FEATURED_EVENT = MOCK_EVENTS[0]
export const CATEGORIES = ['投資', 'マーケティング', 'リーダーシップ', 'アウトドア', '写真', 'テクノロジー', 'ビジネス']
```

---

## 3. State Management

**Redux Toolkit** — client state only (booking flow).

**File:** `store/bookingSlice.ts`

```ts
type BookingState = {
  selectedEvent: Event | null
  registrationType: 'individual' | 'group'
  quantity: number              // min 1, max 50
  paymentTiming: 'now' | 'later'
  purchaseType: 'normal' | 'gift' | 'bundle'
  participants: Participant[]
  showSuccessPopup: boolean
}
```

**Actions:**
- `setSelectedEvent(event)`
- `setRegistrationType('individual' | 'group')`
- `setQuantity(n)` — clamp 1–50
- `setPaymentTiming('now' | 'later')`
- `setPurchaseType(...)`
- `addParticipant()`
- `updateParticipant(index, field, value)`
- `confirmOrder()` → sets `showSuccessPopup: true`
- `resetBooking()`

---

## 4. Component Architecture

### Shared Components (`components/event-booking/`)

| Component | Props | Dùng ở |
|---|---|---|
| `EventCard` | `event: Event` | List |
| `EventBadge` | `type: 'group'\|'online'\|'category'`, `label` | List, Detail |
| `HeroBanner` | `event: Event` | List |
| `CategorySidebar` | `selected: string[]`, `onChange` | List |
| `TabNav` | `tabs`, `active`, `onChange` | List |
| `BookingSidebar` | `event: Event` | Detail |
| `CurriculumTimeline` | `items: CurriculumItem[]` | Detail |
| `QuantitySelector` | `value`, `min`, `max`, `onChange` | Detail, Checkout |
| `ParticipantForm` | `participants`, `onChange` | Checkout |
| `OrderSummaryPanel` | `event`, `quantity`, `total` | Checkout |
| `HallMap` | — | Checkout |
| `SeatCalendar` | — | Checkout |
| `SuccessPopup` | `event`, `quantity`, `onClose` | Checkout |
| `StepIndicator` | `currentStep: 1\|2\|3` | Checkout |

### Design Tokens (Tailwind custom config or CSS vars)

```ts
// Dùng inline style hoặc CSS vars — không cần Tailwind custom theme
const PURPLE = '#7C3AED'
const PURPLE_LIGHT = '#EDE9FF'
const PAGE_BG = '#EEEAF5'
const NAVBAR_BG = '#0B0118'
```

---

## 5. Page Structure

### `/events` — Event List
```
app/events/
  page.tsx          ← Server Component (RSC) — passes MOCK_EVENTS
  layout.tsx        ← optional

Structure:
<main bg="#EEEAF5">
  <Navbar />
  <HeroBanner event={FEATURED_EVENT} />
  <TabNav />
  <div className="flex gap-6 px-10">
    <CategorySidebar />
    <EventGrid events={filtered} />   ← 3 col grid
  </div>
  <Pagination />
</main>
```

### `/events/[id]` — Event Detail
```
app/events/[id]/
  page.tsx

Structure:
<main bg="#EEEAF5">
  <TopNav />
  <div className="grid grid-cols-[1fr_340px] gap-10 px-10">
    <div>  {/* left col */}
      <EventHeaderCard event />
      <InstructorCard event />
      <CurriculumTimeline items />
      <NotesAccordion />
    </div>
    <BookingSidebar event />   {/* sticky */}
  </div>
</main>
```

### `/checkout` — Checkout
```
app/checkout/
  page.tsx

Structure:
<main bg="#EEEAF5">
  <CheckoutHeader />
  <StepIndicator currentStep={1} />
  <div className="grid grid-cols-[1fr_340px] gap-6 px-10">
    <div>  {/* left form col */}
      <LoginInfoSection />
      <PaymentTimingSection />
      <OrderSummarySection />
      <GroupInfoAccordion />
      <PurchaseTypeSection />
      <QuantitySection />
      <ParticipantForm />
      <SeatSection />
      <TotalSection />
      <PaymentMethodSection />
    </div>
    <OrderSummaryPanel />   {/* sticky */}
  </div>
  {showSuccessPopup && <SuccessPopup />}
</main>
```

---

## 6. Key Implementation Notes

1. **No API calls** — mọi data từ `lib/mock/events.ts`, không có `fetch()`
2. **Navigation** — dùng `next/navigation` `useRouter().push()`
3. **Redux store** — wrap trong `app/layout.tsx` với `<Providers>`
4. **Sticky sidebar** — CSS `position: sticky; top: 24px`
5. **Success popup** — conditional render trong checkout page, Redux `showSuccessPopup`
6. **Price calculation** — `event.price × quantity` — computed trong `OrderSummaryPanel`
7. **Category filter** — client-side filter trên `MOCK_EVENTS` array
8. **Quantity clamp** — `Math.max(1, Math.min(50, value))` trong `setQuantity`
