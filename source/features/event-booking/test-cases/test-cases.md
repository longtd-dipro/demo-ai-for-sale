# Test Cases — Event Booking Feature

**Feature:** event-booking
**QC:** AI QC Manual Tester
**Date:** 2026-07-08
**Total:** 38 TCs

---

## Module 1 — Event List Screen

### TC-01: Event list page loads with card grid

| Field | Value |
|---|---|
| **ID** | TC-01 |
| **Title** | Event list page loads and displays card grid |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-01 |

**Preconditions:** App running, navigate to `/events`

**Steps:**
1. Open browser → navigate to `/events`
2. Wait for page to load

**Expected Results:**
- Page loads without error
- 3-column grid of event cards visible
- Each card displays: thumbnail gradient, category badge, title, date, star rating (★★★★☆), price (¥XX,XXX)
- Background color `#EEEAF5` (light lavender)

---

### TC-02: Event card badges display correctly

| Field | Value |
|---|---|
| **ID** | TC-02 |
| **Title** | グループ申し込み and オンライン badges show on correct cards |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-01 |

**Preconditions:** `/events` loaded

**Steps:**
1. Scan event cards in the grid
2. Locate a card with group booking enabled
3. Locate a card with online format

**Expected Results:**
- Group-eligible cards show "グループ申し込み" badge (purple bg `rgba(109,40,217,0.88)`, white text)
- Online event cards show "オンライン" badge (green bg `rgba(5,150,105,0.88)`, white text)
- Both badges positioned top-left of thumbnail
- Cards without these attributes show no badge

---

### TC-03: "詳細を見る" button navigates to detail page

| Field | Value |
|---|---|
| **ID** | TC-03 |
| **Title** | Clicking 詳細を見る navigates to event detail |
| **Priority** | 🔴 P1 |
| **Type** | Functional — Navigation |
| **US** | US-01 |

**Preconditions:** `/events` loaded, at least one card visible

**Steps:**
1. On any event card, click "詳細を見る" button

**Expected Results:**
- Browser navigates to `/events/:id`
- Event Detail screen loads
- Button color: `#7C3AED` (purple), text white, centered

---

### TC-04: Category sidebar filter — single selection

| Field | Value |
|---|---|
| **ID** | TC-04 |
| **Title** | Selecting one category filters event cards |
| **Priority** | 🟡 P2 |
| **Type** | Functional |
| **US** | US-02 |

**Preconditions:** `/events` loaded

**Steps:**
1. In left sidebar, click "投資" checkbox
2. Observe card grid

**Expected Results:**
- Checkbox fills purple `#7C3AED` with ✓ white
- Event cards filtered to show 投資 category only (mock behavior)
- Category badge on cards shows "投資"

---

### TC-05: Category sidebar — multiple selection

| Field | Value |
|---|---|
| **ID** | TC-05 |
| **Title** | Multiple categories can be selected simultaneously |
| **Priority** | 🟡 P2 |
| **Type** | Functional |
| **US** | US-02 |

**Preconditions:** `/events` loaded

**Steps:**
1. Click "投資" checkbox
2. Click "マーケティング" checkbox

**Expected Results:**
- Both checkboxes filled purple
- Cards from both categories shown
- No error or single-select behavior

---

### TC-06: Hero banner CTA navigates to featured event detail

| Field | Value |
|---|---|
| **ID** | TC-06 |
| **Title** | Hero banner CTA button navigates to featured event |
| **Priority** | 🔴 P1 |
| **Type** | Functional — Navigation |
| **US** | US-03 |

**Preconditions:** `/events` loaded

**Steps:**
1. Observe hero banner at top of page
2. Verify title "上場者向け投資戦略" visible
3. Verify "今すぐ ¥5,000" label visible
4. Click "今すぐ申し込む →" CTA button

**Expected Results:**
- Hero background: gradient from `#1A0A3D` to `#050210`
- CTA button: `#7C3AED`, white text, navigates to detail page
- "おすすめイベント" pill badge visible (pink tint)

