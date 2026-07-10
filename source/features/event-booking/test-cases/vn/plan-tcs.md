# TC Implementation Plan: Event Booking (List + Detail) — v2

> Screen breakdown dựa trên Screen Inventory đã confirm trong `analysis.md` (Figma Page 3: `Screen 1 — Event List` node `63:8803`, `Screen 2 — Event Detail` node `63:9004`). Thứ tự Component theo đúng thứ tự xuất hiện trên UI, top-to-bottom / left-to-right.

## Event List

- **Archetype:** List / Search
- **Chiến lược Test Case:**
  - Test độc lập Sidebar Category filter (7 checkbox), Tab Bar loại hình, Pagination — không test toàn bộ tổ hợp giữa 3 nhóm này
  - Tổ hợp ưu tiên: Category filter + Tab Bar loại hình (logic AND, AMB-03/AC-13) — vì đây là 2 trục filter chính cùng ảnh hưởng trực tiếp Event Grid, rủi ro sai kết quả cao nhất
  - Data Display: verify Event Card map đúng dữ liệu theo từng field (category badge, group badge, online tag, star rating, giá, ngày) đối chiếu AC-02 → AC-06
  - Boundary data cho Event Grid: 0 kết quả sau filter, 1 kết quả, đủ 1 trang (9 card), nhiều hơn 1 trang (chuyển sang trang 2 qua Pagination)
- **UI chung:** Trang danh sách sự kiện (`/events`) gồm: Navbar (logo, nav link loại hình, avatar user) → Hero Banner (event nổi bật) → Tab Bar loại hình → layout 2 cột (Sidebar Category filter trái + Event Grid phải, 3 cột × 3 hàng) → Pagination cuối trang.

| Component | Component Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|
| Navbar (logo, nav link セミナー/ワークショップ/勉強会/オンライン, avatar user) | Static Nav / Icon Button | Low | — | — |
| Hero Banner (badge おすすめイベント, title, mô tả, giá, CTA, background) | Banner / Card | Medium | — | CTA điều hướng sang Event Detail của event nổi bật (AC-17); background chưa khớp SPEC (AMB-01) |
| Tab Bar (すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン) | Tab Group | Medium | Decision Table — kết hợp AND với Category filter (AMB-03/AC-13) | Ảnh hưởng kết quả hiển thị Event Grid; kết hợp cùng Sidebar Category filter |
| Sidebar — カテゴリ filter (7 checkbox kèm số lượng) | Checkbox group | Medium | EP — chọn 0 / 1 / nhiều category cùng lúc | Ảnh hưởng kết quả hiển thị Event Grid; kết hợp cùng Tab Bar (AMB-02, AMB-03) |
| Event Card (thumbnail, category badge/tag, group badge, online tag, title, date, star rating, giá) | Card (repeating list item) | Medium | EP — group có/không × online có/không × giá cao/thấp | Dữ liệu phụ thuộc toàn bộ filter (Category + Tab Bar) ở trên; trường hợp card có cả 2 badge cùng lúc chưa xác nhận (AMB-04) |
| Event Card — "詳細を見る" button | Button (Link) | Medium | — | Điều hướng sang đúng Event Detail của event tương ứng |
| Pagination (số trang 1-5) | Pagination control | Low | Boundary — trang đầu / trang giữa / trang cuối | Ảnh hưởng danh sách card hiển thị; giữ nguyên filter/tab đang áp dụng khi chuyển trang |

## Event Detail

- **Archetype:** Detail / View
- **Chiến lược Test Case:**
  - Data mapping đúng cho toàn bộ field tĩnh trên EventHeader, Instructor, Curriculum, Info Row — đối chiếu đúng theo event đã click từ Event Card ở List (AC-18 → AC-21)
  - Sidebar đăng ký (Tab / Dropdown / Quantity / Giá) là nhóm tương tác chính: Tab "cá nhân/nhóm" đóng vai trò master điều khiển nội dung còn lại (AC-26) — test độc lập việc chuyển Tab trước, sau đó mới xét Quantity Stepper thay đổi giá theo Boundary Tier (BR-01, BR-03)
  - Cross-component: CTA "今すぐ予約する" phải mang đúng dữ liệu Tab + Quantity đã chọn khi điều hướng sang Checkout (AC-34) — chỉ verify điều hướng, không verify nội dung Checkout (ngoài scope)
  - Record không tồn tại: truy cập `/events/:id` với id không tồn tại → error rõ ràng, không crash
