# Analysis — Event Booking

**Feature:** event-booking · **Module:** event-booking (single module)
**Source:** `source/features/event-booking/SPEC.md`
**Design:** Figma `VKAAOyoSPvgoB3H2qdeeV3` (4 screens confirmed)
**Platform:** Web (Desktop 1440 primary, mobile responsive)
**Date:** 2026-07-09

---

## Summary

- **Feature:** end-user online reservation for VAS Japan seminars / workshops / study sessions.
- **Business goal:** replace phone/email intake with self-serve web flow (Phase 1 = frontend UI with mock data).
- **Primary actor:** End User (PC + smartphone).
- **Main flows:** browse → filter → view detail → select registration type → checkout → confirm → success.
- **Phase 1 scope:**
  - IN — 4 screens (List / Detail / Checkout / Success Popup) with mock data
  - OUT — Backend API integration, real payment, admin screens
- **Platform:** Web (`context.md` default). Testing dimensions: browser matrix, responsive breakpoints, keyboard nav, aria.

---

## Acceptance Criteria (from SPEC § 4)

| AC ID | User Story | Description | Status |
|---|---|---|---|
| AC-01 | US-01 | Event list page loads and renders card grid | Confirmed |
| AC-02 | US-01 | Each card shows thumbnail, category badge, title, date, star rating, price | Confirmed |
| AC-03 | US-01 | Card shows "グループ申し込み" badge when `isGroup=true` | Confirmed |
| AC-04 | US-01 | Card shows "オンライン" tag when `isOnline=true` | Confirmed |
| AC-05 | US-01 | "詳細を見る" button navigates to detail page | Confirmed |
| AC-06 | US-01 | Pagination shown at bottom of list | Confirmed |
| AC-07 | US-02 | Left sidebar shows 5 category checkboxes (投資 / マーケティング / リーダーシップ / アウトドア / 写真) | Confirmed |
| AC-08 | US-02 | Multiple categories can be selected simultaneously | Confirmed |
| AC-09 | US-02 | Tab navigation shows "すべてのイベント" default + category tabs | Confirmed |
| AC-10 | US-02 | Category selection filters displayed cards (mock behavior) | Assumed (AMB-01) |
| AC-11 | US-03 | Hero banner at page top with title, catchphrase, price, CTA button | Confirmed |
| AC-12 | US-03 | Hero background = purple-to-indigo gradient | Confirmed |
| AC-13 | US-03 | Hero CTA navigates to featured event detail | Confirmed |
| AC-14 | US-04 | Detail shows "有料" badge, title, description | Confirmed |
| AC-15 | US-04 | Meta row shows date, time (start-end + duration), venue, capacity | Confirmed |
| AC-16 | US-04 | Instructor section shows photo, name, title, bio | Confirmed |
| AC-17 | US-04 | Curriculum shows vertical timeline (13:00 / 14:30 / 15:30 / 16:30) | Confirmed |
| AC-18 | US-04 | 注意事項 accordion is collapsed by default | Confirmed |
| AC-19 | US-04 | Back link `＜ セミナー詳細に戻る` returns to list | Confirmed |
| AC-20 | US-04 | Cart icon shown top-right | Confirmed |
| AC-21 | US-05 | Sticky right sidebar shows tabs "個人申し込み / グループ申し込み" | Confirmed |
| AC-22 | US-05 | Switching tabs updates sidebar content | Confirmed |
| AC-23 | US-05 | Registration type dropdown defaults to "通常申し込み" | Confirmed |
| AC-24 | US-05 | Price displays as "¥80,000 / 1名" | Confirmed |
| AC-25 | US-05 | "カートに追加" button shown | Confirmed |
| AC-26 | US-05 | "今すぐ予約する" main CTA (purple) shown | Confirmed |
| AC-27 | US-05 | Security badge "✅ 安全なオンライン決済を保証しています" shown | Confirmed |
| AC-28 | US-05 | Sub-links "カートに直接 / セミナー一覧に戻る" shown | Confirmed |
| AC-29 | US-06 | "今すぐ予約する" click navigates to checkout | Confirmed |
| AC-30 | US-06 | Checkout header shows "CHECKOUT" centered | Confirmed |
| AC-31 | US-06 | Back button top-left, cart+user icons top-right | Confirmed |
| AC-32 | US-06 | Step indicator "① ログイン情報 → ② 決済区分 → ③ 座席選択" shown | Confirmed |
| AC-33 | US-07 | Right panel is sticky when scrolling | Confirmed |
| AC-34 | US-07 | Subtotal ¥440,000 · discount · total ¥440,000 (red) shown | Confirmed |
| AC-35 | US-07 | "注文を確定する" (purple) prominently shown | Confirmed |
| AC-36 | US-07 | Sub-link "カートに直接 / セミナー一覧に戻る" below button | Confirmed |
| AC-37 | US-07 | Cancellation policy warning ⚠ shown | Confirmed |
| AC-38 | US-08 | −/+ buttons change quantity | Confirmed |
| AC-39 | US-08 | Min 1, max 50 enforced (BR-01) | Confirmed |
| AC-40 | US-08 | "残り47名" info shown (BR-02, mock) | Confirmed |
| AC-41 | US-08 | Quantity change updates total (mock) | Confirmed |
| AC-42 | US-09 | Form per participant: name, email, phone, company, role | Confirmed |
| AC-43 | US-09 | "＋ 参加者を追加" adds a row | Confirmed |
| AC-44 | US-09 | Group info section is a collapsible accordion | Confirmed |
| AC-45 | US-10 | Radio "今すぐ払う / 後で払う" shown in ② section | Confirmed |
| AC-46 | US-10 | Default: "今すぐ払う" selected | Confirmed |
| AC-47 | US-11 | Discount code input shown under total | Confirmed |
| AC-48 | US-11 | No validation (Phase 1 mock) | Assumed (AMB-03) |
| AC-49 | US-12 | Seat picker shown with warning "全てのチケットに関係ある場合のみ" | Confirmed |
| AC-50 | US-12 | Sale type: 一般に販売 / 個別に申し込む / まとめて申し込む | Confirmed |
| AC-51 | US-12 | Hall map (main hall, gradient) shown | Confirmed |
| AC-52 | US-12 | Calendar-style seat picker with occupied/available distinction | Confirmed |
| AC-53 | US-13 | "注文を確定する" click opens success popup | Confirmed |
| AC-54 | US-13 | Popup shows "ご予約が完了しました！" message | Confirmed |
| AC-55 | US-13 | Confirmation email note shown | Confirmed |
| AC-56 | US-13 | "一覧に戻る" button returns to list | Confirmed |

