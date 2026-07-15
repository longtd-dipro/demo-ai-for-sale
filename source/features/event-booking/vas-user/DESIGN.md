# DESIGN: イベント予約 — vas-user

> **対象リポジトリ:** `repositories/vas-user` (Next.js 16 / React 19 / TypeScript)
> **スコープ:** シングルアクター・フロントエンドのみ。Contract Lock 不要（バックエンドなし）。
> **参照:** `source/features/event-booking/SPEC.md` / `source/features/event-booking/design_spec.md`

---

## 1. 概要

イベント予約機能を vas-user フロントエンドに新規実装する。4つの画面（一覧・詳細・チェックアウト・完了ポップアップ）とそれに対応する API サービス・カスタムフック・UIコンポーネントを追加する。

| 変更種別 | 対象 |
|---|---|
| 追加 | `src/pages/EventListPage.tsx` |
| 追加 | `src/pages/EventDetailPage.tsx` |
| 追加 | `src/pages/CheckoutPage.tsx` |
| 追加 | `src/components/events/` (EventCard, EventHero, CategorySidebar, ...) |
| 追加 | `src/components/checkout/` (StepIndicator, ParticipantForm, SeatPicker, OrderSummary, ...) |
| 追加 | `src/components/common/SuccessModal.tsx` |
| 追加 | `src/services/eventApi.ts` |
| 追加 | `src/services/bookingApi.ts` |
| 追加 | `src/hooks/useEvents.ts` |
| 追加 | `src/hooks/useEventDetail.ts` |
| 追加 | `src/hooks/useBooking.ts` |
| 追加 | `src/store/bookingSlice.ts` (チェックアウト用クライアント状態) |
| 追加 | `src/types/event.ts` |
| 追加 | `src/types/booking.ts` |

---

## 2. ユーザーフロー

<div style="display:flex;align-items:center;gap:16px;padding:24px;background:#f9f7ff;border-radius:12px;font-family:'Noto Sans JP',sans-serif;overflow-x:auto;">
  <div style="display:flex;flex-direction:column;align-items:center;gap:8px;min-width:160px;">
    <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:8px;padding:12px 16px;text-align:center;">
      <div style="font-size:11px;color:#7c3aed;font-weight:600;">VU_EVNT_001</div>
      <div style="font-size:13px;font-weight:700;color:#1e1b4b;margin-top:4px;">イベント一覧</div>
      <div style="font-size:11px;color:#6b7280;margin-top:4px;">/events</div>
    </div>
  </div>
  <div style="font-size:20px;color:#7c3aed;">→</div>
  <div style="display:flex;flex-direction:column;align-items:center;gap:8px;min-width:160px;">
    <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:8px;padding:12px 16px;text-align:center;">
      <div style="font-size:11px;color:#7c3aed;font-weight:600;">VU_EVNT_002</div>
      <div style="font-size:13px;font-weight:700;color:#1e1b4b;margin-top:4px;">イベント詳細</div>
      <div style="font-size:11px;color:#6b7280;margin-top:4px;">/events/:id</div>
    </div>
  </div>
  <div style="font-size:20px;color:#7c3aed;">→</div>
  <div style="display:flex;flex-direction:column;align-items:center;gap:8px;min-width:160px;">
    <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:8px;padding:12px 16px;text-align:center;">
      <div style="font-size:11px;color:#7c3aed;font-weight:600;">VU_EVNT_003</div>
      <div style="font-size:13px;font-weight:700;color:#1e1b4b;margin-top:4px;">チェックアウト</div>
      <div style="font-size:11px;color:#6b7280;margin-top:4px;">/checkout</div>
    </div>
  </div>
  <div style="font-size:20px;color:#7c3aed;">→</div>
  <div style="display:flex;flex-direction:column;align-items:center;gap:8px;min-width:160px;">
    <div style="border:2px solid #2da44e;background:#edfdf0;border-radius:8px;padding:12px 16px;text-align:center;">
      <div style="font-size:11px;color:#2da44e;font-weight:600;">VU_EVNT_004</div>
      <div style="font-size:13px;font-weight:700;color:#1e1b4b;margin-top:4px;">予約完了</div>
      <div style="font-size:11px;color:#6b7280;margin-top:4px;">Modal Popup</div>
    </div>
  </div>