- **UI chung:** Trang chi tiết sự kiện (`/events/:id`) gồm: TopNav (back link, page title, cart icon) → 2 cột chính (trái: EventHeader + Instructor + Curriculum timeline + Notes accordion) → Sidebar phải sticky (Tab đăng ký + Dropdown + Quantity + giá + CTA + policy).

| Component | Component Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|
| TopNav — "＜ セミナー詳細に戻る" link | Link | Low | — | Điều hướng về Event List; label copy có thể chưa khớp hành vi (AMB-07) |
| TopNav — page title, cart icon | Static Text / Icon Button | Low | — | — |
| EventHeader (badge 有料, category tag, title, mô tả, info row ngày/giờ/địa điểm/定員) | Static Text / Badge | Medium | — | Dữ liệu phải khớp đúng Event Card tương ứng đã click ở List |
| Instructor (avatar chữ cái, tên, chức danh, bio) | Card (static info) | Low | — | Avatar dạng chữ cái thay vì ảnh thật (AMB-05) |
| Curriculum Timeline (4 mục: giờ bắt đầu + tiêu đề + mô tả) | Timeline (static list) | Low | — | — |
| Notes Accordion (⚠ 注意事項) | Accordion | Medium | State Transition — đóng ⇄ mở; default state: đóng (AC-22) | — |
| Sidebar — Tab 個人申し込み / グループ申し込み | Tab Group | High | State Transition — chọn tab thay đổi nội dung sidebar (dropdown/quantity/giá) | Là "master" điều khiển các component bên dưới (dropdown, quantity, giá) |
| Sidebar — Dropdown loại đăng ký (mặc định "通常申し込み") | Dropdown | Medium | — | Phụ thuộc Tab đăng ký đang chọn |
| Sidebar — Quantity Stepper (− / 1 / ＋) | Stepper (Number Input) | High | Boundary Tier — min 1 / max 50 (BR-01) | Phụ thuộc Tab đăng ký; ảnh hưởng trực tiếp giá hiển thị bên dưới |
| Sidebar — Giá hiển thị (¥80,000 / 1名) | Static Text | High | Decision Table — đơn giá × số lượng theo Tab đăng ký (BR-03) | Phụ thuộc Tab đăng ký + Quantity Stepper |
| Sidebar — "カートに追加" button | Button | Medium | — | Trạng thái enable/disable chưa xác nhận (AMB-06); phụ thuộc Tab + Quantity |
| Sidebar — CTA chính "今すぐ予約する" | Button | High | — | Điều hướng sang Checkout mang theo dữ liệu Tab + Quantity đã chọn (AC-34) |
| Sidebar — Security badge "✅ 安全なオンライン決済を保証しています" | Static Badge / Text | Low | — | — |
| Sidebar — Sub-link "カートに直接 ｜ セミナー一覧に戻る" | Link | Low | — | "カートに直接" liên quan trạng thái nút カートに追加 (AMB-06); "セミナー一覧に戻る" điều hướng về List |

## Ghi chú tổng quát
- **Assumption môi trường test:** Phase 1 dùng mock data tĩnh (không có backend/API thật) — mọi hành vi filter/tính giá/điều hướng test theo dữ liệu mock hiển thị sẵn trên Figma, không cần môi trường ngoài.

## History
- v2 (2026-07-09): `/plan-tcs` — khởi tạo cho Event List + Event Detail dựa trên `analysis.md` v2 (nguồn Figma Page 3), thay thế cấu trúc component ở `v1/plan-tcs.md`.
