# Requirements Analysis: Event Booking (List + Detail) — v2

## Summary

**Module:** Event Booking — Đặt chỗ Seminar/Sự kiện (VAS Japan)
**Mục đích:** Xây dựng nền tảng web cho phép End User duyệt danh sách seminar/workshop, xem chi tiết và bắt đầu luồng đăng ký tham gia — thay thế quy trình đăng ký qua điện thoại/email hiện tại.
**Actors liên quan:** End User (một chiều — Admin ngoài phạm vi Phase 1)
**Platform:** Web. SPEC yêu cầu responsive PC + smartphone, nhưng design nguồn (Figma) chỉ có frame desktop 1440px — xem AMB-08.
**Design nguồn:** Figma file `gKKJ9e2G5vhKxDjFVP8ETc`, Page 3 (node `6:19772`), gồm 4 frame: `Screen 1 — Event List`, `Screen 2 — Event Detail`, `Screen 3 — Checkout`, `Screen 4 — Success Popup`. Round này chỉ đọc sâu 2 frame đầu theo đúng scope user yêu cầu.

**Luồng trong scope (round này):**
- US-01 Duyệt danh sách sự kiện
- US-02 Lọc theo danh mục
- US-03 Xem sự kiện nổi bật qua Hero Banner
- US-04 Xem chi tiết sự kiện
- US-05 Chọn loại đăng ký tại màn hình chi tiết
- US-06 (chỉ phần trigger nút "今すぐ予約する" trên Detail — **không** cover trang Checkout đích đến)

**Out of scope (round này):**
- US-07 → US-13 (toàn bộ Checkout flow + Success popup) — dù đã có frame trong Figma (`Screen 3`, `Screen 4`), user chỉ yêu cầu Event List + Event Detail round này; sẽ phân tích ở round riêng.

**Dependencies:** Đã có `testing/event-booking/v1/` (analysis/plan/test-cases) dựa trên 2 screenshot cũ (`list_event.png`, `detail_event.png`) có nhiều điểm lệch SPEC (xem `v1/analysis.md`). Round `v2` này dùng nguồn Figma mới, chính xác và khớp SPEC hơn hẳn — coi là **nguồn thiết kế thay thế**, không phải bản vá của v1. Không tái sử dụng AMB/AC của v1.

---

## Q&A — Ambiguities

> Phát sinh từ việc cross-check text SPEC.md với 2 frame Figma thực tế (`Screen 1 — Event List`, `Screen 2 — Event Detail`, node `63:8803` / `63:9004`). So với round v1 (dựa trên screenshot cũ), thiết kế Figma này khớp SPEC tốt hơn nhiều — số lượng ambiguity giảm đáng kể và không có mục nào ở mức High.

### Screen: Event List

| ID | Reference | Screen | Question (VN) + Assumption/Đề xuất | Impact | Severity | Status |
|----|-----------|--------|--------------------------------------|--------|----------|--------|
| AMB-01 | AC-16 (US-03) | Event List | SPEC yêu cầu nền Hero Banner gradient tím→indigo, nhưng design thực tế dùng nền tối (navy/đen) kèm biểu đồ cột kiểu chứng khoán (liên quan chủ đề "đầu tư" của event đang nổi bật). Đề xuất: cập nhật SPEC theo design; xác nhận nền banner có thay đổi theo category của event nổi bật không, hay cố định 1 kiểu nền tối. | Ảnh hưởng Expected Result của Visual TC cho Hero Banner background | Medium | TBD |
| AMB-02 | AC-09 (US-02) | Event List | Sidebar hiển thị 7 category kèm số lượng: 投資(24)/マーケティング(18)/リーダーシップ(12)/アウトドア(8)/写真(15)/テクノロジー(21)/ビジネス(33) — nhiều hơn 2 mục so với SPEC gốc (chỉ liệt kê 5, thiếu テクノロジー và ビジネス). Đề xuất: cập nhật SPEC theo danh sách 7 category trong design. | Ảnh hưởng test data + số lượng TC filter cho US-02 | Medium | TBD |
| AMB-03 | AC-11, AC-13 (US-02) — trả lời Q2 SPEC | Event List | Q2 SPEC hỏi tab category có trùng sidebar không. Design cho thấy Tab Bar (すべてのイベント/セミナー/ワークショップ/勉強会/オンライン) lọc theo **LOẠI HÌNH sự kiện**, khác hẳn trục dữ liệu category sidebar (投資/マーケティング...). Đề xuất: xác nhận đây là 2 trục filter độc lập hoạt động kết hợp (AND) — trả lời cho Q2 SPEC. | Ảnh hưởng thiết kế Decision Table cho US-02 (kết hợp Tab + Category filter) | Medium | TBD |
| AMB-04 | AC-06 (US-01) | Event List | Trong 9 card mẫu, badge góc trên-trái thumbnail chỉ thấy 1-trong-2: "グループ申し込み" HOẶC "オンライン" — không có card nào hiển thị cả 2 cùng lúc. Cần xác nhận: nếu 1 event vừa group-eligible vừa online, layout hiển thị đồng thời 2 badge sẽ ra sao (xếp chồng/xếp ngang). | Ảnh hưởng Visual TC cho trường hợp card có cả 2 badge cùng lúc | Low | TBD |

