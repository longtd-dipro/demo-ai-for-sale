# タスク3 — チェックアウト

## 概要

- **対象画面:** VU_EVNT_003 — チェックアウト
- **Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-34621
- **見積り:** 10h
- **依存:** task-1（型定義）、task-2（Redux bookingSlice に eventId + quantity がセット済みであること）

---

## DEV 実装手順

### Step 1 — 型定義・APIサービス追加

**ファイル:** `src/types/booking.ts`（新規作成）

```typescript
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
```

**ファイル:** `src/services/bookingApi.ts`（新規作成）

```typescript
import apiClient from './apiClient';
import { CreateBookingDto, BookingResultDto, ValidateCouponDto, CouponResultDto } from '../types/booking';

export const bookingApi = {
  create: (dto: CreateBookingDto) =>
    apiClient.post<BookingResultDto>('/api/bookings', dto),

  validateCoupon: (dto: ValidateCouponDto) =>
    apiClient.post<CouponResultDto>('/api/bookings/validate-coupon', dto),
};
```

使用エンドポイント（DESIGN.md ## 4. APIカタログより）:
- `POST /api/bookings` — Body: `CreateBookingDto` → Response: `BookingResultDto`
- `POST /api/bookings/validate-coupon` — Body: `{ code, eventId, quantity }` → Response: `{ discountAmount, finalAmount }`
- エラー: 400（バリデーション失敗）/ 409（座席競合）→ エラーメッセージ表示、フォームリセットせず再入力促す

**ファイル:** `src/store/bookingSlice.ts`（新規作成）

```typescript
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface BookingState {
  selectedEventId: string | null;
  eventTitle: string;
  eventDate: string;
  unitPrice: number;
  quantity: number;
  paymentTiming: 'now' | 'later';
  seatSection: 'general' | 'individual' | 'group';
  selectedSeats: string[];
  discountCode: string;
  discountAmount: number;
  purchaseType: 'standard' | 'gift' | 'bundle';
}

const initialState: BookingState = {
  selectedEventId: null,
  eventTitle: '',
  eventDate: '',
  unitPrice: 0,
  quantity: 1,
  paymentTiming: 'now',
  seatSection: 'general',
  selectedSeats: [],
  discountCode: '',
  discountAmount: 0,
  purchaseType: 'standard',
};

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setEventInfo: (state, action: PayloadAction<{
      eventId: string; eventTitle: string; eventDate: string;
      unitPrice: number; quantity: number;
    }>) => { /* ... */ },
    setQuantity: (state, action: PayloadAction<number>) => { state.quantity = action.payload; },
    setPaymentTiming: (state, action: PayloadAction<'now' | 'later'>) => { state.paymentTiming = action.payload; },
    setSeatSection: (state, action: PayloadAction<'general' | 'individual' | 'group'>) => { state.seatSection = action.payload; },
    setSelectedSeats: (state, action: PayloadAction<string[]>) => { state.selectedSeats = action.payload; },
    setDiscount: (state, action: PayloadAction<{ code: string; amount: number }>) => {
      state.discountCode = action.payload.code;
      state.discountAmount = action.payload.amount;
    },
    setPurchaseType: (state, action: PayloadAction<'standard' | 'gift' | 'bundle'>) => { state.purchaseType = action.payload; },
    resetBooking: () => initialState,
  },
});
```

### Step 2 — TanStack Query フック作成

**ファイル:** `src/hooks/useBooking.ts`

```typescript
import { useMutation } from '@tanstack/react-query';
import { bookingApi } from '../services/bookingApi';
import { CreateBookingDto } from '../types/booking';

export const useCreateBooking = () =>
  useMutation({
    mutationFn: (dto: CreateBookingDto) => bookingApi.create(dto),
  });

export const useValidateCoupon = () =>
  useMutation({
    mutationFn: bookingApi.validateCoupon,
  });
```

注意: TanStack Query v5 object syntax 必須

### Step 3 — UIコンポーネント実装（Figma仕様に従う）

#### 3-1. CheckoutHeader

**ファイル:** `src/components/checkout/CheckoutHeader.tsx`

Figma仕様（design_spec.md Section 5.1より）:
- 高さ: 60px、背景 `#FFFFFF`、下ボーダー `1px solid #E5E7EB`
- "＜ 戻る" 14px Medium `#7C3AED` x=40
- "CHECKOUT" 18px Bold `#1E1B4B` 中央揃え
- 右側: 🛒 👤 アイコン

#### 3-2. StepIndicator

**ファイル:** `src/components/checkout/StepIndicator.tsx`