---

### TC-07: Pagination displays at bottom of list

| Field | Value |
|---|---|
| **ID** | TC-07 |
| **Title** | Pagination controls visible below event card grid |
| **Priority** | 🟢 P3 |
| **Type** | UI |
| **US** | US-01 |

**Steps:**
1. Scroll to bottom of event list

**Expected Results:**
- Pagination buttons visible (1, 2, 3, 4, 5)
- Active page button: bg `#7C3AED`, white number, centered
- Inactive page buttons: white bg, `#E5E7EB` border, gray number

---

## Module 2 — Event Detail Screen

### TC-08: Event detail page displays all basic information

| Field | Value |
|---|---|
| **ID** | TC-08 |
| **Title** | Event detail shows 有料 badge, title, description, meta row |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-04 |

**Preconditions:** Navigate to `/events/:id` (any event)

**Steps:**
1. Click "詳細を見る" from list
2. Observe event header card

**Expected Results:**
- "有料" badge: bg `#FFF3E0`, text `#D97706` (orange)
- Event title displayed (large, 24px Bold)
- Short description (1–2 lines, gray)
- Meta row: 📅 date · ⏰ time · 📍 venue · 👥 capacity

---

### TC-09: Curriculum timeline displays 4 time slots

| Field | Value |
|---|---|
| **ID** | TC-09 |
| **Title** | Curriculum section renders vertical timeline with 4 items |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-04 |

**Steps:**
1. On detail page, scroll to "カリキュラム／アジェンダ" section

**Expected Results:**
- 4 timeline items visible: 13:00〜 / 14:30〜 / 15:30〜 / 16:30〜
- Each item: purple dot (`#7C3AED`) + connector line (`#DDD6FE`) + time label + title + description
- No connector line after last item (16:30)

---

### TC-10: Notes accordion is collapsed by default

| Field | Value |
|---|---|
| **ID** | TC-10 |
| **Title** | 注意事項 accordion shows collapsed with ∨ arrow |
| **Priority** | 🟡 P2 |
| **Type** | Functional + UI |
| **US** | US-04 |

**Steps:**
1. Scroll to notes section on detail page

**Expected Results:**
- Section shows "⚠  受講に関する注意事項" label
- "∨" arrow visible at right
- Body content hidden (collapsed)
- Height approximately 56px

---

### TC-11: Back navigation from detail to list

| Field | Value |
|---|---|
| **ID** | TC-11 |
| **Title** | Back link returns user to event list |
| **Priority** | 🔴 P1 |
| **Type** | Functional — Navigation |
| **US** | US-04 |

**Steps:**
1. From detail page, click "＜  セミナー詳細に戻る" link (top-left)

**Expected Results:**
- User navigates back to `/events`
- Event list loads correctly
- Link color: `#7C3AED`

---

### TC-12: Booking sidebar shows individual/group tabs

| Field | Value |
|---|---|
| **ID** | TC-12 |
| **Title** | Booking sidebar tabs switch between 個人 and グループ |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-05 |

**Steps:**
1. On detail page, observe right sidebar
2. Click "グループ申し込み" tab
3. Click "個人申し込み" tab

**Expected Results:**
- "個人申し込み" tab active by default: bg `#7C3AED`, white text
- Tab switching changes active state
- Sidebar content updates per tab
- Quantity selector visible (− 1 ＋)
- Price "¥80,000 / 1名" displayed

---

### TC-13: "今すぐ予約する" button navigates to checkout

| Field | Value |
|---|---|
| **ID** | TC-13 |
| **Title** | Book Now button navigates to checkout |
| **Priority** | 🔴 P1 |
| **Type** | Functional — Navigation |
| **US** | US-06 |

**Steps:**
1. On detail page right sidebar, click "今すぐ予約する" button

**Expected Results:**
- Browser navigates to `/checkout`
- Checkout page loads
- Button: `#7C3AED` bg, white text 15px Bold, text centered

---

## Module 3 — Checkout Screen

### TC-14: Checkout page header and step indicator

