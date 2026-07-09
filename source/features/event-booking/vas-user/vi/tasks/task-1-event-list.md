# Task 1 — Màn hình danh sách sự kiện (`/events`)

**Figma node:** `24012:87271`  
**Thời gian ước tính:** 6 giờ  
**Phụ trách:** Frontend Dev

---

## File Liên Quan

- `app/events/page.tsx` — Component trang chính (tạo mới hoặc cập nhật)
- `components/event-booking/HeroBanner.tsx` — Hero banner (cập nhật)
- `components/event-booking/EventCard.tsx` — Thẻ sự kiện (cập nhật)
- `lib/mock/events.ts` — Mock data + định nghĩa kiểu (kiểm tra và bổ sung)

---

## Các Bước Triển Khai

### Bước 1 — Kiểm tra và bổ sung mock data (0.5h)

Kiểm tra `lib/mock/events.ts`:
- Verify interface `Event` có field `isFeatured: boolean`
- Verify `MOCK_EVENTS` có 9+ item cho phân trang
- Bổ sung nếu thiếu (theo hình dạng DESIGN.md § 2.2)
- Đảm bảo mỗi event có đủ các cờ `isGroup`, `isOnline`, `isFeatured`

### Bước 2 — Cập nhật HeroBanner component (1h)

Kiểm tra `components/event-booking/HeroBanner.tsx` với Figma `24012:87271`:
- Props: `{ event: Event }` — không thay đổi
- Tiêu đề hero dùng `event.title` — kiểm tra OK
- Giá dùng `event.price.toLocaleString()` — kiểm tra OK
- Link CTA: `href={/events/${event.id}}` — xác nhận đúng
- Trang trí biểu đồ phải: 14 thanh, xanh/đỏ xen kẽ — kiểm tra OK
- Badge "おすすめイベント": bg `rgba(236,72,153,0.25)`, text `#F9A8D4`, 11px Medium — kiểm tra OK

### Bước 3 — Cập nhật EventCard component (1h)

Kiểm tra `components/event-booking/EventCard.tsx`:
- Thumbnail h=180px — kiểm tra OK
- Badge nhóm: có điều kiện theo `event.isGroup` — kiểm tra OK
- Badge online: có điều kiện theo `event.isOnline` — kiểm tra OK
- Pill danh mục: bg `#EDE9FF`, text `#7C3AED` — kiểm tra OK
- Đánh giá sao: `#FBBF24` — kiểm tra OK
- Nút "詳細を見る": `href` là `/events/${event.id}` — xác nhận đúng

### Bước 4 — Triển khai trang danh sách sự kiện (3h)

Xây dựng `app/events/page.tsx`:

```
Cấu trúc layout:
1. Navbar (64px)
   - Logo tròn (gradient #EC4899→#7C3AED) + "Hapaniss"
   - Nav links (セミナー・ワークショップ・勉強会・オンライン)
   - Avatar người dùng (36×36 circle, bg #7C3AED)

2. Component HeroBanner
   - Truyền event đầu tiên có isFeatured=true

3. Tab Navigation (52px)
   - State activeTab (useState)
   - Tabs: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
   - Active: color #7C3AED, 3px purple underline

4. Vùng nội dung (grid-template-columns: 220px 1fr)
   4a. Sidebar trái (220px)
       - State selectedCategories (useState<string[]>)
       - Danh sách danh mục với checkbox
       - Checkbox ON: bg #7C3AED, white ✓

   4b. Vùng phải
       - Logic lọc:
         * selectedCategories rỗng → hiển thị tất cả
         * selectedCategories không rỗng → khớp danh mục
         * activeTab khác "すべてのイベント" → khớp tab
       - Lưới 3 cột (gap: 20px)
       - Component EventCard × N

5. Phân trang
   - State currentPage (useState, ban đầu: 1)
   - ITEMS_PER_PAGE = 9
   - Nút Trước/Tiếp + nút số trang
   - Trang active: bg #7C3AED, white
```

**Quy tắc nghiệp vụ:**
- BR-04: Tab và checkbox là bộ lọc độc lập (áp dụng cả hai)
- "カートに追加" vô hiệu hóa ở Phase 1 (Q5)

### Bước 5 — Kiểm tra hành vi (0.5h)

- [ ] Danh sách hiển thị 9 thẻ
- [ ] Lọc theo checkbox danh mục hoạt động
- [ ] Lọc theo tab hoạt động
- [ ] Click "詳細を見る" điều hướng đến `/events/:id`
- [ ] CTA hero banner điều hướng đến `/events/:id`
- [ ] Phân trang hoạt động

---

## Danh Sách AC (từ SPEC.md)

- [ ] Trang danh sách tải và hiển thị grid các thẻ sự kiện
- [ ] Mỗi thẻ có: ảnh thumbnail, badge danh mục, tiêu đề, ngày, đánh giá sao, học phí (¥)
- [ ] Thẻ sự kiện hỗ trợ nhóm có badge "グループ申し込み"
- [ ] Sự kiện online có tag "オンライン"
- [ ] Mỗi thẻ có nút "詳細を見る" (màu tím) điều hướng đến trang chi tiết
- [ ] Phân trang hiển thị ở cuối danh sách
- [ ] Sidebar trái hiển thị checkbox danh mục
- [ ] Có thể chọn nhiều danh mục cùng lúc
- [ ] Tab navigation có "すべてのイベント" (mặc định) + tab theo danh mục
- [ ] Chọn danh mục lọc thẻ hiển thị (mock behavior)
- [ ] Hero banner hiển thị: tiêu đề, tagline, giá, nút CTA
- [ ] Nền gradient tím → indigo
- [ ] Nút CTA điều hướng đến trang chi tiết sự kiện được đề xuất