</div>

---

## 3. データモデル

### 3.1 ERダイアグラム（フロントエンド視点）

```mermaid
erDiagram
  EVENT {
    string id PK
    string title
    string category
    string description
    string event_date
    string start_time
    string end_time
    string venue
    int capacity
    int price
    string instructor_name
    string instructor_title
    string instructor_bio
    string instructor_avatar_url
    boolean is_online
    boolean is_group_available
    string thumbnail_url
    float rating
    int rating_count
    int available_seats
    string status
    string[] curriculum
  }
  BOOKING {
    string id PK
    string event_id FK
    string user_id FK
    int quantity
    int total_amount
    int discount_amount
    string payment_method
    string payment_timing
    string seat_section
    string[] seat_codes
    string discount_code
    string status
    string created_at
  }
  PARTICIPANT {
    string id PK
    string booking_id FK
    string name
    string email
    string phone
    string company
    string title
  }
  EVENT ||--o{ BOOKING : "has"
  BOOKING ||--|{ PARTICIPANT : "includes"
```

### 3.2 TypeScript インターフェース

```typescript
// src/types/event.ts

export interface CurriculumItem {
  time: string;       // "13:00"
  title: string;
  description: string;
}

export interface EventDto {
  id: string;
  title: string;
  category: string;
  eventDate: string;          // "2024-03-15"
  startTime: string;          // "13:00"
  endTime: string;            // "17:00"
  venue: string;
  capacity: int;
  price: int;                 // 円（税込）
  thumbnailUrl: string | null;
  isOnline: boolean;
  isGroupAvailable: boolean;
  rating: number;             // 0.0 〜 5.0
  ratingCount: number;
  availableSeats: number;
  status: 'active' | 'sold_out' | 'cancelled';
}

export interface EventDetailDto extends EventDto {
  description: string;
  instructorName: string;
  instructorTitle: string;
  instructorBio: string;
  instructorAvatarUrl: string | null;
  curriculum: CurriculumItem[];
  notes: string;              // 受講に関する注意事項
}

// src/types/booking.ts

export interface ParticipantInput {
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
}

export interface CreateBookingDto {
  eventId: string;
  quantity: number;
  participants: ParticipantInput[];
  paymentMethod: 'credit_card' | 'bank_transfer';
  paymentTiming: 'now' | 'later';
  seatSection: 'general' | 'individual' | 'group';
  seatCodes: string[];
  discountCode?: string;
  purchaseType?: 'standard' | 'gift' | 'bundle';
  // クレジットカード情報（paymentMethod === 'credit_card' 時のみ）
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  cardHolderName?: string;
}

export interface BookingResultDto {
  bookingId: string;
  status: 'confirmed' | 'pending';
  totalAmount: number;
  discountAmount: number;
  eventTitle: string;
  eventDate: string;
  quantity: number;
}

export interface ValidateCouponDto {
  code: string;
  eventId: string;
  quantity: number;
}

export interface CouponResultDto {
  discountAmount: number;
  finalAmount: number;
  discountRate?: number;
}

// Redux Store (チェックアウト用クライアント状態)
export interface BookingState {
  selectedEventId: string | null;
  quantity: number;
  paymentTiming: 'now' | 'later';
  seatSection: 'general' | 'individual' | 'group';
  selectedSeats: string[];
  discountCode: string;
  discountAmount: number;
  purchaseType: 'standard' | 'gift' | 'bundle';
}
```

---

## 4. APIカタログ

### 4.1 シーケンスダイアグラム

