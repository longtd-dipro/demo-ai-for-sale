# Plan TCs — Event Booking

**Feature:** event-booking · **Module:** event-booking
**Input:** `analysis.md`
**Platform:** Web
**Est. TC count:** ~100 TC

---

## Screen 1 — Event List (`/events`)

**UI chung:** Navbar (dark) → Hero Banner (gradient) → Tab bar → 2-column body (left sidebar filter · right card grid) → Pagination.

| # | Component | Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|---|
| 1.1 | Hero Banner | Section A — Display | Medium | — | CTA nav depends on featured event `id` |
| 1.2 | Tab Navigation | Section B — Interaction | Low | State Transition | — |
| 1.3 | Category Filter (checkboxes) | Section B — Interaction | High | Decision Table (5 cats × on/off) | Drives card grid visibility |
| 1.4 | Event Card | Section A — Display | High | — | 3 conditional badges (group / online / featured) |
| 1.5 | Pagination | Section B — Interaction | Low | Boundary (page 1 / N / N+1) | — |

**Est.:** ~25 TC (1 UI overview + 5 components × ~5 TC each)

---

## Screen 2 — Event Detail (`/events/:id`)

**UI chung:** Top nav (back + cart) → 2-column body (left: header + instructor + curriculum + accordion · right: sticky sidebar).

| # | Component | Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|---|
| 2.1 | Top Nav (back link + cart icon) | Section A — Display | Low | — | — |
| 2.2 | Event Header (badge + title + meta row) | Section A — Display | Medium | — | — |
| 2.3 | Instructor Section | Section A — Display | Low | — | — |
| 2.4 | Curriculum Timeline | Section A — Display | Low | — | — |
| 2.5 | Notice Accordion | Section B — Interaction | Low | State Transition (collapsed / expanded) | — |
| 2.6 | Sidebar Tabs (individual / group) | Section B — Interaction | Medium | State Transition | Drives sidebar content |
| 2.7 | Registration Type Dropdown | Section C — Form Input | Low | — | — |
| 2.8 | Quantity Selector (− / +) | Section C — Form Input | High | Boundary Tier (0/1/2/49/50/51) | Drives price update |
| 2.9 | Primary CTA "今すぐ予約する" | Section B — Interaction | High | — | Nav to `/events/checkout` |
| 2.10 | Secondary CTA "カートに追加" | Section B — Interaction | Low | — | — |

**Est.:** ~30 TC (1 UI overview + 10 components × ~3 TC each)

---

## Screen 3 — Checkout (`/events/checkout`)

**UI chung:** Header (CHECKOUT + icons) → Step indicator → Left main (① login info + ② payment radio + participant form + ③ seat picker + discount code) → Right sticky (summary + confirm CTA).

| # | Component | Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|---|
| 3.1 | Header (CHECKOUT + back + icons) | Section A — Display | Low | — | — |
| 3.2 | Step Indicator | Section A — Display | Low | — | — |
| 3.3 | Login Info Card | Section A — Display | Low | — | — |
| 3.4 | Payment Timing Radio | Section C — Form Input | Medium | State Transition | Radio group (BR-05) |
| 3.5 | Participant — Name field | Section C — Form Input | Medium | Field-Level (Text) | Optional (AMB-05) |
| 3.6 | Participant — Email field | Section C — Form Input | Medium | Field-Level (Email) | Optional |
| 3.7 | Participant — Phone field | Section C — Form Input | Medium | Field-Level (Phone) | Optional |
| 3.8 | Participant — Company field | Section C — Form Input | Low | Field-Level (Text) | Optional |
| 3.9 | Participant — Role field | Section C — Form Input | Low | Field-Level (Text) | Optional |
| 3.10 | "+ 参加者を追加" Button | Section B — Interaction | Low | — | Appends form row (BR-10) |
| 3.11 | Discount Code Input | Section C — Form Input | Low | — | No validation (AMB-03) |
| 3.12 | Seat Picker | Section A — Display | Low | — | Optional (AMB-06) |
| 3.13 | Order Summary (sticky) | Section A — Display | High | — | Depends on quantity + discount |
| 3.14 | Confirm CTA "注文を確定する" | Section B — Interaction | High | — | Triggers success popup (BR-08) |

**Est.:** ~35 TC (1 UI overview + 5 form fields × ~5 TC + others × ~2 TC)

---

## Screen 4 — Success Popup (overlay / `/events/complete`)

**UI chung:** Modal 480×~400 white card with gradient top strip · check circle · title · subtitle · event tag box · gradient CTA button.

| # | Component | Type | Risk Level | Technique Flag | Ghi chú phụ thuộc |
|---|---|---|---|---|---|
| 4.1 | Modal Container | Section A — Display | Low | — | — |
| 4.2 | Check Circle Icon | Section A — Display | Low | — | — |
| 4.3 | Title & Subtitle | Section A — Display | Low | — | — |
| 4.4 | Event Tag Box | Section A — Display | Low | — | Depends on selectedEvent + quantity |
| 4.5 | "一覧に戻る" CTA | Section B — Interaction | High | — | Nav + resetBooking (AMB-04) |

**Est.:** ~10 TC (1 UI overview + 5 components × ~2 TC each)

---

## Test Data (concrete, from mock + Figma)

| Field | Value |
|---|---|
| Event ID (happy) | `event-001` (`上場者向け投資戦略セミナー`, ¥80,000) |
| Event ID (demo route) | `event-004` (`ハイブリッド不動産投資カンファレンス 2026`, ¥120,000) |
| Category (filter) | `投資` |
| Multi-category | `投資` + `マーケティング` |
| Quantity (BR-01) | min=1, max=50 |
| Quantity boundary set | 0 / 1 / 2 / 49 / 50 / 51 |
| Participant name | `山田 太郎` |
| Email valid | `yamada.taro@vas-japan.co.jp` |
| Email invalid | `no-at-sign` · `missing@` · `@nodomain` · `two@@ats` |
| Phone valid | `090-1234-5678` |
| Phone invalid | `abc-defg-hijk` · `123` (too short) · `090123456789012345` (too long) |
| Company | `VAS Japan株式会社` |
| Role | `事業開発部長` |
| Discount code | `SUMMER2026` |
| XSS payload | `<script>alert(1)</script>` |
| SQL injection payload | `' OR 1=1--` |

---

## Priority Distribution (rough)

| Priority | Count |
|---|---|
| P0 | ~20 (main happy path + boundary + gradient CTA) |
| P1 | ~55 (visual states, field validation, interaction) |
| P2 | ~25 (decorative, minor visual) |

---

## Next Step

→ `/test/gen-tcs source/features/event-booking/test-cases/plan-tcs.md`
