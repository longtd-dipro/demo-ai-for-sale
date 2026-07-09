# Task 3 — Màn hình Checkout (`/checkout`)

**Figma node:** `24012:88302`  
**Thời gian ước tính:** 7 giờ  
**Phụ trách:** Frontend Dev

---

## File Liên Quan

- `app/checkout/page.tsx` — Trang checkout (cập nhật)
- `store/bookingSlice.ts` — Redux slice (cập nhật: thêm field còn thiếu)
- `components/event-booking/QuantitySelector.tsx` — Bộ chọn số lượng (tái sử dụng)

---

## Các Bước Triển Khai

### Bước 1 — Kiểm tra và cập nhật bookingSlice (1h)

Kiểm tra `store/bookingSlice.ts` cho tất cả các field state và action cần thiết:

**Field state cần có:**
```typescript
interface BookingState {
  selectedEvent: Event | null       // action: setSelectedEvent
  quantity: number                  // action: setQuantity (clamp 1–50)
  registrationType: 'individual' | 'group'  // action: setRegistrationType
  paymentTiming: 'now' | 'later'    // action: setPaymentTiming
  purchaseType: 'gift' | 'bundle'   // action: setPurchaseType
  participants: Participant[]        // actions: addParticipant, updateParticipant
  showSuccessPopup: boolean          // actions: confirmOrder, resetBooking
}
```

**Action cần có:**
- `setSelectedEvent(event: Event)` — cập nhật selectedEvent
- `setQuantity(n: number)` — clamp(n, 1, 50) rồi cập nhật quantity
- `setRegistrationType(type)` — cập nhật registrationType
- `setPaymentTiming(v)` — cập nhật paymentTiming
- `setPurchaseType(v)` — cập nhật purchaseType
- `addParticipant()` — thêm hàng rỗng vào participants
- `updateParticipant({ index, field, value })` — cập nhật field cụ thể của người tham dự
- `confirmOrder()` — đặt showSuccessPopup = true
- `resetBooking()` — reset toàn bộ state về giá trị ban đầu

Chỉ thêm những gì còn thiếu. Không sửa reducer hiện tại trừ khi phát hiện bug.

**Kiểm tra BR-01:** reducer `setQuantity` phải áp dụng `Math.max(1, Math.min(50, n))`

### Bước 2 — Kiểm tra và cập nhật trang checkout (4h)

So sánh `app/checkout/page.tsx` với Figma `24012:88302`:

**Header (60px):** — kiểm tra tất cả phần tử có đủ và đúng

**Step indicator:** — kiểm tra 3 bước hiển thị (chỉ ① là tím/active)

**Section ② Thời điểm thanh toán:**
- Radio mặc định: `paymentTiming: 'now'` trong initial state — kiểm tra
- "今すぐ払う" được chọn mặc định — kiểm tra

**Accordion thông tin nhóm:**
- State `groupOpen` (useState, ban đầu: false) — kiểm tra
- Header bg `#F0FDF4`, text `#065F46` — kiểm tra

**Loại đăng ký (2 nút):**
- Trạng thái chọn: border 2px `#7C3AED`, bg `#F5F3FF` — kiểm tra
- `dispatch(setPurchaseType(v))` khi click — kiểm tra

**Section số lượng:**
- `QuantitySelector` được tái sử dụng — kiểm tra
- Text hướng dẫn "最小1名 / 最大50名 / 残り47名" — kiểm tra (BR-02 mock)

**Bảng thông tin người tham dự:**
- Cột: `160px 180px 130px 130px 120px` — kiểm tra
- `participants.map()` render rows — kiểm tra
- `addParticipant()` dispatch khi click "＋ 参加者を追加" — kiểm tra
- Placeholder các field: 氏名・メール・電話番号・会社名・役職 — kiểm tra