```mermaid
sequenceDiagram
  participant FE as Frontend (vas-user)
  participant API as Backend API
  participant DB as PostgreSQL

  Note over FE,DB: 画面1 — イベント一覧
  FE->>API: GET /api/events?category=&page=1&limit=9
  API->>DB: SELECT events WHERE status=active ORDER BY created_at DESC
  DB-->>API: Event[]
  API-->>FE: { items: EventDto[], total, page, limit }

  Note over FE,DB: 画面2 — イベント詳細
  FE->>API: GET /api/events/:id
  API->>DB: SELECT event + curriculum + instructor
  DB-->>API: EventDetail
  API-->>FE: EventDetailDto

  Note over FE,DB: 画面3 — クーポン検証（任意）
  FE->>API: POST /api/bookings/validate-coupon
  API->>DB: SELECT coupon WHERE code=X AND valid=true
  DB-->>API: Coupon
  API-->>FE: { discountAmount, finalAmount }

  Note over FE,DB: 画面3 — 予約確定
  FE->>API: POST /api/bookings
  API->>DB: INSERT booking + participants
  DB-->>API: Booking
  API-->>FE: { bookingId, status, totalAmount, ... }
```

### 4.2 エンドポイント詳細

| Method | Endpoint | Auth | Request | Response 200 | Error |
|---|---|---|---|---|---|
| GET | `/api/events` | JWT | `?category&page=1&limit=9&is_online&is_group` | `{ items: EventDto[], total: number, page: number, limit: number }` | 401 |
| GET | `/api/events/:id` | JWT | — | `EventDetailDto` | 401, 404 |
| POST | `/api/bookings` | JWT | `CreateBookingDto` | `BookingResultDto` | 400, 401, 409 |
| POST | `/api/bookings/validate-coupon` | JWT | `{ code, eventId, quantity }` | `CouponResultDto` | 400, 404 |

**Base URL:** `VITE_API_URL` 環境変数 — ソースコードにハードコードしないこと

**Request DTO 詳細 — GET /api/events クエリパラメータ:**

```
category:    string   — optional, カテゴリ名でフィルタ（複数可: category=投資&category=テクノロジー）
page:        number   — optional, default=1
limit:       number   — optional, default=9
is_online:   boolean  — optional, trueのみオンライン絞り込み
is_group:    boolean  — optional, グループ対応イベントのみ
```

**Request DTO 詳細 — POST /api/bookings:**

```
eventId:         string   — required
quantity:        number   — required, min=1, max=50
participants:    array    — required, length == quantity
  - name:        string   — required
  - email:       string   — required, email形式
  - phone:       string   — required
  - company:     string   — optional
  - title:       string   — optional
paymentMethod:   string   — required, 'credit_card' | 'bank_transfer'
paymentTiming:   string   — required, 'now' | 'later'
seatSection:     string   — required, 'general' | 'individual' | 'group'
seatCodes:       string[] — required, 選択座席コードリスト (例: ["A-11","A-12"])
discountCode:    string   — optional
purchaseType:    string   — optional, default='standard'
cardNumber:      string   — optional (paymentMethod='credit_card' かつ paymentTiming='now' 時)
cardExpiry:      string   — optional
cardCvv:         string   — optional
cardHolderName:  string   — optional
```

**Response DTO 詳細 — BookingResultDto:**

```
bookingId:      string  — 予約ID（確認メール・完了モーダルに表示）
status:         string  — 'confirmed' | 'pending'
totalAmount:    number  — 合計金額（円）
discountAmount: number  — 割引額（円、0の場合あり）
eventTitle:     string  — 完了モーダルに表示するイベント名
eventDate:      string  — 完了モーダルに表示する日付
quantity:       number  — 申し込み人数（完了モーダルに表示）
```

---

## 5. コンポーネントツリー

### VU_EVNT_001 — イベント一覧 (`/events`)

```
EventListPage
├── Navbar                          src/components/common/Navbar.tsx
├── HeroBanner                      src/components/events/HeroBanner.tsx
├── CategoryTabNav                  src/components/events/CategoryTabNav.tsx
└── [grid: 220px + 1fr]
    ├── CategorySidebar             src/components/events/CategorySidebar.tsx
    │   └── CategoryCheckbox (×7)
    └── EventGrid                   src/components/events/EventGrid.tsx
        ├── EventCard (×N)          src/components/events/EventCard.tsx
        └── Pagination              src/components/common/Pagination.tsx
```