Figma仕様（design_spec.md Section 5.2より）:
- 高さ: 56px
- アクティブ丸: 28×28 背景 `#7C3AED` 白 13px Bold
- 非アクティブ丸: 28×28 背景 `#E5E7EB` `#9CA3AF`
- アクティブラベル: 13px SemiBold `#7C3AED`
- 接続線: 48px、2px `#E5E7EB`
- ステップ: ① ログイン情報 / ② 決済区分 / ③ 座席選択

```tsx
interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
}
```

#### 3-3. LoginInfoSection

**ファイル:** `src/components/checkout/LoginInfoSection.tsx`

Figma仕様（design_spec.md Section 5.4 ①より）:
- セクションヘッダー: 円 24×24 `#7C3AED` + "① ログイン情報" 13px SemiBold `#1E1B4B`
- ユーザー行: 背景 `#F7F5FF`、radius 8px、h=44px
- "山田 太郎" 13px + "✓ 確認済み" 緑 + "変更する" 右揃え

#### 3-4. PaymentTimingSection

**ファイル:** `src/components/checkout/PaymentTimingSection.tsx`

Figma仕様（design_spec.md Section 5.4 ②より）:
- ラジオ "今すぐ払う"（アクティブ: `#7C3AED`）/ "後で払う"
- BookingSummaryCard（サムネイル 60×60 + タイトル 13px Bold + 日付 12px グレー）を含む

#### 3-5. PurchaseTypeSection

**ファイル:** `src/components/checkout/PurchaseTypeSection.tsx`

Figma仕様（design_spec.md Section 5.4 申し込みタイプより）:
- 質問: "どのようにご購入しますか?" 13px SemiBold
- オプション A "ギフトとして購入": h=52 白背景 ボーダー 1.5px `#E5E7EB` radius 10px
- オプション B "付帯で申し込む": h=52 背景 `#F5F3FF` ボーダー 2px `#7C3AED` radius 10px（選択中）

#### 3-6. QuantitySection

**ファイル:** `src/components/checkout/QuantitySection.tsx`

Figma仕様（design_spec.md Section 5.4 購入数より）:
- − ボタン: 40×40 背景 `#EDE9FF` `#7C3AED` radius 8px
- 数量: 24px Bold `#1E1B4B`
- + ボタン: 40×40 背景 `#7C3AED` 白 radius 8px
- 案内: "最小1名 / 最大50名 / 残りXX名" 11px `#9CA3AF`

```tsx
// Redux bookingSlice の quantity と連動
// min=1、max=min(50, availableSeats)
```

#### 3-7. ParticipantTable

**ファイル:** `src/components/checkout/ParticipantTable.tsx`

Figma仕様（design_spec.md Section 5.4 参加者情報より）:
- テーブル列: 参加者名 180px / メール 200px / 電話番号 140px / 会社名 140px / 役職 140px
- 入力: 背景 `#F9FAFB`、ボーダー `#E5E7EB`、radius 6px、12px Regular
- "＋ 参加者を追加" 13px `#7C3AED`

```tsx
// react-hook-form でフォーム管理（useFieldArray で動的追加）
// quantity 変更時に行数を自動同期（quantity と participants.length を一致させる）
// バリデーション: name/email/phone は required
```

#### 3-8. SeatSection

**ファイル:** `src/components/checkout/SeatSection.tsx`

Figma仕様（design_spec.md Section 5.4 座席区分より）:
- 警告: ⚠ 背景 `#FFFBEB` テキスト `#D97706` radius 6px
- 販売区分ボタン（3つ flex row）: アクティブ ボーダー `#7C3AED` 背景 `#F5F3FF`
- ホールマップ: 高さ 160px radius 12px グラデーション `#7C3AED → #4C1D95`
- 座席グリッド: 背景 `#F7F5FF` radius 10px padding 16px、7列×3行
  - 空席: 背景 `#7C3AED` 白テキスト 10px
  - 予約済: 背景 `#EDE9FF` グレーテキスト 10px

```tsx
// selectedSeats を Redux bookingSlice と連動
```

#### 3-9. PaymentMethodSection

**ファイル:** `src/components/checkout/PaymentMethodSection.tsx`

Figma仕様（design_spec.md Section 5.4 支払い方法より）:
- タブ: クレジットカード（下ボーダー 2px `#7C3AED`）/ 銀行振込
- カード番号（全幅）/ 有効期限 + CVV + カード名義（3列）
- フィールド: h=44 背景 `#F9FAFB` ボーダー `#E5E7EB` radius 8px

#### 3-10. OrderSummaryPanel（スティッキー）

**ファイル:** `src/components/checkout/OrderSummaryPanel.tsx`