**Section ③ Chọn chỗ ngồi:**
- Cảnh báo: bg `#FFFBEB`, text `#D97706` — kiểm tra
- 3 nút loại bán — kiểm tra
- Sơ đồ hội trường: h=140, gradient — kiểm tra
- Lưới calendar: 7 cột × 2 hàng — kiểm tra

**Hàng tổng + giảm giá:**
- `fmt(total)` = `event.price * quantity` — kiểm tra null safety
- Link "ディスカウントコードを追加 ＋" — kiểm tra

**Tab phương thức thanh toán:** — kiểm tra chuyển tab cc/bank và hiển thị form

**Panel sticky phải:**
- `小計 (${quantity}名)` cập nhật khi quantity thay đổi — kiểm tra
- Tổng màu đỏ `#DC2626` — kiểm tra
- "注文を確定する" dispatch `confirmOrder()` — kiểm tra

### Bước 3 — Kiểm tra cập nhật tổng tiền khi thay đổi số lượng (1h)

```typescript
// total được tính từ Redux state — phải tự cập nhật
const total = event ? event.price * quantity : 0
```

Test:
1. Điều hướng `/events/event-001` → "今すぐ予約する"
2. Trên `/checkout`, click nút ＋ vài lần
3. Kiểm tra tổng tiền trong panel phải cập nhật đúng (BR-03)

### Bước 4 — Kiểm tra hành vi end-to-end (1h)

- [ ] Header "CHECKOUT" căn giữa
- [ ] Step indicator hiển thị 3 bước (chỉ ① tím)
- [ ] ① Thông tin đăng nhập hiển thị tên + badge đã xác nhận
- [ ] ② Radio thời điểm thanh toán chuyển đổi (mặc định: 今すぐ払う)
- [ ] Tóm tắt đơn hàng hiển thị thông tin sự kiện
- [ ] Accordion thông tin nhóm mở/đóng
- [ ] Nút loại đăng ký chuyển đổi (quà/bundle)
- [ ] − / ＋ thay đổi số lượng → tổng trong panel phải cập nhật (BR-03)
- [ ] Form người tham dự nhận input
- [ ] "＋ 参加者を追加" thêm hàng (BR-10)
- [ ] Section ③ hiển thị đủ (sơ đồ hội trường + calendar)
- [ ] Tab phương thức thanh toán chuyển đổi (thẻ tín dụng / chuyển khoản)
- [ ] Panel phải giữ sticky khi cuộn
- [ ] "注文を確定する" hiển thị popup thành công (BR-08)

---

## Danh Sách AC (từ SPEC.md)

- [ ] Header hiển thị "CHECKOUT" ở giữa
- [ ] Nút quay lại góc trái, icon giỏ hàng + user góc phải
- [ ] Step indicator: ① ログイン情報 → ② 決済区分 → ③ 座席選択
- [ ] Panel phải sticky khi cuộn trang
- [ ] Hiển thị: tạm tính, giảm giá, tổng (tổng màu đỏ)
- [ ] Nút "注文を確定する" (màu tím) nổi bật
- [ ] ⚠ Cảnh báo chính sách hủy/hoàn tiền
- [ ] Nút − / ＋ thay đổi số lượng (min:1 max:50)
- [ ] Tổng tiền trong panel cập nhật khi đổi số lượng
- [ ] Hiển thị: "最小1名 / 最大50名 / 残り47名"
- [ ] Form render 1 hàng/người: họ tên, email, SĐT, công ty, chức vụ
- [ ] Nút "＋ 参加者を追加" thêm hàng mới
- [ ] Section "グループ情報" có thể thu gọn bằng accordion
- [ ] Mục ② có radio: "今すぐ払う" / "後で払う" (mặc định: 今すぐ払う)
- [ ] Ô nhập "ディスカウントコードを追加" hiển thị dưới tổng tiền
- [ ] Mục ③ có cảnh báo ⚠
- [ ] Sơ đồ hội trường hiển thị
- [ ] Calendar-style seat picker hiển thị (phân biệt trống/đã đặt)