### Screen: Event Detail

| ID | Reference | Screen | Question (VN) + Assumption/Đề xuất | Impact | Severity | Status |
|----|-----------|--------|--------------------------------------|--------|----------|--------|
| AMB-05 | AC-20 (US-04) | Event Detail | Giảng viên hiển thị avatar dạng chữ cái đầu (VD "田") trên nền gradient tròn, không phải ảnh thật. Cần xác nhận: đây là fallback khi chưa có ảnh, hay là design chính thức (avatar chữ luôn thay ảnh thật cho giảng viên). | Ảnh hưởng Field-Level Validation / Visual TC cho ảnh giảng viên | Medium | TBD |
| AMB-06 | §7 Q5 (SPEC) | Event Detail | Nút "カートに追加" hiển thị dạng outline button bình thường, không có dấu hiệu disabled — khác với assumption SPEC Q5 (cart là Nice-to-Have, disabled ở Phase 1). Cần xác nhận trạng thái enable/disable thật của nút này ở Phase 1. | Quyết định TC nút này test theo hướng click No-op (disabled) hay thêm giỏ hàng thành công (enabled) | Medium | TBD |
| AMB-07 | AC-23 (US-04) | Event Detail | Link "＜" hiển thị text "セミナー詳細に戻る" (nghĩa: quay lại CHI TIẾT seminar), trong khi hành vi thực tế điều hướng về DANH SÁCH (theo flow SPEC 5.1, đang đứng ở trang Detail). Có thể là copy chưa chính xác trong design (kỳ vọng "セミナー一覧に戻る" — quay lại danh sách). Cần xác nhận label đúng trước khi viết TC verify text. | TC verify label link có thể sai nếu design chưa fix copy | Low | TBD |

### Chung — List & Detail

| ID | Reference | Screen | Question (VN) + Assumption/Đề xuất | Impact | Severity | Status |
|----|-----------|--------|--------------------------------------|--------|----------|--------|
| AMB-08 | §2 Actors, §6 (SPEC) | List & Detail | SPEC yêu cầu responsive cho cả PC và smartphone, nhưng Figma Page 3 chỉ có frame desktop (1440px) cho cả 2 screen — không có frame mobile để đối chiếu. Đề xuất: bổ sung frame mobile hoặc xác nhận round này chỉ cần cover desktop; responsive mobile sẽ test theo nguyên tắc chung (không có design reference riêng). | Ảnh hưởng phạm vi Visual TC responsive — không có design reference cho mobile breakpoint | Low | TBD |

> **TBD** = chưa được PM/BA confirm | **Answered** = đã có câu trả lời (sửa tay `analysis.md` để update sau khi PM/BA trả lời)

---

## Acceptance Criteria

### US-01 — Duyệt danh sách sự kiện

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-01 | AC-01 | Trang danh sách tải và hiển thị grid các thẻ sự kiện (3 cột × 3 hàng = 9 card/trang) | Confirmed |
| REQ-01 | AC-02 | Mỗi thẻ hiển thị: thumbnail, category badge/tag, tiêu đề, ngày (📅), học phí (¥) | Confirmed |
| REQ-01 | AC-03 | Mỗi thẻ hiển thị star rating (★★★★☆) | Confirmed |
| REQ-01 | AC-04 | Thẻ event hỗ trợ nhóm hiển thị badge "グループ申し込み" (góc trên-trái thumbnail, màu tím) | Confirmed |
| REQ-01 | AC-05 | Thẻ event online hiển thị tag "オンライン" (góc trên-trái thumbnail, màu xanh lá) | Confirmed |
| REQ-01 | AC-06 | Card vừa group-eligible vừa online hiển thị đồng thời cả 2 badge | TBD *(AMB-04 — không có mẫu card nào thể hiện cả 2 cùng lúc)* |
| REQ-01 | AC-07 | Mỗi thẻ có nút "詳細を見る" (tím) điều hướng sang đúng trang chi tiết của event tương ứng | Confirmed |
| REQ-01 | AC-08 | Pagination hiển thị ở cuối danh sách (dạng số trang: 1, 2, 3, 4, 5) | Confirmed |

### US-02 — Lọc sự kiện theo danh mục

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-02 | AC-09 | Sidebar trái hiển thị checkbox danh mục kèm số lượng: 投資(24)/マーケティング(18)/リーダーシップ(12)/アウトドア(8)/写真(15)/テクノロジー(21)/ビジネス(33) | Assumed *(AMB-02 — 2 category cuối không có trong SPEC gốc)* |
| REQ-02 | AC-10 | Có thể chọn nhiều danh mục cùng lúc (checkbox độc lập) | Assumed |
| REQ-02 | AC-11 | Tab Bar hiển thị "すべてのイベント" (mặc định, active) + セミナー/ワークショップ/勉強会/オンライン — lọc theo loại hình sự kiện, độc lập với category sidebar | Assumed *(AMB-03)* |
| REQ-02 | AC-12 | Chọn danh mục lọc thẻ hiển thị trong grid (mock behavior) | Assumed |
| REQ-02 | AC-13 | Chọn Tab loại hình kết hợp đồng thời với category filter đang chọn (logic AND) | TBD *(AMB-03)* |

