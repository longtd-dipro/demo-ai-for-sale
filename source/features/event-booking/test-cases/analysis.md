# QC Analysis — Event Booking Feature

**Feature:** event-booking
**QC:** AI QC Manual Tester
**Date:** 2026-07-08
**Input:** SPEC.md + Figma "AI DESIGN (New member)" (4 screens)

---

## 1. Requirement Summary

| Module | User Stories | Acceptance Criteria |
|---|---|---|
| Event List | US-01, US-02, US-03 | 16 ACs |
| Event Detail | US-04, US-05 | 15 ACs |
| Checkout | US-06, US-07, US-08, US-09, US-10, US-11, US-12 | 22 ACs |
| Success Popup | US-13 | 4 ACs |
| **Total** | **13 US** | **57 ACs** |

---

## 2. Figma UI Verification Points

Dựa trên screenshot 4 screens từ Figma page "AI DESIGN (New member)":

### Screen 1 — Event List
- Navbar màu `#0B0118` (dark purple), logo Hapaniss, avatar tím
- Hero gradient `#1A0A3D → #050210`, badge "おすすめイベント" màu pink
- Tab bar trắng, active tab "すべてのイベント" có underline tím
- Sidebar flat (không có card bg), category checkboxes
- 9 event cards, 3 cột, gradient thumbnail theo category
- Badge "グループ申し込み" (purple) và "オンライン" (green) trên ảnh
- Button "詳細を見る" màu `#7C3AED`, text centered
- Pagination buttons, active màu tím

### Screen 2 — Event Detail
- Background `#EEEAF5` (light lavender)
- Top nav: back link màu tím, cart icon
- Thumbnail gradient 200×200 bên trái event header
- Badge "有料" cam (`#D97706`) trên nền `#FFF3E0`
- Curriculum timeline: 4 dots tím + connector lines `#DDD6FE`
- Notes accordion collapsed mặc định, hiển thị "∨"
- Sidebar sticky: tab tím active, quantity −/＋, price ¥80,000, 2 buttons

### Screen 3 — Checkout
- Header "CHECKOUT" centered
- Step indicator: ① tím, ②③ xám
- グループ情報 accordion background xanh lá `#F0FDF4`
- Option B "付帯で申し込む" có border tím `#7C3AED` khi selected
- Hall map gradient tím, "メインホール" centered
- Calendar grid: ô trống màu tím, ô "予約済" màu `#EDE9FF`
- Right panel: tổng ¥440,000 màu đỏ `#DC2626`, button "注文を確定する" tím

### Screen 4 — Success Popup
- Dark overlay `rgba(30,27,75,0.55)`
- Modal trắng, top gradient strip pink → tím
- Check circle gradient, ✓ centered
- "ご予約が完了しました！" text centered
- Event tag background `#F5F3FF`
- Button "一覧に戻る" gradient tím

---

## 3. Risk Areas

| Risk | Mức độ | Lý do |
|---|---|---|
| Quantity boundary (min 1 / max 50) | 🔴 High | Business rule BR-01, dễ bị off-by-one |
| Success popup trigger | 🔴 High | Phase 1 luôn hiện popup — nếu sai flow toàn bộ E2E thất bại |
| Sticky sidebar on scroll | 🟡 Medium | CSS sticky có thể fail trên một số browser |
| Tab switching (個人/グループ) | 🟡 Medium | State management, dễ bị stale UI |
| Participant form dynamic rows | 🟡 Medium | "＋ 参加者を追加" cần render đúng số hàng theo quantity |
| Price calculation mock | 🟡 Medium | ¥80,000 × quantity phải update đúng trong summary panel |
| Category filter mock | 🟢 Low | Phase 1 mock only, không cần API |
| Discount code | 🟢 Low | Phase 1 không validate, chỉ UI |
| Seat calendar visual | 🟢 Low | UI-only, không có booking logic |

---

## 4. Test Scope

### In Scope (Phase 1)
- ✅ Functional: navigation flows, UI display, form rendering
- ✅ UI: màu sắc, layout, button/badge theo Figma
- ✅ Boundary: quantity min/max, form required fields display
- ✅ Happy path end-to-end: List → Detail → Checkout → Popup
- ✅ Sub-flows: group booking, hero CTA

### Out of Scope (Phase 2)
- ❌ API integration / real payment
- ❌ Backend validation
- ❌ Authentication real flow
- ❌ Performance testing
- ❌ Cross-browser automated testing

---

## 5. Ambiguities Flagged

| # | Điểm chưa rõ | Ảnh hưởng |
|---|---|---|
| A1 | Nội dung cảnh báo cancellation policy chưa có | TC-29 cần placeholder text |
| A2 | Tab categories ngoài "すべてのイベント" chưa confirm tên | TC-05 dùng tên từ sidebar |
| A3 | "後で払う" có thêm form không? | TC-24 assume: không thêm form |
| A4 | "カートに追加" button enable/disable trong Phase 1? | TC-17 assume: hiển thị nhưng không navigate |