| Field | Value |
|---|---|
| **ID** | TC-14 |
| **Title** | Checkout shows CHECKOUT header and ①②③ step indicator |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-06 |

**Preconditions:** On `/checkout`

**Steps:**
1. Observe page header
2. Observe step indicator row

**Expected Results:**
- Header: "CHECKOUT" centered, white bg, border-bottom
- Back button "＜ 戻る" top-left, color `#7C3AED`
- Step ①: circle bg `#7C3AED`, text "ログイン情報" active
- Steps ②③: circle bg `#E5E7EB`, text gray
- Connector lines between steps: `#E5E7EB`

---

### TC-15: Login info section shows verified user

| Field | Value |
|---|---|
| **ID** | TC-15 |
| **Title** | ① ログイン情報 shows user name with 確認済み badge |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-06 |

**Steps:**
1. Observe ① ログイン情報 section

**Expected Results:**
- Numbered badge ① purple circle (24×24)
- User row bg `#F7F5FF`
- "山田 太郎" displayed
- "✓ 確認済み" badge: bg `#D1FAE5`, text `#059669` green
- "変更する" link at right, color `#7C3AED`

---

### TC-16: Payment timing radio buttons

| Field | Value |
|---|---|
| **ID** | TC-16 |
| **Title** | ② 決済区分 shows radio buttons, 今すぐ払う selected by default |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-10 |

**Steps:**
1. Observe ② 決済区分 section
2. Click "後で払う"
3. Click "今すぐ払う"

**Expected Results:**
- Default: "今すぐ払う" radio filled `#7C3AED`
- "後で払う" radio empty with border
- Clicking switches selection
- No additional form appears on "後で払う" (Phase 1)

---

### TC-17: Quantity selector — normal operation

| Field | Value |
|---|---|
| **ID** | TC-17 |
| **Title** | Quantity − / ＋ buttons update count correctly |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-08 |

**Steps:**
1. Observe 購入数 section (default: 5)
2. Click "＋" button 3 times
3. Click "−" button 5 times

**Expected Results:**
- Count increases: 5 → 6 → 7 → 8
- Count decreases: 8 → 7 → 6 → 5 → 4 → 3
- "−" button: bg `#EDE9FF`, text `#7C3AED`
- "＋" button: bg `#7C3AED`, text white
- Guidance text: "最小1名 / 最大50名 / 残り47名"

---

### TC-18: Quantity boundary — minimum 1

| Field | Value |
|---|---|
| **ID** | TC-18 |
| **Title** | Quantity cannot go below 1 |
| **Priority** | 🔴 P1 |
| **Type** | Boundary Value |
| **US** | US-08, BR-01 |

**Steps:**
1. Set quantity to 1
2. Click "−" button

**Expected Results:**
- Count stays at 1 (does not go to 0)
- "−" button disabled or shows error feedback
- No negative quantity displayed

---

### TC-19: Quantity boundary — maximum 50

| Field | Value |
|---|---|
| **ID** | TC-19 |
| **Title** | Quantity cannot exceed 50 |
| **Priority** | 🔴 P1 |
| **Type** | Boundary Value |
| **US** | US-08, BR-01 |

**Steps:**
1. Set quantity to 50
2. Click "＋" button

**Expected Results:**
- Count stays at 50 (does not go to 51)
- "＋" button disabled or shows feedback
- Guidance "最大50名" visible

---

### TC-20: Participant form renders per quantity

| Field | Value |
|---|---|
| **ID** | TC-20 |
| **Title** | Participant form shows rows matching quantity |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-09 |

**Steps:**
1. Set quantity to 3
2. Observe 参加者情報 form

**Expected Results:**
- 3 participant rows visible
- Each row: 氏名 / メール / 電話番号 / 会社名 / 役職 fields
- Input bg `#F9FAFB`, border `#E5E7EB`
- Placeholder text visible in empty fields

---

### TC-21: Add participant button works