### US-03 — Xem sự kiện nổi bật qua Hero Banner

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-03 | AC-14 | Hero banner xuất hiện ở đầu trang danh sách, có badge "✦ おすすめイベント" | Confirmed |
| REQ-03 | AC-15 | Banner hiển thị: tiêu đề, mô tả ngắn, giá ("今すぐ ¥5,000"), nút CTA ("今すぐ申し込む →") | Confirmed |
| REQ-03 | AC-16 | Nền banner gradient tím → indigo | TBD *(AMB-01 — design dùng nền tối + biểu đồ cột, không phải gradient)* |
| REQ-03 | AC-17 | Nút CTA điều hướng đến trang chi tiết của sự kiện nổi bật tương ứng | Assumed |

### US-04 — Xem chi tiết sự kiện

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-04 | AC-18 | Badge "有料", tiêu đề (h1), mô tả ngắn hiển thị đúng | Confirmed |
| REQ-04 | AC-19 | Ngày (📅) / giờ bắt đầu–kết thúc + tổng thời lượng (⏰) / địa điểm (📍) / định員 (👥) hiển thị trên 1 hàng | Confirmed |
| REQ-04 | AC-20 | Phần giảng viên: avatar, tên, chức danh, tiểu sử hiển thị | TBD *(AMB-05 — avatar dạng chữ cái, không phải ảnh thật)* |
| REQ-04 | AC-21 | Chương trình hiển thị dạng timeline dọc: 4 mục (13:00〜/14:30〜/15:30〜/16:30〜), mỗi mục có tiêu đề + mô tả | Confirmed |
| REQ-04 | AC-22 | Lưu ý (注意事項) hiển thị dạng accordion, mặc định đóng (chỉ hiện dòng cảnh báo + chevron ∨) | Confirmed |
| REQ-04 | AC-23 | Link "＜ [label]" góc trái trên điều hướng về danh sách sự kiện | Confirmed *(label thật: "セミナー詳細に戻る" — nội dung copy có thể chưa khớp hành vi, xem AMB-07)* |
| REQ-04 | AC-24 | Icon giỏ hàng (🛒) hiển thị góc phải trên | Confirmed |

### US-05 — Chọn loại đăng ký tại màn hình chi tiết

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-05 | AC-25 | Sidebar phải (sticky) có 2 tab: "個人申し込み" (mặc định active) / "グループ申し込み" | Confirmed |
| REQ-05 | AC-26 | Chuyển tab thay đổi nội dung sidebar | Assumed |
| REQ-05 | AC-27 | Dropdown loại đăng ký mặc định "通常申し込み" | Confirmed |
| REQ-05 | AC-28 | Số lượng tham dự (− / 1 / ＋) hiển thị trên sidebar Detail | Confirmed |
| REQ-05 | AC-29 | Học phí hiển thị "¥80,000 / 1名" | Confirmed |
| REQ-05 | AC-30 | Nút "カートに追加" hiển thị | Confirmed *(trạng thái enable/disable — AMB-06)* |
| REQ-05 | AC-31 | Nút CTA chính "今すぐ予約する" (tím, main CTA) hiển thị | Confirmed |
| REQ-05 | AC-32 | Badge bảo mật "✅ 安全なオンライン決済を保証しています" hiển thị | Confirmed |
| REQ-05 | AC-33 | Link phụ "カートに直接 ｜ セミナー一覧に戻る" hiển thị bên dưới badge bảo mật | Confirmed |

### US-06 — Tiến đến Checkout (chỉ phần trigger — không cover trang đích)

| REQ ID | AC ID | AC Content | Status |
|--------|-------|-----------|--------|
| REQ-06 | AC-34 | Nhấn "今すぐ予約する" điều hướng sang trang Checkout (chỉ verify điều hướng xảy ra, không verify nội dung trang Checkout — ngoài scope round này) | Confirmed |

## Screen Inventory

| Screen/Frame | Nguồn (Figma frame name) | Ghi chú |
|---|---|---|
| Event List | `Screen 1 — Event List` (node `63:8803`) | Figma file `gKKJ9e2G5vhKxDjFVP8ETc`, Page 3 |
| Event Detail | `Screen 2 — Event Detail` (node `63:9004`) | cùng file, Page 3 |

> Page 3 còn có `Screen 3 — Checkout` (node `63:9079`) và `Screen 4 — Success Popup` (node `63:9258`) — ngoài scope round này, để phân tích ở round riêng khi user yêu cầu.

## History
- v2 (2026-07-09): `/analyze-req` — phân tích lại Event List + Event Detail dựa trên nguồn thiết kế Figma mới (Page 3), thay thế nguồn screenshot cũ dùng ở `v1/`.
