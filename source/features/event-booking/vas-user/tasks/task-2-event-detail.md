# Task 2 — Event Detail Screen

**Route:** `/events/[id]`
**File:** `app/events/[id]/page.tsx`
**Estimate:** 4–6h
**AC:** US-04, US-05, US-06

---

## Goal

Xây dựng màn hình Event Detail gồm top nav, event header card (thumbnail + info), instructor, curriculum timeline, notes accordion, và booking sidebar sticky bên phải.

---

## Files to Create

| File | Mô tả |
|---|---|
| `app/events/[id]/page.tsx` | Page — lookup event từ mock by id |
| `components/event-booking/TopNav.tsx` | Back link + event title + cart |
| `components/event-booking/EventHeaderCard.tsx` | Thumbnail + 有料 + title + meta |
| `components/event-booking/InstructorCard.tsx` | Avatar + name + title + bio |
| `components/event-booking/CurriculumTimeline.tsx` | Timeline 4 items |
| `components/event-booking/NotesAccordion.tsx` | Collapsible notes |
| `components/event-booking/BookingSidebar.tsx` | Sticky sidebar với tabs + quantity + buttons |
| `components/event-booking/QuantitySelector.tsx` | − / ＋ buttons với min/max |

---

## Component Breakdown

### TopNav
```tsx
// bg white, h=56px, border-bottom #E5E7EB
// Left: "＜  セミナー詳細に戻る" link color #7C3AED → router.back()
// Center: event.title truncated, 13px gray
// Right: 🛒 icon, bg #F5F3FF
```

### EventHeaderCard
```tsx
// Layout: grid 2 cols [200px 1fr], gap 24px
// Left: div 200×200 gradient thumbnail (same as EventCard)
// Right:
//   - "有料" badge: bg #FFF3E0, text #D97706
//   - Title: 24px Bold #1E1B4B
//   - Description: 13px gray
//   - Meta row: [📅 date] [⏰ time] [📍 venue] [👥 capacity], 12px gray
```

### InstructorCard
```tsx
// Layout: flex gap-4
// Avatar: div 72×72 circle, gradient bg #4C1D95→#6D28D9, initial letter white centered
// Name: 15px Bold #1E1B4B
// Title: 12px Medium #7C3AED
// Bio: 12px Regular gray
```

### CurriculumTimeline
```tsx
// Props: items: { time, title, desc }[]
// Each item: grid [12px 80px 1fr]
//   - Dot: 12×12 circle #7C3AED
//   - Connector: 2px line #DDD6FE (không có ở item cuối)
//   - Time: 12px Medium #7C3AED
//   - Title: 13px SemiBold #1E1B4B
//   - Desc: 11px gray
```

### NotesAccordion
```tsx
// State: const [open, setOpen] = useState(false)
// Collapsed: h=56px, "⚠  受講に関する注意事項" + "∨" right
// Expanded: show cancellation policy, items to bring (static text)
// Border 1px #E5E7EB, radius 12px, bg white
```

### BookingSidebar
```tsx
// position: sticky, top: 24px
// Tab row: ['個人申し込み', 'グループ申し込み']
//   Active tab: bg #7C3AED, text white
//   Inactive: transparent, text #7C3AED
// Dropdown: "通常申し込み ∨" static
// QuantitySelector (min=1, max=50)
// Price: event.price.toLocaleString('ja-JP', {style:'currency', currency:'JPY'})
// "カートに追加" button: outlined purple
// "今すぐ予約する" button: bg #7C3AED, white → dispatch(setSelectedEvent(event)) → router.push('/checkout')
// Security badge: "✅ 安全なオンライン決済を保証しています"
// Sub-links: "カートに直接 | セミナー一覧に戻る"
```

### QuantitySelector
```tsx
// Props: value, min=1, max=50, onChange
// "−" button: bg #EDE9FF, text #7C3AED
//   disabled when value === min
// Number display: 20px Bold centered
// "＋" button: bg #7C3AED, text white
//   disabled when value === max
```

---

## Page Logic

```tsx
// app/events/[id]/page.tsx
'use client'
import { MOCK_EVENTS } from '@/lib/mock/events'
import { useParams } from 'next/navigation'

const params = useParams()
const event = MOCK_EVENTS.find(e => e.id === params.id)
if (!event) notFound()
```

---

## Redux Actions Used

```ts
dispatch(setSelectedEvent(event))
dispatch(setQuantity(n))
dispatch(setRegistrationType('individual' | 'group'))
```

---

## Acceptance Criteria (from SPEC)

- [ ] "有料" badge cam hiển thị
- [ ] Title 24px Bold, description gray
- [ ] Meta row: 4 items (date/time/venue/capacity)
- [ ] Instructor: avatar gradient + name + title tím + bio
- [ ] Curriculum: 4 timeline items (13:00/14:30/15:30/16:30) với dots tím
- [ ] Notes accordion collapsed mặc định, expand khi click
- [ ] Sidebar sticky: 2 tabs, quantity −/＋, price ¥80,000
- [ ] "今すぐ予約する" navigate đến `/checkout`
- [ ] "＜ セミナー詳細に戻る" navigate về `/events`
- [ ] Background `#EEEAF5`
