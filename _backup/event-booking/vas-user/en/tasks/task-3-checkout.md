# Task 3 — Checkout Screen (`/checkout`)

**Figma node:** `24012:88302`  
**Estimated time:** 7 hours  
**Assignee:** Frontend Dev

---

## Target Files

- `app/checkout/page.tsx` — Checkout page (update)
- `store/bookingSlice.ts` — Redux slice (update: add missing fields)
- `components/event-booking/QuantitySelector.tsx` — Quantity selector (reuse)

---

## Implementation Steps

### Step 1 — Verify and update bookingSlice (1h)

Check `store/bookingSlice.ts` for all required state fields and actions:

**Required state fields:**
```typescript
interface BookingState {
  selectedEvent: Event | null       // action: setSelectedEvent
  quantity: number                  // action: setQuantity (clamped 1–50)
  registrationType: 'individual' | 'group'  // action: setRegistrationType
  paymentTiming: 'now' | 'later'    // action: setPaymentTiming
  purchaseType: 'gift' | 'bundle'   // action: setPurchaseType
  participants: Participant[]        // actions: addParticipant, updateParticipant
  showSuccessPopup: boolean          // actions: confirmOrder, resetBooking
}
```

**Required actions:**
- `setSelectedEvent(event: Event)` — update selectedEvent
- `setQuantity(n: number)` — clamp(n, 1, 50) then update quantity
- `setRegistrationType(type)` — update registrationType
- `setPaymentTiming(v)` — update paymentTiming
- `setPurchaseType(v)` — update purchaseType
- `addParticipant()` — append empty row to participants
- `updateParticipant({ index, field, value })` — update specific field of specific participant
- `confirmOrder()` — set showSuccessPopup = true
- `resetBooking()` — reset all state to initial values

Add only what is missing. Do not modify existing reducers unless a bug is found.

**BR-01 check:** `setQuantity` reducer must apply `Math.max(1, Math.min(50, n))`

### Step 2 — Verify and update checkout page (4h)

Compare `app/checkout/page.tsx` against Figma `24012:88302`:

**Header (60px):** — verify all elements present and correct

**Step indicator:** — verify 3 steps display (only ① is purple/active)

**Section ② Payment timing:**
- Radio default: `paymentTiming: 'now'` in initial state — verify
- "今すぐ払う" default selected — verify

**Group info accordion:**
- `groupOpen` state (useState, initial: false) — verify
- Header bg `#F0FDF4`, text `#065F46` — verify

**Purchase type (2 buttons):**
- Selected state: border 2px `#7C3AED`, bg `#F5F3FF` — verify
- `dispatch(setPurchaseType(v))` on click — verify

**Quantity section:**
- `QuantitySelector` reused — verify
- Guidance text "最小1名 / 最大50名 / 残り47名" — verify (BR-02 mock)

**Participant info table:**
- Columns: `160px 180px 130px 130px 120px` — verify
- `participants.map()` renders rows — verify
- `addParticipant()` dispatch on "＋ 参加者を追加" — verify
- Field placeholders: 氏名・メール・電話番号・会社名・役職 — verify

**Section ③ Seat selection:**
- Warning: bg `#FFFBEB`, text `#D97706` — verify
- 3 sales-type buttons — verify
- Hall map: h=140, gradient — verify
- Calendar grid: 7 columns × 2 rows — verify

**Total + discount row:**
- `fmt(total)` = `event.price * quantity` — verify null safety
- "ディスカウントコードを追加 ＋" link — verify

**Payment method tabs:** — verify cc/bank tab switching and form display

**Right sticky panel:**
- `量 (${quantity}名)` updates when quantity changes — verify
- Total in red `#DC2626` — verify
- "注文を確定する" dispatches `confirmOrder()` — verify

### Step 3 — Verify total updates on quantity change (1h)

```typescript
// total is computed from Redux state — should auto-update
const total = event ? event.price * quantity : 0
```

Test:
1. Navigate `/events/event-001` → "今すぐ予約する"
2. On `/checkout`, click ＋ button several times
3. Verify right panel total updates correctly (BR-03)

### Step 4 — End-to-end behavior check (1h)

- [ ] Header "CHECKOUT" centered
- [ ] 3-step indicator displays (only ① purple)
- [ ] ① Login info shows name + verified badge
- [ ] ② Payment timing radio switches (default: 今すぐ払う)
- [ ] Order summary shows event info
- [ ] Group info accordion opens/closes
- [ ] Purchase type buttons switch (gift / bundle)
- [ ] − / ＋ changes quantity → right panel total updates (BR-03)
- [ ] Participant form accepts input
- [ ] "＋ 参加者を追加" adds rows (BR-10)
- [ ] ③ seat section displays (hall map + calendar)
- [ ] Payment method tabs switch (credit / bank transfer)
- [ ] Right panel stays sticky while scrolling
- [ ] "注文を確定する" shows success popup (BR-08)

---

## AC Checklist (from SPEC.md)

- [ ] Checkout header shows "CHECKOUT" centered
- [ ] Back button top-left, cart + user icons top-right
- [ ] Step indicator: ① ログイン情報 → ② 決済区分 → ③ 座席選択
- [ ] Right panel is sticky (stays visible while scrolling)
- [ ] Subtotal, discount, total shown (total in red)
- [ ] "注文を確定する" button (purple) prominently placed
- [ ] ⚠ Cancellation policy warning shown
- [ ] − / ＋ buttons change quantity (min:1 max:50)
- [ ] Summary panel total updates on quantity change (mock)
- [ ] Guidance shown: "最小1名 / 最大50名 / 残り47名"
- [ ] Participant form renders one row per participant
- [ ] "＋ 参加者を追加" adds a new row
- [ ] "グループ情報" accordion is collapsible
- [ ] Section ② shows radio: "今すぐ払う" / "後で払う" (default: 今すぐ払う)
- [ ] "ディスカウントコードを追加" input appears below total
- [ ] Section ③ warning displayed
- [ ] Hall map displayed
- [ ] Calendar seat picker displayed (available vs reserved visually distinct)