| Field | Value |
|---|---|
| **ID** | TC-21 |
| **Title** | "＋ 参加者を追加" adds a new participant row |
| **Priority** | 🟡 P2 |
| **Type** | Functional |
| **US** | US-09 |

**Steps:**
1. Click "＋ 参加者を追加" link

**Expected Results:**
- New empty row appended below existing rows
- Same 5-column structure
- Link color `#7C3AED`

---

### TC-22: Seat section warning and hall map display

| Field | Value |
|---|---|
| **ID** | TC-22 |
| **Title** | ③ 座席選択 shows warning, type buttons, hall map, calendar |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-12 |

**Steps:**
1. Scroll to ③ 座席区分・座席選択 section

**Expected Results:**
- ⚠ Warning: bg `#FFFBEB`, text `#D97706`
- 3 type buttons: "一般に販売" active (purple border), others gray
- Hall map: gradient `#7C3AED → #4C1D95`, "メインホール" centered in white
- Calendar grid: available seats bg `#7C3AED` white text, reserved seats bg `#EDE9FF` gray text "予約済"

---

### TC-23: Credit card payment method tab

| Field | Value |
|---|---|
| **ID** | TC-23 |
| **Title** | クレジットカード tab active shows card form fields |
| **Priority** | 🟡 P2 |
| **Type** | Functional + UI |
| **US** | US-12 |

**Steps:**
1. Observe 支払い方法 section
2. Verify クレジットカード is active tab

**Expected Results:**
- CC tab: bg `#F5F3FF`, underline `#7C3AED`, text `#7C3AED`
- Card form visible: カード番号 / 有効期限 / CVV / カード名義
- Placeholder: "0000 0000 0000 0000" / "MM / YY" / "CVV" / "TARO YAMADA"
- 銀行振込 tab: white bg, gray text

---

### TC-24: Order summary panel is sticky

| Field | Value |
|---|---|
| **ID** | TC-24 |
| **Title** | Right order summary panel stays visible while scrolling |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-07 |

**Steps:**
1. Scroll down the checkout page
2. Observe right panel

**Expected Results:**
- Panel stays fixed at top while scrolling
- Shows: 小計 ¥400,000 / 割引 −¥0 / 合計 ¥440,000 (red)
- "注文を確定する" button always visible
- ⚠ Policy warning visible below button

---

### TC-25: Total price displays in red

| Field | Value |
|---|---|
| **ID** | TC-25 |
| **Title** | 合計金額 ¥440,000 displays in red in summary panel |
| **Priority** | 🟡 P2 |
| **Type** | UI Verification |
| **US** | US-07, BR-03 |

**Steps:**
1. Observe right summary panel

**Expected Results:**
- "合計金額" label: `#6B7280` (gray)
- "¥440,000" value: `#DC2626` (red), 24px Bold
- Visually prominent vs subtotal rows

---

### TC-26: Discount code field displays

| Field | Value |
|---|---|
| **ID** | TC-26 |
| **Title** | Discount code input field visible with placeholder |
| **Priority** | 🟢 P3 |
| **Type** | UI |
| **US** | US-11 |

**Steps:**
1. Observe right summary panel

**Expected Results:**
- Input field: bg `#F7F5FF`, border `#DDD6FE`
- Placeholder: "コードを入力"
- Phase 1: no validation on input

---

## Module 4 — Success Popup

### TC-27: Confirm order shows success popup

| Field | Value |
|---|---|
| **ID** | TC-27 |
| **Title** | Clicking 注文を確定する shows success popup overlay |
| **Priority** | 🔴 P1 |
| **Type** | Functional |
| **US** | US-13, BR-08 |

**Preconditions:** On checkout page, all fields visible

**Steps:**
1. Click "注文を確定する" button in right panel

**Expected Results:**
- Dark overlay appears: `rgba(30,27,75,0.55)`
- White modal appears centered (480×388px)
- Top gradient strip: pink → purple
- Check circle: gradient centered, ✓ white centered inside
- Phase 1: always shows (no error handling)

---

### TC-28: Success popup content is correct