### VU_EVNT_002 — イベント詳細 (`/events/:id`)

```
EventDetailPage
├── DetailNavbar                    src/components/events/DetailNavbar.tsx
└── [grid: 1fr + 340px]
    ├── [左カラム]
    │   ├── EventHeaderCard         src/components/events/EventHeaderCard.tsx
    │   ├── InstructorCard          src/components/events/InstructorCard.tsx
    │   ├── CurriculumSection       src/components/events/CurriculumSection.tsx
    │   │   └── CurriculumItem (×4)
    │   └── NotesAccordion          src/components/events/NotesAccordion.tsx
    └── BookingSidebar (sticky)     src/components/events/BookingSidebar.tsx
        ├── BookingTabRow
        ├── QuantitySelector
        └── BookingActions
```

### VU_EVNT_003 — チェックアウト (`/checkout`)

```
CheckoutPage
├── CheckoutHeader                  src/components/checkout/CheckoutHeader.tsx
├── StepIndicator                   src/components/checkout/StepIndicator.tsx
└── [grid: 1fr + 340px]
    ├── [左フォームカラム]
    │   ├── LoginInfoSection        src/components/checkout/LoginInfoSection.tsx
    │   ├── PaymentTimingSection    src/components/checkout/PaymentTimingSection.tsx
    │   ├── BookingSummaryCard      src/components/checkout/BookingSummaryCard.tsx
    │   ├── GroupInfoAccordion      src/components/checkout/GroupInfoAccordion.tsx
    │   ├── PurchaseTypeSection     src/components/checkout/PurchaseTypeSection.tsx
    │   ├── QuantitySection         src/components/checkout/QuantitySection.tsx
    │   ├── ParticipantTable        src/components/checkout/ParticipantTable.tsx
    │   │   └── ParticipantRow (×N)
    │   ├── SeatSection             src/components/checkout/SeatSection.tsx
    │   │   ├── HallMap
    │   │   └── SeatGrid
    │   └── PaymentMethodSection    src/components/checkout/PaymentMethodSection.tsx
    │       └── CreditCardForm
    └── OrderSummaryPanel (sticky)  src/components/checkout/OrderSummaryPanel.tsx
        ├── DiscountCodeInput
        └── ConfirmButton
```

### VU_EVNT_004 — 予約完了ポップアップ

```
SuccessModal                        src/components/common/SuccessModal.tsx
├── GradientStrip
├── CheckCircle
├── SuccessMessage
├── EventInfoTag
└── BackToListButton
```

---

## 6. 画面仕様（Figmaより）

### VU_EVNT_001 — イベント一覧

**Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-39863

**レイアウト概要:**
- キャンバス幅: 1440px、コンテンツ最大幅: 1360px（左右各 40px パディング）
- ナビゲーションバー（高さ 64px） → ヒーローバナー（高さ 288px） → タブナビ（高さ 52px） → コンテンツ（サイドバー 220px + グリッド）

**ナビゲーションバー:**

| 要素 | 仕様 |
|---|---|
| 背景 | `#0B0118` |
| ロゴ | 円 28×28 グラデーション `#EC4899 → #7C3AED`、テキスト "Hapaniss" 18px Bold 白 |
| ナビリンク | 14px Regular、`#C4B5E6`、gap 32px（セミナー・ワークショップ・勉強会・オンライン） |
| ユーザーアバター | 円 36×36、背景 `#7C3AED`、白イニシャル "U" |

**ヒーローバナー:**

| 要素 | 仕様 |
|---|---|
| 背景 | `linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)` |
| バッジ | ピル、背景 `rgba(236,72,153,0.25)`、テキスト `#F9A8D4`、11px Medium |
| タイトル | "上場者向け投資戦略" 36px Black 白 |
| サブタイトル | 15px Regular、`#C4B5E6` |
| CTAボタン | 背景 `#7C3AED`、白 14px Bold、h=44、radius=8、px=28 |

