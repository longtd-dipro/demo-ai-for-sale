# Task 2 — Event Detail Screen (`/events/:id`)

**Figma node:** `24012:88096`  
**Estimated time:** 5 hours  
**Assignee:** Frontend Dev

---

## Target Files

- `app/events/[id]/page.tsx` — Detail page (update)
- `components/event-booking/QuantitySelector.tsx` — Quantity selector (verify)
- `store/bookingSlice.ts` — Redux slice (verify)

---

## Implementation Steps

### Step 1 — Review existing code (0.5h)

`app/events/[id]/page.tsx` has been reviewed. Verify:
- Route param via `useParams<{ id: string }>()`
- Event lookup via `MOCK_EVENTS.find(e => e.id === id)`
- Redux state update via `useEffect` + `dispatch(setSelectedEvent(event))`
- Accordion controlled via `notesOpen` state

### Step 2 — Fix and complete page structure (2h)

Compare current implementation against Figma `24012:88096`:

**Top nav (56px):**
- Back link: `href="/events"`, color `#7C3AED` — verify OK
- Event name centered (truncated): `overflow: hidden, textOverflow: ellipsis` — verify OK
- Cart icon: 36×36 circle, bg `#F5F3FF` — verify OK

**Event header card (left column):**
- `grid-template-columns: 200px 1fr` — verify OK
- Thumbnail: `200×160px` (check if currently `180px` and needs update)
- "有料" badge: bg `#FFF3E0`, text `#D97706` — verify OK
- Meta row: 4 items (📅・⏰・📍・👥) — verify OK
- Description: check if `event.description` field exists; if not, use fallback

**Instructor section:**
- Photo placeholder: 72×72 circle, gradient `#4C1D95→#6D28D9`, initial letter — verify OK
- Name: `event.instructor.name` — verify OK
- Title: `event.instructor.title` — verify OK
- Bio: `event.instructor.bio` — verify OK

**Curriculum section:**
- Fallback to default 4 items when `event.curriculum.length === 0` — verify OK
- Timeline dot: 12×12 circle, bg `#7C3AED` — verify OK
- Connector line: 2px, `#DDD6FE` — verify OK

**Notes accordion:**
- Default: `notesOpen = false` — verify OK
- Label: "⚠ 受講に関する注意事項" — verify OK
- Toggle arrow: `notesOpen ? '∧' : '∨'` — verify OK

### Step 3 — Update right sidebar (2h)

Verify and update right sidebar in `app/events/[id]/page.tsx`:

**Tab row (sticky):**
- `position: 'sticky', top: 24` on parent div — verify OK
- Tab dispatch: `dispatch(setRegistrationType(type))` — verify OK

**Quantity selector:**
- `QuantitySelector` component with `value={quantity}` and `onChange={n => dispatch(setQuantity(n))}` — verify OK
- BR-01: min=1, max=50 enforced inside QuantitySelector — verify

**"カートに追加" button:**
- Phase 1: add `disabled` attribute + `opacity: 0.5`, `cursor: 'not-allowed'`
- Based on Q5 (unresolved): button visible but non-functional

**"今すぐ予約する" button:**
- `Link href="/checkout"` — verify OK
- `setSelectedEvent` dispatched via useEffect before navigation — verify OK

### Step 4 — Verify behavior (0.5h)

- [ ] `/events/event-001` shows event detail correctly
- [ ] Non-existent ID shows "イベントが見つかりません"
- [ ] Back link navigates to `/events`
- [ ] "個人申し込み" / "グループ申し込み" tabs switch
- [ ] − / ＋ buttons change quantity (min=1, max=50)
- [ ] Notes accordion opens/closes (default: closed)
- [ ] "今すぐ予約する" navigates to `/checkout`
- [ ] Redux state has `selectedEvent` and `quantity` set

---

## AC Checklist (from SPEC.md)

- [ ] "有料" badge, event title (h1), short description displayed
- [ ] Date / time (start–end, duration) / venue / capacity row displayed
- [ ] Instructor section shows: photo, name, title, bio
- [ ] Curriculum renders as vertical timeline (13:00 / 14:30 / 15:30 / 16:30)
- [ ] Notes/precautions section is accordion (collapsed by default)
- [ ] "＜ Back" link in top-left navigates to list
- [ ] Cart icon visible in top-right
- [ ] Right sticky sidebar has two tabs: "個人申し込み" / "グループ申し込み"
- [ ] Tab switching updates sidebar content
- [ ] Fee displays as ¥80,000 / person
- [ ] "カートに追加" button is present (Phase 1: disabled)
- [ ] "今すぐ予約する" button (purple, main CTA) is present
- [ ] Security badge shown
- [ ] − / ＋ buttons change quantity (min:1, max:50)
