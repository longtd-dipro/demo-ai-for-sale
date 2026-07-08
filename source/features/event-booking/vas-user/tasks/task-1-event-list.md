# Task 1 — Event List Screen

**Route:** `/events`
**File:** `app/events/page.tsx`
**Estimate:** 4–6h
**AC:** US-01, US-02, US-03

---

## Goal

Xây dựng màn hình Event List gồm Navbar + Hero Banner + Tab Nav + Sidebar filter + Card grid + Pagination. Dùng mock data từ `lib/mock/events.ts`.

---

## Files to Create

| File | Mô tả |
|---|---|
| `lib/mock/events.ts` | Mock data (9 events, FEATURED_EVENT, CATEGORIES) |
| `app/events/page.tsx` | Page component |
| `components/event-booking/Navbar.tsx` | Dark navbar `#0B0118` |
| `components/event-booking/HeroBanner.tsx` | Hero gradient + CTA |
| `components/event-booking/TabNav.tsx` | Tab bar với active underline |
| `components/event-booking/CategorySidebar.tsx` | Flat checkbox list |
| `components/event-booking/EventCard.tsx` | Card với thumbnail + badges + button |
| `components/event-booking/EventBadge.tsx` | Reusable badge pill |

---

## Component Breakdown

### Navbar
```tsx
// bg #0B0118, h=64px
// Logo: gradient circle + "Hapaniss" text
// Nav links: セミナー・ワークショップ・勉強会・オンライン, color #C4B5E6
// Avatar: purple circle #7C3AED, initial "U"
```

### HeroBanner
```tsx
// bg: linear-gradient(to right, #1A0A3D, #0D0523, #050210), h=288px
// Left: pill badge + title "上場者向け投資戦略" + subtitle + price + CTA button
// CTA: bg #7C3AED, text white, "今すぐ申し込む →"
// onClick → router.push(`/events/${FEATURED_EVENT.id}`)
// Right: decorative chart (div with colored bars)
```

### TabNav
```tsx
// tabs: ['すべてのイベント', 'セミナー', 'ワークショップ', '勉強会', 'オンライン']
// Active: text #7C3AED, border-bottom 3px #7C3AED
// bg white, border-bottom 1px #E5E7EB
```

### CategorySidebar
```tsx
// Props: selected: string[], onChange: (cats: string[]) => void
// bg: transparent (no card)
// Checkbox: 16×16, radius 4px
//   Active: bg #7C3AED, ✓ white
//   Inactive: border 1.5px #D1D5DB
// Category label 13px + count "(24)" gray right-aligned
```

### EventCard
```tsx
// Props: event: Event
// Card: bg white, radius 12px, shadow
// Thumbnail: div 356×180px, gradient từ event.gradientStart → event.gradientEnd
// Badges on thumbnail: EventBadge (group=purple, online=green)
// Category badge below image: pill #EDE9FF, text #7C3AED
// Title: 14px SemiBold, 2 lines max
// Date: 12px gray
// Stars: ★★★★☆ yellow + price right-aligned purple
// Button: "詳細を見る" full width, bg #7C3AED, white text, centered
// onClick → router.push(`/events/${event.id}`)
```

---

## Mock Data to Use

```ts
import { MOCK_EVENTS, FEATURED_EVENT, CATEGORIES } from '@/lib/mock/events'
```

---

## Page Logic

```tsx
// app/events/page.tsx
'use client'
const [selectedCats, setSelectedCats] = useState<string[]>([])
const [activeTab, setActiveTab] = useState('すべてのイベント')

const filtered = selectedCats.length === 0
  ? MOCK_EVENTS
  : MOCK_EVENTS.filter(e => selectedCats.includes(e.category))
```

---

## Acceptance Criteria (from SPEC)

- [ ] Grid 3 cột hiển thị 9 event cards
- [ ] Badge "グループ申し込み" (purple) trên cards `isGroup=true`
- [ ] Badge "オンライン" (green) trên cards `isOnline=true`
- [ ] Category badge pill `#EDE9FF` dưới thumbnail
- [ ] "詳細を見る" button màu `#7C3AED`, navigate đến `/events/:id`
- [ ] Sidebar checkbox filter hoạt động (client-side)
- [ ] Hero CTA navigate đến `/events/1`
- [ ] Pagination hiển thị cuối trang (static, 5 buttons)
- [ ] Background page `#EEEAF5`