**カテゴリサイドバー（幅 220px）:**
- カテゴリ一覧: 投資 / マーケティング / リーダーシップ / アウトドア / 写真 / テクノロジー / ビジネス
- チェックボックス ON: 背景 `#7C3AED` 塗りつぶし + ✓ 白
- チェックボックス OFF: ボーダー 1.5px `#D1D5DB`
- カテゴリ件数: 12px Regular `#9CA3AF` 右揃え

**イベントカード（3カラム、gap 20px）:**

| 要素 | 仕様 |
|---|---|
| カードサイズ | 幅 ≈356px、高さ自動（約 300px） |
| 背景・角丸 | `#FFFFFF`、radius 12px |
| シャドウ | `0px 4px 16px rgba(0,0,0,0.08)` |
| サムネイル | h=180px、カテゴリ別グラデーション（Section 7 参照） |
| バッジ（サムネイル上） | グループ申し込み: `rgba(109,40,217,0.85)` 白テキスト / オンライン: `rgba(5,150,105,0.85)` 白テキスト |
| カテゴリバッジ | ピル `#EDE9FF`、テキスト `#7C3AED` 11px |
| タイトル | 14px SemiBold、最大2行 |
| 日付 | 12px `#6B7280` |
| 評価 | 星 `#FBBF24` + 価格 `#7C3AED` 14px Bold |
| 詳細ボタン | 全幅、背景 `#7C3AED`、白、h=36 |

**ページネーション:**
- gap=8px、mt=40px mb=48px
- アクティブ: 背景 `#7C3AED`、白 14px Bold、36×36 radius 8px
- デフォルト: 白背景、ボーダー `#E5E7EB`

---

### VU_EVNT_002 — イベント詳細

**Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-34415

**レイアウト概要:**
- ページ背景: `#EEEAF5`
- 上部ナビ（高さ 56px） → メインコンテンツ（`1fr + 340px` グリッド、padding 32px 40px）

**上部ナビ:**

| 要素 | 仕様 |
|---|---|
| 背景 | `#FFFFFF`、下ボーダー `1px solid #E5E7EB` |
| 戻るリンク | "＜ セミナー詳細に戻る"、14px Regular `#7C3AED`、x=40 |
| カートアイコン | 36×36 円、背景 `#F5F3FF` |

**イベントヘッダーカード:**
- 背景 `#FFFFFF`、radius 12px、padding 24px
- グリッド: 200px（サムネイル） + 1fr（情報）、gap 24px
- 有料バッジ: ピル 背景 `#FFF3E0`、テキスト `#D97706`、11px Bold
- タイトル: 24px Bold `#1E1B4B`
- メタ行: 📅 日付 · ⏰ 時間 · 📍 会場 · 👥 定員、12px `#6B7280`、gap 24px

**講師セクション:**
- アバター: 72×72px 円、グラデーション `#4C1D95 → #6D28D9`
- 氏名: 15px Bold `#1E1B4B` / 肩書き: 12px Medium `#7C3AED`

**カリキュラムタイムライン:**
- ドット 12×12px 円 `#7C3AED`
- 接続線 2px `#DDD6FE`
- 時刻: 12px Medium `#7C3AED`
- タイトル: 13px SemiBold `#1E1B4B`

**注意事項アコーディオン:**
- 折りたたみ高さ 56px、ラベル "⚠ 受講に関する注意事項" 13px Medium `#374151`

**右スティッキーサイドバー（幅 340px）:**

| 要素 | 仕様 |
|---|---|
| 背景・radius | `#FFFFFF`、radius 16px |
| シャドウ | `0px 8px 32px rgba(109,40,217,0.12)` |
| position | sticky、top 24px |
| タブ行 | 背景 `#F5F3FF`、radius 16px 上角のみ |
| タブ（アクティブ） | 背景 `#7C3AED`、白テキスト 13px SemiBold |
| 参加数セレクター | − 36×36 `#EDE9FF` / + 36×36 `#7C3AED`、数量 20px Bold 中央 |
| 価格 | 28px Bold `#1E1B4B` + "/ 1名" 13px `#6B7280` |
| 予約ボタン | 全幅、h=48、背景 `#7C3AED`、白 15px Bold、radius 8px |
| セキュリティバッジ | "✅ 安全なオンライン決済を保証しています" 11px `#059669` |

