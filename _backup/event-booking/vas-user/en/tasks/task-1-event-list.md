# Task 1 — Event List Screen (`/events`)

**Figma node:** `24012:87271`  
**Estimated time:** 6 hours  
**Assignee:** Frontend Dev

---

## Target Files

- `app/events/page.tsx` — Main page component (create or update)
- `components/event-booking/HeroBanner.tsx` — Hero banner (update)
- `components/event-booking/EventCard.tsx` — Event card (update)
- `lib/mock/events.ts` — Mock data + type definitions (verify and expand)

---

## Implementation Steps

### Step 1 — Verify and expand mock data (0.5h)

Check `lib/mock/events.ts`:
- Verify `Event` interface has `isFeatured: boolean` field
- Verify `MOCK_EVENTS` has 9+ items for pagination
- Add missing items if needed (follow DESIGN.md § 2.2 shape)
- Ensure each event has `isGroup`, `isOnline`, `isFeatured` flags set correctly

### Step 2 — Update HeroBanner component (1h)

Check `components/event-booking/HeroBanner.tsx` against Figma `24012:87271`:
- Props: `{ event: Event }` — no change needed
- Hero title uses `event.title` — verify OK
- Price uses `event.price.toLocaleString()` — verify OK
- CTA link: `href={/events/${event.id}}` — verify correct
- Right chart decoration: 14 bars, green/red alternating — verify OK
- "おすすめイベント" badge: bg `rgba(236,72,153,0.25)`, text `#F9A8D4`, 11px Medium — verify OK

### Step 3 — Update EventCard component (1h)

Check `components/event-booking/EventCard.tsx`:
- Thumbnail h=180px — verify OK
- Group badge: conditional on `event.isGroup` — verify OK
- Online badge: conditional on `event.isOnline` — verify OK
- Category pill: bg `#EDE9FF`, text `#7C3AED` — verify OK
- Star rating: `#FBBF24` — verify OK
- "詳細を見る" button: `href` is `/events/${event.id}` — verify correct

### Step 4 — Implement Event List page (3h)

Build `app/events/page.tsx`:

```
Layout structure:
1. Navbar (64px)
   - Logo circle (gradient #EC4899→#7C3AED) + "Hapaniss"
   - Nav links (セミナー・ワークショップ・勉強会・オンライン)
   - User avatar (36×36 circle, bg #7C3AED)

2. HeroBanner component
   - Pass first event where isFeatured=true

3. Tab Navigation (52px)
   - activeTab state (useState)
   - Tabs: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
   - Active: color #7C3AED, 3px purple underline

4. Content area (grid-template-columns: 220px 1fr)
   4a. Left sidebar (220px)
       - selectedCategories state (useState<string[]>)
       - Category list with checkboxes
       - Checkbox ON: bg #7C3AED, white ✓

   4b. Right area
       - Filtering logic:
         * selectedCategories empty → show all
         * selectedCategories not empty → match category
         * activeTab not "すべてのイベント" → match tab category
       - 3-column grid (gap: 20px)
       - EventCard component × N

5. Pagination
   - currentPage state (useState, initial: 1)
   - ITEMS_PER_PAGE = 9
   - Previous/Next + page number buttons
   - Active page: bg #7C3AED, white
```

**Business rules:**
- BR-04: Tab and checkbox are independent filters (both applied)
- "カートに追加" is disabled in Phase 1 (Q5)

### Step 5 — Verify behavior (0.5h)

- [ ] List displays 9 cards
- [ ] Category checkbox filtering works
- [ ] Tab filtering works
- [ ] "詳細を見る" click navigates to `/events/:id`
- [ ] Hero banner CTA navigates to `/events/:id`
- [ ] Pagination works

---

## AC Checklist (from SPEC.md)

- [ ] Event list page loads and displays a grid of event cards
- [ ] Each card shows: thumbnail, category badge, title, date, star rating, fee (¥)
- [ ] Group-eligible event cards show "グループ申し込み" badge
- [ ] Online events show "オンライン" tag
- [ ] Each card has a "詳細を見る" button (purple) that navigates to event detail
- [ ] Pagination controls appear at the bottom of the list
- [ ] Left sidebar displays category checkboxes
- [ ] User can select multiple categories simultaneously
- [ ] Tab navigation shows "すべてのイベント" (default) + category tabs
- [ ] Selecting a category filters displayed cards (mock behavior)
- [ ] Hero banner displays: featured event title, tagline, price, CTA button
- [ ] Background uses purple-to-indigo gradient
- [ ] CTA button navigates to the featured event's detail page
