# Task 4 — Success Popup

**Rendered in:** `app/checkout/page.tsx` (overlay)
**Estimate:** 1–2h
**AC:** US-13

---

## Goal

Popup overlay hiển thị khi user nhấn "注文を確定する". Overlay toàn màn hình, modal trắng centered, gradient check circle, message, event tag, và nút "一覧に戻る".

---

## Files to Create

| File | Mô tả |
|---|---|
| `components/event-booking/SuccessPopup.tsx` | Overlay + modal |

---

## Component Breakdown

### SuccessPopup
```tsx
// Props:
//   event: Event
//   quantity: number
//   onClose: () => void  → dispatch(resetBooking()) + router.push('/events')

// Outer overlay:
//   position: fixed, inset-0, z-50
//   bg: rgba(30,27,75,0.55)
//   display: flex, align-center, justify-center

// Modal:
//   width: 480px, bg white, radius 20px, padding 40px
//   shadow: 0px 24px 64px rgba(30,27,75,0.28)

// Top gradient strip:
//   height: 6px, gradient #EC4899 → #7C3AED
//   border-radius top only

// Close button ×:
//   position: absolute, top-4 right-4
//   28×28 circle, bg #F3F4F6, text #9CA3AF

// Check circle:
//   80×80, radius full, margin: 0 auto
//   background: linear-gradient(#EC4899, #7C3AED)
//   "✓" text 36px Bold white, text-align center, line-height 80px

// Main message:
//   "ご予約が完了しました！"
//   22px Bold #1E1B4B, text-center, mt-6

// Sub message:
//   "ご登録のメールアドレスに確認メールをお送りしました。"
//   13px Regular gray, text-center, mt-2

// Event tag:
//   bg #F5F3FF, radius 10px, h=44, px=16, mt-5
//   "📅 {event.title} ・ {quantity}名"
//   12px Medium #4C1D95

// Back button:
//   width full, h=52, radius 12px, mt-4
//   background: linear-gradient(#7C3AED, #4C1D95)
//   "一覧に戻る" 16px Bold white, text-center
//   onClick: onClose()
```

---

## Integration in Checkout Page

```tsx
// app/checkout/page.tsx
const showSuccessPopup = useAppSelector(s => s.booking.showSuccessPopup)

return (
  <>
    {/* ... checkout content ... */}
    {showSuccessPopup && (
      <SuccessPopup
        event={selectedEvent}
        quantity={quantity}
        onClose={() => {
          dispatch(resetBooking())
          router.push('/events')
        }}
      />
    )}
  </>
)
```

---

## Redux Action Used

```ts
// Triggered by "注文を確定する" in OrderSummaryPanel:
dispatch(confirmOrder())   // sets showSuccessPopup: true

// Triggered by "一覧に戻る" in SuccessPopup:
dispatch(resetBooking())   // resets all booking state
```

---

## Acceptance Criteria (from SPEC)

- [ ] Overlay dark `rgba(30,27,75,0.55)` phủ toàn màn hình
- [ ] Modal trắng width 480px, centered, shadow
- [ ] Top gradient strip pink → tím (6px)
- [ ] Check circle gradient, "✓" white centered
- [ ] "ご予約が完了しました！" 22px Bold centered
- [ ] Sub-message email confirmation gray centered
- [ ] Event tag: bg `#F5F3FF`, event title + quantity
- [ ] "一覧に戻る" gradient button → navigate `/events` + reset Redux state
- [ ] Close × button top-right