---

### VU_EVNT_003 — チェックアウト

**Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-34621

**レイアウト概要:**
- フレーム: 1440×1280（縦スクロール対応）
- ヘッダー（60px） → ステップインジケーター（56px） → メインコンテンツ（`1fr + 340px`）

**ステップインジケーター:**

| ステップ | アクティブ状態 |
|---|---|
| ① ログイン情報 | 丸 28×28 背景 `#7C3AED` 白 13px Bold、ラベル 13px SemiBold `#7C3AED` |
| ② 決済区分 | 同上 |
| ③ 座席選択 | 同上 |
| 接続線 | 48px、2px `#E5E7EB` |

**各セクションカード共通:**
- 背景 `#FFFFFF`、radius 12px、padding 20px 24px、mb 12px
- シャドウ `0px 2px 8px rgba(0,0,0,0.05)`
- セクション番号円: 24×24 背景 `#7C3AED`、ラベル 13px SemiBold `#1E1B4B`

**① ログイン情報:**
- ユーザー行: 背景 `#F7F5FF`、radius 8px、h=44px
- "山田 太郎" 13px + "✓ 確認済み" 緑 + "変更する" 右揃え

**② 決済区分:**
- ラジオ "今すぐ払う"（アクティブ: `#7C3AED`）/ "後で払う"
- 申し込み内容: サムネイル 60×60 + イベントタイトル 13px Bold + 日付 12px グレー

**参加者情報テーブル:**

| 列 | 幅 |
|---|---|
| 参加者名 | 180px |
| メール | 200px |
| 電話番号 | 140px |
| 会社名 | 140px |
| 役職 | 140px |

- 入力フィールド: 背景 `#F9FAFB`、ボーダー `#E5E7EB`、radius 6px、12px Regular
- "＋ 参加者を追加" 13px `#7C3AED`

**③ 座席区分・座席選択:**
- 販売区分ボタン（3つ）: アクティブ ボーダー `#7C3AED` 背景 `#F5F3FF` / デフォルト ボーダー `#E5E7EB` 白
- ホールマップ: 高さ 160px、グラデーション `#7C3AED → #4C1D95`
- 座席グリッド: 7列×3行、背景 `#F7F5FF`、空席 `#7C3AED` 白テキスト、予約済 `#EDE9FF` グレーテキスト

**支払い方法:**
- タブ: クレジットカード（アクティブ: 下ボーダー 2px `#7C3AED`）/ 銀行振込
- カード入力 h=44、背景 `#F9FAFB`、ボーダー `#E5E7EB`、radius 8px

**右スティッキーパネル（幅 340px）:**

| 要素 | 仕様 |
|---|---|
| 背景・radius | `#FFFFFF`、radius 16px |
| シャドウ | `0px 8px 32px rgba(109,40,217,0.12)` |
| 合計金額 | 24px Bold `#DC2626`（赤）、右揃え |
| 割引コード入力 | h=40、背景 `#F7F5FF`、ボーダー `#DDD6FE`、radius 8px |
| 確定ボタン | 全幅、h=52、背景 `#7C3AED`、白 15px Bold、radius 10px |
| キャンセルポリシー警告 | 背景 `#FFFBEB`、テキスト `#D97706`、radius 6px |

---

### VU_EVNT_004 — 申し込み完了ポップアップ

**Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-40689

**オーバーレイ:**
- 背景: `rgba(30,27,75,0.55)`
- `backdrop-filter: blur(4px)`

**モーダル（幅 480px）:**

