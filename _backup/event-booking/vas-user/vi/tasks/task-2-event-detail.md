# Task 2 — Màn hình chi tiết sự kiện (`/events/:id`)

**Figma node:** `24012:88096`  
**Thời gian ước tính:** 5 giờ  
**Phụ trách:** Frontend Dev

---

## File Liên Quan

- `app/events/[id]/page.tsx` — Trang chi tiết (cập nhật)
- `components/event-booking/QuantitySelector.tsx` — Bộ chọn số lượng (kiểm tra)
- `store/bookingSlice.ts` — Redux slice (kiểm tra)

---

## Các Bước Triển Khai

### Bước 1 — Xem lại code hiện tại (0.5h)

`app/events/[id]/page.tsx` đã được xem xét. Kiểm tra:
- Lấy tham số route qua `useParams<{ id: string }>()`
- Tìm sự kiện qua `MOCK_EVENTS.find(e => e.id === id)`
- Cập nhật Redux state qua `useEffect` + `dispatch(setSelectedEvent(event))`
- Kiểm soát accordion qua state `notesOpen`

### Bước 2 — Sửa và hoàn thiện cấu trúc trang (2h)

So sánh code hiện tại với Figma `24012:88096`:

**Nav trên (56px):**
- Link quay lại: `href="/events"`, color `#7C3AED` — kiểm tra OK
- Tên sự kiện căn giữa (rút gọn): `overflow: hidden, textOverflow: ellipsis` — kiểm tra OK
- Icon giỏ hàng: 36×36 circle, bg `#F5F3FF` — kiểm tra OK

**Thẻ header sự kiện (cột trái):**
- `grid-template-columns: 200px 1fr` — kiểm tra OK
- Thumbnail: `200×160px` (kiểm tra nếu hiện tại là `180px` cần cập nhật)
- Badge "有料": bg `#FFF3E0`, text `#D97706` — kiểm tra OK
- Hàng meta: 4 item (📅・⏰・📍・👥) — kiểm tra OK
- Mô tả: kiểm tra field `event.description` có tồn tại không; nếu không, dùng fallback

**Phần giảng viên:**
- Ảnh placeholder: 72×72 circle, gradient `#4C1D95→#6D28D9`, chữ cái đầu — kiểm tra OK
- Tên: `event.instructor.name` — kiểm tra OK
- Chức danh: `event.instructor.title` — kiểm tra OK
- Tiểu sử: `event.instructor.bio` — kiểm tra OK

**Phần chương trình:**
- Fallback sang 4 item mặc định khi `event.curriculum.length === 0` — kiểm tra OK
- Chấm timeline: 12×12 circle, bg `#7C3AED` — kiểm tra OK
- Đường kết nối: 2px, `#DDD6FE` — kiểm tra OK

**Accordion lưu ý:**
- Mặc định: `notesOpen = false` — kiểm tra OK
- Nhãn: "⚠ 受講に関する注意事項" — kiểm tra OK
- Toggle mũi tên: `notesOpen ? '∧' : '∨'` — kiểm tra OK

### Bước 3 — Cập nhật sidebar phải (2h)

Kiểm tra và cập nhật sidebar phải trong `app/events/[id]/page.tsx`:

**Hàng tab (sticky):**
- `position: 'sticky', top: 24` trên div cha — kiểm tra OK
- Tab dispatch: `dispatch(setRegistrationType(type))` — kiểm tra OK

**Bộ chọn số lượng:**
- Component `QuantitySelector` với `value={quantity}` và `onChange={n => dispatch(setQuantity(n))}` — kiểm tra OK
- BR-01: min=1, max=50 được áp dụng trong QuantitySelector — kiểm tra

**Nút "カートに追加":**
- Phase 1: thêm thuộc tính `disabled` + `opacity: 0.5`, `cursor: 'not-allowed'`
- Dựa trên Q5 (chưa giải quyết): nút hiển thị nhưng không hoạt động

**Nút "今すぐ予約する":**
- `Link href="/checkout"` — kiểm tra OK
- `setSelectedEvent` đã được dispatch qua useEffect trước khi điều hướng — kiểm tra OK

### Bước 4 — Kiểm tra hành vi (0.5h)

- [ ] `/events/event-001` hiển thị chi tiết sự kiện đúng
- [ ] ID không tồn tại hiển thị "イベントが見つかりません"
- [ ] Link quay lại điều hướng đến `/events`
- [ ] Tab "個人申し込み" / "グループ申し込み" chuyển đổi
- [ ] Nút − / ＋ thay đổi số lượng (min=1, max=50)
- [ ] Accordion lưu ý mở/đóng (mặc định: đóng)
- [ ] "今すぐ予約する" điều hướng đến `/checkout`
- [ ] Redux state có `selectedEvent` và `quantity` được set

---

## Danh Sách AC (từ SPEC.md)

- [ ] Badge "有料", tiêu đề (h1), mô tả ngắn được hiển thị
- [ ] Ngày / giờ (bắt đầu–kết thúc, tổng thời lượng) / địa điểm / sức chứa được hiển thị
- [ ] Phần giảng viên: ảnh, tên, chức danh, tiểu sử
- [ ] Chương trình timeline dọc (13:00 / 14:30 / 15:30 / 16:30)
- [ ] Lưu ý là accordion (mặc định đóng)
- [ ] Link "＜ Quay lại" góc trái trên về danh sách
- [ ] Icon giỏ hàng góc phải trên
- [ ] Sidebar phải (sticky) có 2 tab: "個人申し込み" / "グループ申し込み"
- [ ] Chuyển tab thay đổi nội dung sidebar
- [ ] Học phí hiển thị ¥80,000 / người
- [ ] Nút "カートに追加" hiển thị (Phase 1: vô hiệu hóa)
- [ ] Nút "今すぐ予約する" (màu tím, CTA chính) hiển thị
- [ ] Badge bảo mật hiển thị
- [ ] Nút − / ＋ thay đổi số lượng (min:1, max:50)
