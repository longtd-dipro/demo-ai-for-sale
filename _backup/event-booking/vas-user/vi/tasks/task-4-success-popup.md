# Task 4 — Popup thành công (overlay trên Checkout)

**Figma node:** `24012:88829`  
**Thời gian ước tính:** 2 giờ  
**Phụ trách:** Frontend Dev

---

## File Liên Quan

- `components/event-booking/SuccessPopup.tsx` — Modal thành công (cập nhật)
- `app/checkout/page.tsx` — Logic hiển thị popup (kiểm tra)
- `store/bookingSlice.ts` — Actions confirmOrder / resetBooking (kiểm tra)

---

## Các Bước Triển Khai

### Bước 1 — Kiểm tra và cập nhật SuccessPopup component (1h)

So sánh `components/event-booking/SuccessPopup.tsx` với Figma `24012:88829`:

**Props:**
```typescript
interface Props {
  event: Event      // Dùng cho tiêu đề và tag sự kiện
  quantity: number  // Dùng hiển thị "X名"
  onClose: () => void  // Dispatch resetBooking
}
```

**Overlay:**
- `position: 'fixed'`, `inset: 0`, `z-index: 100` — kiểm tra OK
- `background: 'rgba(30,27,75,0.55)'` — kiểm tra OK

**Container modal:**
- width: 480px, radius: 20px, padding: 40px — kiểm tra OK
- shadow: `0 24px 64px rgba(30,27,75,0.28)` — kiểm tra OK
- `overflow: 'hidden'` để giữ dải gradient ở góc trên — kiểm tra OK

**Dải gradient trên (h=6px):**
- `position: 'absolute'`, `top: 0`, `left: 0`, `right: 0`
- `background: 'linear-gradient(to right, #EC4899, #7C3AED)'` — kiểm tra OK

**Vòng tròn check (80×80px):**
- Circle bg: `linear-gradient(135deg, #EC4899, #7C3AED)` — kiểm tra OK
- "✓": color white, fontSize: 36, fontWeight: 700 — kiểm tra OK
- Căn giữa: `margin: '20px auto 0'` — kiểm tra OK
- Kiểm tra quan trọng (design_spec.md § 9.1): dấu check phải được căn giữa trực quan trong vòng tròn
  - Nếu lệch: thêm `display: 'flex'`, `alignItems: 'center'`, `justifyContent: 'center'` vào div circle

**Text:**
- "ご予約が完了しました！": 22px Bold, `#1E1B4B`, căn giữa — kiểm tra OK
- Thông báo phụ: 13px Regular, `#6B7280`, căn giữa — kiểm tra OK

**Tag sự kiện:**
- bg `#F5F3FF`, radius: 10px, h=44, padding: 0 16px — kiểm tra OK
- Nội dung: `📅 {event.title} ・ {quantity}名` — kiểm tra OK
- color `#4C1D95`, 12px Medium — kiểm tra OK

**Nút "一覧に戻る":**
- `Link href="/events"` + `onClick={onClose}` — kiểm tra OK
- full width, h=52, radius: 12px
- bg `linear-gradient(to right, #7C3AED, #4C1D95)` — kiểm tra OK
- color white, 16px Bold — kiểm tra OK

**Nút đóng "×":**
- `position: 'absolute'`, `top: 16`, `right: 16`
- 28×28 circle, bg `#F3F4F6`, color `#9CA3AF` — kiểm tra OK
- `Link href="/events" onClick={onClose}` — kiểm tra OK

### Bước 2 — Kiểm tra trigger hiển thị (0.5h)

Kiểm tra `app/checkout/page.tsx`:

```typescript
// Kiểm tra popup hiển thị khi showSuccessPopup là true
{showSuccessPopup && event && (
  <SuccessPopup event={event} quantity={quantity} onClose={handleClose} />
)}

// Kiểm tra handleClose dispatch resetBooking
const handleClose = () => { dispatch(resetBooking()) }
```

Kiểm tra `store/bookingSlice.ts`:
- `confirmOrder()` đặt `showSuccessPopup = true`
- `resetBooking()` reset toàn bộ state về giá trị ban đầu (bao gồm `showSuccessPopup = false`)

### Bước 3 — Test luồng end-to-end (0.5h)

Test toàn bộ luồng đặt chỗ:
1. `/events` → click "詳細を見る" trên sự kiện bất kỳ
2. `/events/:id` → click "今すぐ予約する"
3. `/checkout` → click "注文を確定する"

Kiểm tra:
- [ ] Click "注文を確定する" hiện popup (BR-08)
- [ ] Popup hiển thị "ご予約が完了しました！"
- [ ] Thông báo phụ (xác nhận email) hiển thị
- [ ] Tag sự kiện hiển thị tên sự kiện và số người
- [ ] Click "一覧に戻る" điều hướng đến `/events`
- [ ] Redux state reset sau khi điều hướng (showSuccessPopup = false)
- [ ] "×" cũng điều hướng đến `/events`
- [ ] Dấu "✓" được căn giữa trực quan trong vòng tròn (design_spec.md § 9.1)

---

## Danh Sách AC (từ SPEC.md)

- [ ] Nhấn "注文を確定する" hiện popup thành công
- [ ] Popup hiển thị "ご予約が完了しました！"
- [ ] Thông báo email xác nhận đã được gửi
- [ ] Nút "一覧に戻る" về danh sách sự kiện (/events)