| 要素 | 仕様 |
|---|---|
| 背景・radius | `#FFFFFF`、radius 20px |
| シャドウ | `0px 24px 64px rgba(30,27,75,0.28)` |
| 上部ストリップ | h=6px、グラデーション `#EC4899 → #7C3AED`、上角丸 |
| チェック円 | 80×80px 中央、グラデーション `#EC4899 → #7C3AED`、"✓" 36px Bold 白 |
| メインメッセージ | "ご予約が完了しました！" 22px Bold `#1E1B4B`、中央 |
| サブメッセージ | 13px Regular `#6B7280`、中央 |
| イベントタグ | 背景 `#F5F3FF`、radius 10px、h=44、12px Medium `#4C1D95` |
| 一覧に戻るボタン | 全幅、h=52、グラデーション `#7C3AED → #4C1D95`、白 16px Bold、radius 12px |
| 閉じるボタン | 28×28 円、背景 `#F3F4F6`、テキスト `#9CA3AF`、右上 |

---

## 7. デザイントークン

| トークン | Hex | 用途 |
|---|---|---|
| `purple-400` | `#7C3AED` | ボタン・アクティブタブ・価格テキスト（主要カラー） |
| `purple-900` | `#1E1B4B` | ページタイトル・本文（濃色） |
| `purple-700` | `#3730A3` | サブ見出し |
| `purple-100` | `#EDE9FF` | カテゴリバッジ背景・タブ背景 |
| `purple-50` | `#F5F3FF` | カードホバー・入力背景 |
| `pink-400` | `#EC4899` | グラデーション開始色 |
| `bg-page` | `#EEEAF5` | ページ背景 |
| `bg-navbar` | `#0B0118` | ナビゲーションバー背景 |
| `text-secondary` | `#6B7280` | メタ情報・説明 |
| `border-light` | `#E5E7EB` | 区切り線・入力枠 |
| `orange-badge-bg` | `#FFF3E0` | "有料"バッジ背景 |
| `orange-badge-text` | `#D97706` | "有料"バッジテキスト / 警告テキスト |
| `green-online` | `#059669` | オンラインバッジ / セキュリティバッジ |
| `star-yellow` | `#FBBF24` | 星評価 |
| `red-price` | `#DC2626` | 合計金額（チェックアウトパネル） |

**フォント:** Noto Sans JP（全画面共通）— ウェイト 400 / 500 / 700 / 900

**ボーダーラジアス:**

| 要素 | 値 |
|---|---|
| カード | 12px |
| プライマリボタン | 8px |
| バッジ・ピル | 9999px |
| 入力フィールド | 8px |
| モーダル | 20px |
| サイドバーパネル | 16px |

---

## 8. ビジネスルール

| ルール | 詳細 |
|---|---|
| 満席チェック | `availableSeats === 0` の場合、詳細画面の予約ボタンを disabled + "満席" 表示 |
| 数量バリデーション | チェックアウト: 最小1名・最大50名・残り席数以下 |
| 参加者数一致 | participants 配列の length == quantity と一致しなければ送信不可 |
| クーポン検証 | 入力後 API `/api/bookings/validate-coupon` を呼び出し、成功時のみ割引額を反映 |
| 決済エラー | POST /api/bookings が 400/409 を返した場合、エラーメッセージ表示・フォームリセットせず再入力促す |
| カードデータ | カード番号・CVV はサーバーに送信する前にゲートウェイ SDK でトークン化（将来実装フラグ）— 本フェーズではフィールド表示のみ |
| ログイン前提 | ログイン済みユーザー情報は認証コンテキストから取得、チェックアウトで "確認済み" 表示 |

---

## 9. 非リグレッションリスク

| 既存機能 | 関連ファイル | リスク |
|---|---|---|
| 既存認証フロー | `src/store/authSlice.ts`（存在する場合） | BookingState に user 情報を参照する場合、authSlice の変更影響を確認すること |
| 既存ルーティング | `src/app/router.tsx`（または相当ファイル） | `/events`・`/events/:id`・`/checkout` ルートを追加する際、既存ルートとの衝突を確認すること |
| グローバルスタイル | `src/app/globals.css` | パープルテーマ変数がグローバルに影響しないよう、コンポーネントスコープ（Tailwind クラス）で管理すること |
| TanStack Query キャッシュ | 既存 `QueryClient` 設定 | `queryKey: ['events', ...]` が既存クエリと衝突しないことを確認すること |