| Field | Value |
|---|---|
| **ID** | TC-28 |
| **Title** | Success popup shows correct message and event info |
| **Priority** | 🔴 P1 |
| **Type** | Functional + UI |
| **US** | US-13 |

**Steps:**
1. Success popup visible (after TC-27)
2. Verify all content

**Expected Results:**
- "ご予約が完了しました！" — 22px Bold, `#1E1B4B`, centered
- Confirmation email notice text — gray, centered
- Event tag: bg `#F5F3FF`, "📅 キャッシュフロー最適化ワークショップ ・ 5名"
- "一覧に戻る" button: gradient `#7C3AED → #4C1D95`, white 16px Bold, centered
- Close × button top-right: `#F3F4F6` bg

---

### TC-29: Success popup "一覧に戻る" navigates to list

| Field | Value |
|---|---|
| **ID** | TC-29 |
| **Title** | "一覧に戻る" in popup returns to event list |
| **Priority** | 🔴 P1 |
| **Type** | Functional — Navigation |
| **US** | US-13 |

**Steps:**
1. With success popup open, click "一覧に戻る"

**Expected Results:**
- Popup closes
- User navigates to `/events`
- Event list loads correctly

---

## Module 5 — End-to-End Flows

### TC-30: Happy path — individual booking E2E

| Field | Value |
|---|---|
| **ID** | TC-30 |
| **Title** | Complete individual booking from list to success popup |
| **Priority** | 🔴 P1 |
| **Type** | End-to-End |
| **US** | US-01〜US-13 |

**Steps:**
1. Navigate to `/events`
2. Click "詳細を見る" on any card
3. Verify detail page loaded
4. Sidebar: "個人申し込み" selected, quantity = 1
5. Click "今すぐ予約する"
6. Verify checkout page: CHECKOUT header, step ① active
7. Scroll through form sections
8. Click "注文を確定する"
9. Verify success popup

**Expected Results:**
- All 4 screens navigate correctly
- Success popup shows "ご予約が完了しました！"
- Click "一覧に戻る" → returns to list

---

### TC-31: Group booking sub-flow

| Field | Value |
|---|---|
| **ID** | TC-31 |
| **Title** | Group booking: switch to グループ tab, set quantity 5 |
| **Priority** | 🟡 P2 |
| **Type** | Functional |
| **US** | US-05, US-08 |

**Steps:**
1. On detail page, click "グループ申し込み" tab
2. Set quantity to 5
3. Click "今すぐ予約する"
4. Verify checkout shows グループ情報 section

**Expected Results:**
- グループ申し込み tab active (purple)
- Quantity 5 reflected in checkout
- グループ情報 accordion visible (green bg `#F0FDF4`)
- Participant form shows 5 rows (or matches quantity)

---

### TC-32: Hero banner CTA E2E sub-flow

| Field | Value |
|---|---|
| **ID** | TC-32 |
| **Title** | Hero CTA → detail → checkout → popup complete flow |
| **Priority** | 🟡 P2 |
| **Type** | End-to-End |
| **US** | US-03 |

**Steps:**
1. From `/events`, click "今すぐ申し込む →" in hero banner
2. Verify navigates to featured event detail
3. Click "今すぐ予約する"
4. Click "注文を確定する"

**Expected Results:**
- Hero CTA navigates to correct event detail
- Full flow completes to success popup

---

## Module 6 — UI Verification (Figma)

### TC-33: Purple theme consistency across all screens

| Field | Value |
|---|---|
| **ID** | TC-33 |
| **Title** | Primary color #7C3AED applied consistently |
| **Priority** | 🟡 P2 |
| **Type** | UI Verification |

**Steps:**
1. Check all interactive elements across 4 screens

**Expected Results:**
- All primary CTA buttons: `#7C3AED`
- Active tab underlines: `#7C3AED`
- Price text on cards: `#7C3AED`
- Checkbox active: `#7C3AED`
- Cursor: pointer on all clickable elements

---

### TC-34: Navbar and hero banner UI match Figma

