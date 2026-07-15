# Task 4 — Success Popup (overlay on Checkout)

**Figma node:** `24012:88829`  
**Estimated time:** 2 hours  
**Assignee:** Frontend Dev

---

## Target Files

- `components/event-booking/SuccessPopup.tsx` — Success modal (update)
- `app/checkout/page.tsx` — Popup display logic (verify)
- `store/bookingSlice.ts` — confirmOrder / resetBooking actions (verify)

---

## Implementation Steps

### Step 1 — Verify and update SuccessPopup component (1h)

Compare `components/event-booking/SuccessPopup.tsx` against Figma `24012:88829`:

**Props:**
```typescript
interface Props {
  event: Event      // Used for event title and event tag
  quantity: number  // Used for "X名" display
  onClose: () => void  // Dispatches resetBooking
}
```

**Overlay:**
- `position: 'fixed'`, `inset: 0`, `z-index: 100` — verify OK
- `background: 'rgba(30,27,75,0.55)'` — verify OK

**Modal container:**
- width: 480px, radius: 20px, padding: 40px — verify OK
- shadow: `0 24px 64px rgba(30,27,75,0.28)` — verify OK
- `overflow: 'hidden'` to contain gradient strip at top corners — verify OK

**Top gradient strip (h=6px):**
- `position: 'absolute'`, `top: 0`, `left: 0`, `right: 0`
- `background: 'linear-gradient(to right, #EC4899, #7C3AED)'` — verify OK

**Check circle (80×80px):**
- Circle bg: `linear-gradient(135deg, #EC4899, #7C3AED)` — verify OK
- "✓": color white, fontSize: 36, fontWeight: 700 — verify OK
- Centered: `margin: '20px auto 0'` — verify OK
- Critical check (design_spec.md § 9.1): checkmark must be visually centered inside circle
  - If off-center: add `display: 'flex'`, `alignItems: 'center'`, `justifyContent: 'center'` to circle div

**Text:**
- "ご予約が完了しました！": 22px Bold, `#1E1B4B`, centered — verify OK
- Sub message: 13px Regular, `#6B7280`, centered — verify OK

**Event tag:**
- bg `#F5F3FF`, radius: 10px, h=44, padding: 0 16px — verify OK
- Content: `📅 {event.title} ・ {quantity}名` — verify OK
- color `#4C1D95`, 12px Medium — verify OK

**"一覧に戻る" button:**
- `Link href="/events"` + `onClick={onClose}` — verify OK
- full width, h=52, radius: 12px
- bg `linear-gradient(to right, #7C3AED, #4C1D95)` — verify OK
- color white, 16px Bold — verify OK

**Close "×" button:**
- `position: 'absolute'`, `top: 16`, `right: 16`
- 28×28 circle, bg `#F3F4F6`, color `#9CA3AF` — verify OK
- `Link href="/events" onClick={onClose}` — verify OK

### Step 2 — Verify display trigger (0.5h)

Check `app/checkout/page.tsx`:

```typescript
// Verify popup shows when showSuccessPopup is true
{showSuccessPopup && event && (
  <SuccessPopup event={event} quantity={quantity} onClose={handleClose} />
)}

// Verify handleClose dispatches resetBooking
const handleClose = () => { dispatch(resetBooking()) }
```

Check `store/bookingSlice.ts`:
- `confirmOrder()` sets `showSuccessPopup = true`
- `resetBooking()` resets all state to initial (including `showSuccessPopup = false`)

### Step 3 — End-to-end flow test (0.5h)

Full booking flow test:
1. `/events` → click "詳細を見る" on any event
2. `/events/:id` → click "今すぐ予約する"
3. `/checkout` → click "注文を確定する"

Verify:
- [ ] "注文を確定する" click shows popup (BR-08)
- [ ] Popup shows "ご予約が完了しました！"
- [ ] Sub-message (email confirmation notice) shown
- [ ] Event tag shows event name and participant count
- [ ] "一覧に戻る" click navigates to `/events`
- [ ] Redux state resets after navigation (showSuccessPopup = false)
- [ ] "×" also navigates to `/events`
- [ ] Checkmark "✓" visually centered in circle (design_spec.md § 9.1)

---

## AC Checklist (from SPEC.md)

- [ ] Clicking "注文を確定する" shows success popup
- [ ] Popup shows "ご予約が完了しました！" message
- [ ] Confirmation email notice shown in popup
- [ ] "一覧に戻る" button navigates back to event list (/events)
