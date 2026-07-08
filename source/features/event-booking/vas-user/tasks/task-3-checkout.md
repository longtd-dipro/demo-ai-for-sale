# Task 3 — Checkout Screen

**Route:** `/checkout`
**File:** `app/checkout/page.tsx`
**Estimate:** 6–8h
**AC:** US-06〜US-12

---

## Goal

Xây dựng màn hình Checkout gồm header, step indicator, toàn bộ form sections bên trái, và sticky order summary panel bên phải. Tất cả dữ liệu từ Redux store (đã set ở Task 2). Nhấn "注文を確定する" → show SuccessPopup (Task 4).

---

## Files to Create

| File | Mô tả |
|---|---|
| `app/checkout/page.tsx` | Page — đọc Redux state |
| `components/event-booking/CheckoutHeader.tsx` | "CHECKOUT" centered header |
| `components/event-booking/StepIndicator.tsx` | ①②③ step circles |
| `components/event-booking/LoginInfoSection.tsx` | Mục ① user info |
| `components/event-booking/PaymentTimingSection.tsx` | Mục ② radio buttons |
| `components/event-booking/OrderSummarySection.tsx` | Event thumbnail + name + date |
| `components/event-booking/GroupInfoAccordion.tsx` | Green accordion |
| `components/event-booking/PurchaseTypeSection.tsx` | Gift / Bundle options |
| `components/event-booking/ParticipantForm.tsx` | Dynamic participant rows |
| `components/event-booking/SeatSection.tsx` | Hall map + calendar grid |
| `components/event-booking/PaymentMethodSection.tsx` | CC / 銀行振込 tabs + form |
| `components/event-booking/OrderSummaryPanel.tsx` | Right sticky panel |

---

## Component Breakdown

### CheckoutHeader
```tsx
// bg white, h=60px, border-bottom #E5E7EB
// "＜ 戻る" left: color #7C3AED → router.back()
// "CHECKOUT" center: 18px Bold #1E1B4B
// "🛒 👤" right
```

### StepIndicator
```tsx
// Props: currentStep: 1 | 2 | 3
// Each step: circle 28×28 + label
//   Active: bg #7C3AED, text white
//   Inactive: bg #E5E7EB, text #9CA3AF
// Connector line 48px #E5E7EB between steps
// Labels: ① ログイン情報 · ② 決済区分 · ③ 座席選択
```

### LoginInfoSection (①)
```tsx
// Numbered badge ① purple
// User row: bg #F7F5FF, radius 8px
//   "山田 太郎" + "✓ 確認済み" badge (bg #D1FAE5, text #059669) + "変更する" link
```

### PaymentTimingSection (②)
```tsx
// Radio: ['今すぐ払う', '後で払う']
// Default: '今すぐ払う'
// Active radio filled #7C3AED
// dispatch(setPaymentTiming(value))
```

### GroupInfoAccordion
```tsx
// bg #F0FDF4, text #065F46
// "▼ グループ情報 — 代表者: 山田 太郎 / {quantity}名"
// Toggle open/close
```

### PurchaseTypeSection
```tsx
// Question: "どのようにご購入しますか？"
// Option A "ギフトとして購入": border #E5E7EB
// Option B "付帯で申し込む": border #7C3AED bg #F5F3FF (selected)
// dispatch(setPurchaseType(value))
```

### QuantitySection
```tsx
// Reuse <QuantitySelector> from Task 2
// value từ Redux: booking.quantity
// Show: "最小1名 / 最大50名 / 残り47名"
// dispatch(setQuantity(n)) với clamp 1–50
```

### ParticipantForm
```tsx
// Render booking.quantity rows
// Each row: 5 inputs (氏名/メール/電話番号/会社名/役職)
// Input: bg #F9FAFB, border #E5E7EB, radius 6px, 12px
// Placeholder per column
// "＋ 参加者を追加" link → dispatch(addParticipant())
// dispatch(updateParticipant(index, field, value)) on change
```

### SeatSection (③)
```tsx
// ⚠ Warning: bg #FFFBEB, text #D97706
// 3 type buttons: [一般に販売 | 個別に申し込む | まとめて申し込む]
//   Active: border #7C3AED bg #F5F3FF
// HallMap: div gradient #7C3AED→#4C1D95, h=160, "メインホール" centered white
// SeatCalendar:
//   7 cols (月〜日) × 2 rows
//   Available: bg #7C3AED text white "A-11"
//   Reserved: bg #EDE9FF text gray "予約済"
```

### PaymentMethodSection
```tsx
// Tab: ['クレジットカード', '銀行振込']
// Active CC: bg #F5F3FF, border-bottom 2px #7C3AED
// CC Form:
//   - カード番号 full-width, placeholder "0000 0000 0000 0000"
//   - 有効期限 / CVV / カード名義 3-col
//   - Input: bg #F9FAFB, border #E5E7EB, h=44
```

### OrderSummaryPanel (right sticky)
```tsx
// position: sticky, top: 24px
// shadow rgba(76,29,149,0.12)
// 小計 (Nx): price × quantity
// 割引: −¥0
// Divider
// 合計金額: total (red #DC2626, 24px Bold)
// Discount input: placeholder "コードを入力"
// "注文を確定する" btn: bg #7C3AED → dispatch(confirmOrder())
// "カートに直接 / セミナー一覧に戻る" links
// ⚠ Policy warning: bg #FFFBEB text #D97706
```

---

## Page Logic

```tsx
// app/checkout/page.tsx
'use client'
const { selectedEvent, quantity, showSuccessPopup } = useAppSelector(s => s.booking)
const total = (selectedEvent?.price ?? 0) * quantity

// guard: if no selectedEvent → redirect('/events')
```

---

## Acceptance Criteria (from SPEC)

- [ ] "CHECKOUT" header centered, back button tím
- [ ] Step ① active (purple), ②③ gray
- [ ] Login section: "山田 太郎" + "✓ 確認済み" badge xanh
- [ ] Payment radio: "今すぐ払う" selected mặc định
- [ ] Quantity: − / ＋ hoạt động, min=1 max=50, hiển thị "残り47名"
- [ ] Participant form: số hàng = quantity, có placeholder text
- [ ] "＋ 参加者を追加" thêm hàng mới
- [ ] Hall map gradient tím, "メインホール" centered
- [ ] Calendar: ô trống tím/white, ô "予約済" tím nhạt/gray
- [ ] CC form fields với placeholder
- [ ] Right panel sticky, tổng đỏ `#DC2626`
- [ ] "注文を確定する" → show SuccessPopup
- [ ] Background `#EEEAF5`
