# TC Review Report — Event Booking (List + Detail) — v2

**Reviewer:** Claude AI
**Reviewed:** `testing/event-booking/v2/vn/test-cases.md`
**Đối chiếu:** `testing/event-booking/v2/vn/analysis.md`, `testing/event-booking/v2/vn/plan-tcs.md`
**Ngày review:** 2026-07-10
**Tổng TCs:** 100 (51 Event List + 49 Event Detail)

---

## Tổng quan

| Tier | Số issues |
|------|-----------|
| 🔴 Critical | 0 |
| 🟠 Major | 3 |
| 🟡 Minor | 2 |
| **Tổng** | **5** |

**Verdict:** NEEDS FIX
> Không có Critical, nhưng có 3 issue Major cần fix trước khi handoff QC.

**Điểm mạnh:** C1 (AC Coverage) — cả 34/34 AC trong `analysis.md` đều có ≥1 TC positive trace tới, không thiếu AC nào. C2 (Test Data) và C3 (Expected Result) đều pass — không phát hiện placeholder hay expected result mơ hồ nào trong 100 TC.

---

## Issues chi tiết

### 🔴 Critical

*Không phát hiện issue nào.*

### 🟠 Major

| # | TC / AC | Tiêu chí | Mô tả issue | Action đề xuất |
|---|---------|----------|-------------|----------------|
| 1 | EVD-015, EVD-018 | M1 — TC Independence | Precondition ghi "đã thực hiện EVD-014" / "đã thực hiện EVD-017" — 2 TC back-transition (Notes Accordion, Sidebar Tab) phụ thuộc trực tiếp vào việc đã chạy TC khác trước đó, vi phạm nguyên tắc độc lập. Nếu tester chạy riêng EVD-015 hoặc EVD-018 mà không chạy đúng thứ tự trước, TC không reproduce được. | Viết lại Precondition thành mô tả trạng thái trực tiếp + thêm bước đưa về trạng thái đó ngay trong Steps của chính TC đó. VD EVD-015: Precondition đổi thành "Accordion đang ở trạng thái đóng", Steps đổi thành "1. Click header accordion để mở<br>2. Click lại header accordion để đóng". Tương tự cho EVD-018. |
| 2 | EVL-025 / AC-12, AC-13 | M2 — Negative Coverage (Traceability) | EVL-025 là TC Negative hợp lệ (kết hợp Tab+Category không có kết quả → empty state) nhưng cột Traceability ID đang để "N/A" thay vì AC-12/AC-13. Hệ quả: khi đối chiếu ma trận traceability, AC-12 và AC-13 bị hiểu nhầm là chỉ có Positive TCs, thiếu Negative — dù thực tế TC negative đã tồn tại, chỉ là gắn sai ID. | Sửa cột Traceability ID của EVL-025 từ `N/A` thành `AC-12, AC-13`. |
| 3 | AC-08 (Pagination) | M2 — Negative Coverage | 4 TC hiện có cho Pagination (EVL-038→041) đều là UI/Logic/Data hợp lệ, chưa có TC negative cho trường hợp truy cập trực tiếp URL với số trang không hợp lệ (VD `/events?page=999` hoặc `?page=0`, `?page=-1`) — trong khi EVL-043 đã xác nhận URL có thể được bookmark/truy cập trực tiếp, nên đây là input path thực sự cần test. | Thêm 1 TC negative: truy cập `/events?page=999` (vượt tổng số trang) → hệ thống xử lý hợp lý (redirect về trang cuối hoặc hiển thị empty state), không crash trắng trang. |

### 🟡 Minor

| # | TC / AC | Tiêu chí | Mô tả issue | Action đề xuất |
|---|---------|----------|-------------|----------------|
| 1 | 29 TC (Category = "Data", "Boundary", "Behavior (Web)", "UI (Desktop)") | N1 — Format Consistency | Theo Output Format của skill `rbt_manual_testing`, cột Category chỉ quy định 4 giá trị component-level (UI/Validate/Behavior/Logic) + 3 giá trị flow-level (Happy Path/Negative/Security). File hiện dùng thêm 4 giá trị mở rộng không có trong danh sách gốc: "Data" (11 TC), "Boundary" (5 TC), "Behavior (Web)" (9 TC), "UI (Desktop)" (4 TC) — tổng 29/100 TC. Các giá trị này tự thân dễ hiểu và hữu ích cho việc lọc, nhưng không nhất quán với quy ước gốc, có thể gây lệch dropdown nếu file Excel template có validation cố định cho cột Category. | Chọn 1 trong 2: (a) Giữ nguyên 4 giá trị mở rộng nhưng ghi chú chính thức vào `plan-tcs.md`/`test-cases.md` là quy ước riêng của module này, hoặc (b) Gộp lại về 4 giá trị gốc (VD "Data"→"UI", "Boundary"→"Logic", "Behavior (Web)"/"UI (Desktop)"→"Behavior") nếu cần khớp cứng với template Excel. |
| 2 | Event List / Event Detail — Testing Dimensions (Web) | N2 — Platform Fit | `testing_dimensions/SKILL.md` mục Web Platform > Responsive & Layout có yêu cầu test Zoom 125%/150% (không chỉ resize cửa sổ). File hiện có TC resize xuống 768px (EVL-045) cho List nhưng chưa có TC Zoom riêng cho cả 2 Screen. | Thêm 1 TC mỗi Screen: "Check trang hiển thị không vỡ layout, chữ không bị cắt khi zoom trình duyệt lên 125% và 150%". |

---

## Checklist cho người được review

**Cần fix trước khi handoff (Critical):**
- [ ] (không có)

**Nên fix trước khi handoff (Major):**
- [ ] Viết lại Precondition/Steps của EVD-015 và EVD-018 để không còn tham chiếu TC khác
- [ ] Sửa Traceability ID của EVL-025 thành `AC-12, AC-13`
- [ ] Thêm TC negative cho Pagination — truy cập số trang không hợp lệ qua URL

**Có thể fix sau (Minor):**
- [ ] Thống nhất quy ước giá trị cột Category (giữ mở rộng có ghi chú, hoặc gộp về 4 giá trị gốc)
- [ ] Thêm TC Zoom 125%/150% cho Event List và Event Detail

---

> Cả 3 Major + 2 Minor ở trên đã được áp dụng vào `test-cases.md` v3 (`testing/event-booking/v3/`).