---

## Q&A — Ambiguities

| ID | Reference | Screen | Question / Assumption | Impact | Severity | Status |
|---|---|---|---|---|---|---|
| AMB-01 | US-02 "モック動作" | List | Category filter — does it actually hide non-matching cards? **Assumption:** yes | Test combinations | Medium | Assumed |
| AMB-02 | BR-02 "残り47名" | Detail | Is "47" computed or hard-coded? **Assumption:** hard-coded per event (mock) | Boundary edge | Low | Assumed |
| AMB-03 | US-11 "バリデーション不要" | Checkout | Discount code accepts any input silently? **Assumption:** yes | Skip validation TCs | Low | Assumed |
| AMB-04 | US-13 close popup | Success | `resetBooking()` clears participants + quantity + selectedEvent? **Assumption:** yes | Non-regression | Medium | Assumed |
| AMB-05 | US-09 form | Checkout | Participant fields required or optional (Phase 1)? **Assumption:** optional | Skip required TCs | Medium | Assumed |
| AMB-06 | US-12 seat | Checkout | Confirm order without selecting seat? **Assumption:** seat is optional | Skip seat-required TCs | Low | Assumed |
| AMB-07 | Q1 SPEC | Checkout | Cancellation policy exact text — **TBD** in SPEC | Copy verification | Low | TBD |
| AMB-08 | Q6 SPEC | List | Card count per page — **TBD** (9 or 12)? **Assumption:** 9 (3×3) | Pagination boundary | Low | Assumed |

---

## Screen Inventory (Design cross-check)

| Screen | Route | Figma node | Status |
|---|---|---|---|
| Screen 1 — Event List | `/events` | `24012:87271` | ✅ confirmed |
| Screen 2 — Event Detail | `/events/:id` | `24012:88096` | ✅ confirmed |
| Screen 3 — Checkout | `/events/checkout` | `24012:88302` | ✅ confirmed |
| Screen 4 — Success Popup | overlay on Checkout / `/events/complete` | `24012:88829` | ✅ confirmed |

Design tokens (`.claude/rules/design_rule.md`):
- Primary: `#8770FF`
- CTA gradient: `linear-gradient(137.55deg, #8770FF 6.17%, #A770FF 48.25%, #FF7EDA 93.83%)`
- Font: Noto Sans JP · BIZ UDGothic

---

## History

| Date | Version | Change |
|---|---|---|
| 2026-07-09 | 1.0 | Initial analysis from SPEC v1.0 + Figma 4 screens |