| Field | Value |
|---|---|
| **ID** | TC-34 |
| **Title** | Navbar dark bg and hero gradient match design spec |
| **Priority** | 🟢 P3 |
| **Type** | UI Verification |

**Expected Results:**
- Navbar bg: `#0B0118` (very dark purple)
- Hero gradient left→right: `#1A0A3D → #050210`
- Logo mark: pink-to-purple gradient circle
- "おすすめイベント" badge: pink tint pill

---

### TC-35: Event card thumbnail gradients by category

| Field | Value |
|---|---|
| **ID** | TC-35 |
| **Title** | Card thumbnails use correct gradient per category |
| **Priority** | 🟢 P3 |
| **Type** | UI Verification |

**Expected Results:**
- 投資 cards: `#1E1B4B → #312E81` (dark indigo)
- マーケティング: `#0C4A6E → #0E7490` (teal)
- アウトドア: `#14532D → #166534` (green)
- テクノロジー: `#0F172A → #1E3A5F` (dark navy)
- ビジネス: `#18181B → #3F3F46` (dark gray)

---

## Summary Table

| TC | Title | Priority | Module |
|---|---|---|---|
| TC-01 | Event list loads with card grid | 🔴 P1 | List |
| TC-02 | Card badges display correctly | 🔴 P1 | List |
| TC-03 | 詳細を見る navigates to detail | 🔴 P1 | List |
| TC-04 | Category filter single select | 🟡 P2 | List |
| TC-05 | Category filter multi select | 🟡 P2 | List |
| TC-06 | Hero CTA navigates to event | 🔴 P1 | List |
| TC-07 | Pagination displays | 🟢 P3 | List |
| TC-08 | Detail shows all basic info | 🔴 P1 | Detail |
| TC-09 | Curriculum timeline 4 items | 🔴 P1 | Detail |
| TC-10 | Notes accordion collapsed | 🟡 P2 | Detail |
| TC-11 | Back link returns to list | 🔴 P1 | Detail |
| TC-12 | Sidebar tabs switch | 🔴 P1 | Detail |
| TC-13 | 今すぐ予約する → checkout | 🔴 P1 | Detail |
| TC-14 | Checkout header & steps | 🔴 P1 | Checkout |
| TC-15 | Login info 確認済み badge | 🔴 P1 | Checkout |
| TC-16 | Payment timing radio default | 🔴 P1 | Checkout |
| TC-17 | Quantity ± normal operation | 🔴 P1 | Checkout |
| TC-18 | Quantity min boundary = 1 | 🔴 P1 | Checkout |
| TC-19 | Quantity max boundary = 50 | 🔴 P1 | Checkout |
| TC-20 | Participant form per quantity | 🔴 P1 | Checkout |
| TC-21 | Add participant button | 🟡 P2 | Checkout |
| TC-22 | Seat section hall map | 🔴 P1 | Checkout |
| TC-23 | Credit card form fields | 🟡 P2 | Checkout |
| TC-24 | Summary panel sticky | 🔴 P1 | Checkout |
| TC-25 | Total price red color | 🟡 P2 | Checkout |
| TC-26 | Discount code field | 🟢 P3 | Checkout |
| TC-27 | Confirm → success popup | 🔴 P1 | Popup |
| TC-28 | Popup content correct | 🔴 P1 | Popup |
| TC-29 | 一覧に戻る → list | 🔴 P1 | Popup |
| TC-30 | Happy path E2E individual | 🔴 P1 | E2E |
| TC-31 | Group booking sub-flow | 🟡 P2 | E2E |
| TC-32 | Hero CTA E2E sub-flow | 🟡 P2 | E2E |
| TC-33 | Purple theme consistency | 🟡 P2 | UI |
| TC-34 | Navbar/hero UI match Figma | 🟢 P3 | UI |
| TC-35 | Card thumbnails by category | 🟢 P3 | UI |

**P1 (Must Test):** 20 TCs | **P2 (Should Test):** 10 TCs | **P3 (Nice to Test):** 5 TCs