Figma仕様（design_spec.md Section 5.5より）:
- 幅: 340px、背景 `#FFFFFF`、radius 16px、padding 24px
- シャドウ: `0px 8px 32px rgba(109,40,217,0.12)`
- "ご注文内容" 15px Bold `#1E1B4B`
- 小計・割引行: ラベル `#6B7280` + 値 `#1E1B4B`、space-between
- 合計金額: 24px Bold `#DC2626` 右揃え
- 割引コード入力: h=40 背景 `#F7F5FF` ボーダー `#DDD6FE` radius 8px
- 確定ボタン: 全幅 h=52 背景 `#7C3AED` 白 15px Bold radius 10px
- 警告: ⚠ 背景 `#FFFBEB` テキスト `#D97706` radius 6px

```tsx
// 割引コード入力: useValidateCoupon を呼び出し、成功時のみ discountAmount を Redux に反映
// 合計金額計算: (unitPrice × quantity) - discountAmount
// 確定ボタン押下: useCreateBooking.mutate(dto) → 成功時 SuccessModal 表示
// 400/409 エラー: エラーメッセージをパネル内に表示（フォームはリセットしない）
```

#### 3-11. CheckoutPage（ページ組み立て）

**ファイル:** `src/pages/CheckoutPage.tsx`

```tsx
// Redux bookingSlice から selectedEventId + quantity + その他状態を取得
// selectedEventId が null の場合 /events にリダイレクト
// react-hook-form で参加者フォーム管理（useForm + useFieldArray）
// グリッド: grid-template-columns: 1fr 340px、gap 24px、padding 24px 40px
// 送信成功: bookingResult を state に保持 → SuccessModal に渡す
```

実装チェック:
- [ ] Step 1〜3 実装完了
- [ ] Figma のカラートークン・スペーシングを正確に反映
- [ ] モックデータ禁止 — 実 API のみ使用
- [ ] quantity と participants 配列長の一致を常に保つ
- [ ] クーポン検証の成功・失敗両ケースを動作確認
- [ ] 決済エラー時にフォームがリセットされず再入力可能なこと

---

## QC テスト手順

### テスト観点（手動確認）

| # | テスト観点 | 確認手順 | 期待結果 |
|---|---|---|---|
| 1 | チェックアウト画面表示 | 詳細画面から "今すぐ予約する" をクリック | ステップインジケーター + 全フォームセクションが表示される |
| 2 | ログイン情報確認 | ステップ① を確認 | ログイン済みユーザー名 + "✓ 確認済み" バッジが表示される |
| 3 | 決済タイミング選択 | "後で払う" をクリック | ラジオが切り替わる |
| 4 | 購入数変更 | + ボタンを2回クリック | 数量が3になり、参加者行が3行に増える |
| 5 | 参加者情報入力 | 全フィールドに情報を入力 | 入力値が正しく保持される |
| 6 | 座席選択 | ホールマップの空席をクリック | 選択した座席が強調表示される |
| 7 | クーポン入力（有効） | 右パネルのコード欄に有効コードを入力 → 適用 | 割引額が注文サマリーに反映される（小計・割引・合計が更新） |
| 8 | クーポン入力（無効） | 無効コードを入力 → 適用 | エラーメッセージが表示される、合計金額は変わらない |
| 9 | 注文確定（正常系） | 全入力後 "注文を確定する" をクリック | SuccessModal（VU_EVNT_004）が表示される |
| 10 | 決済エラー | POST /api/bookings が 409 を返す（モック） | エラーメッセージ表示、フォームはリセットされない |
| 11 | キャンセルポリシー | 右パネル下部を確認 | ⚠ 返金・キャンセルポリシーの警告文が表示される |
| 12 | UI確認（Figma比較） | Figma と並べて目視確認 | ステップ・フォーム・右パネルのレイアウト・色・間隔が一致 |

### テストケース作成ガイド（QC向け）

**機能テスト:**
- AC-3 の各項目をそのままテストケースに変換
- 参加者人数を変更した場合の行数自動同期
- 銀行振込選択時にカード番号フィールドが非表示になること

**UIテスト:**
- design_spec.md Section 5 の仕様を Figma と照合
- ステップインジケーターの紫丸確認
- 合計金額の赤テキスト `#DC2626` 確認（dev tools）
- 右パネルシャドウ `rgba(109,40,217,0.12)` 確認

**エッジケース:**
- 最大参加者数（50名）を超えた場合の + ボタン制御
- 必須フィールド未入力での送信試行 → バリデーションエラー表示
- selectedEventId が null（直接 /checkout アクセス） → /events にリダイレクト

**非リグレッション:**
- task-1 / task-2 の画面（一覧・詳細）へのナビゲーションが正常に動作
- Redux bookingSlice が task-4（SuccessModal）に正しくデータを渡す

---

## Definition of Done

- [ ] Step 1〜3 実装完了
- [ ] `npm run build` / `npm run lint` / `npm run type-check` パス
- [ ] localhost で実 API データが正しく表示される
- [ ] QC テスト手順の目視確認完了
- [ ] Actual Hour 記入: ___h
