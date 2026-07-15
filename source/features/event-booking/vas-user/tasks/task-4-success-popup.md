# タスク4 — 申し込み完了ポップアップ

## 概要

- **対象画面:** VU_EVNT_004 — 申し込み完了ポップアップ
- **Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-40689
- **見積り:** 3h
- **依存:** task-3（POST /api/bookings 成功後に `BookingResultDto` を受け取り、SuccessModal に渡す）

---

## DEV 実装手順

### Step 1 — コンポーネントが受け取るデータを確認

task-3 の `OrderSummaryPanel` から渡される `BookingResultDto`（DESIGN.md ## 4. APIカタログより）:

```typescript
// BookingResultDto（再掲）
interface BookingResultDto {
  bookingId: string;    // 使用しない（将来の予約確認ページ用）
  status: 'confirmed' | 'pending';
  totalAmount: number;
  discountAmount: number;
  eventTitle: string;   // イベントタグに表示
  eventDate: string;    // イベントタグに表示
  quantity: number;     // イベントタグに表示（"5名"）
}
```

API サービス・フックの追加実装は不要（task-3 で `useCreateBooking` が担当）。

### Step 2 — UIコンポーネント実装（Figma仕様に従う）

**ファイル:** `src/components/common/SuccessModal.tsx`

Figma仕様（design_spec.md Section 6より）:

#### オーバーレイ
```css
background: rgba(30,27,75,0.55);
backdrop-filter: blur(4px);
/* position: fixed; inset: 0; z-index: 50 */
/* flex items-center justify-center */
```

#### モーダル本体（幅 480px）
```css
width: 480px;
background: #FFFFFF;
border-radius: 20px;
padding: 40px;
box-shadow: 0px 24px 64px rgba(30,27,75,0.28);
position: relative;
```

#### 各要素（上から順）

| 要素 | 仕様 |
|---|---|
| 上部グラデーションストリップ | 高さ 6px、幅 100%、グラデーション `#EC4899 → #7C3AED`（左→右）、上角丸 20px（モーダル上角に合わせる）、position absolute top=0 |
| チェック円 | 80×80px 中央揃え（flex justify-center mt=24）、グラデーション背景 `#EC4899 → #7C3AED`（斜め 135deg）、radius 9999px、"✓" 36px Bold 白 |
| メインメッセージ | "ご予約が完了しました！" 22px Bold `#1E1B4B`、中央揃え、mt=24 |
| サブメッセージ | "ご登録のメールアドレスに確認メールをお送りしました。" 13px Regular `#6B7280`、中央揃え、mt=8 |
| イベントタグ | 背景 `#F5F3FF`、radius 10px、h=44、padding 0 16px、mt=20、12px Medium `#4C1D95`、flex center — 「📅 {eventTitle} ・ {quantity}名」 |
| "一覧に戻る" ボタン | 全幅、h=52、グラデーション背景 `linear-gradient(to right, #7C3AED, #4C1D95)`、白 16px Bold、radius 12px、mt=20 |
| 閉じるボタン × | 28×28 円、背景 `#F3F4F6`、テキスト `#9CA3AF`、position absolute top=16 right=16 |

```tsx
interface SuccessModalProps {
  isOpen: boolean;
  bookingResult: BookingResultDto | null;
  onClose: () => void;      // × ボタン押下時
  onBackToList: () => void; // "一覧に戻る" ボタン押下時
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  bookingResult,
  onClose,
  onBackToList,
}) => {
  if (!isOpen || !bookingResult) return null;

  return (
    // オーバーレイ: position fixed inset-0 backdrop-blur-sm
    // モーダル: 幅 480px 各要素を上記仕様通りに実装
    // onBackToList: /events へ navigate + Redux bookingSlice を resetBooking
    // onClose: モーダルのみ閉じる（チェックアウトページに戻る）
  );
};
```

実装チェック:
- [ ] オーバーレイ `backdrop-filter: blur(4px)` + `rgba(30,27,75,0.55)` が正しく適用される
- [ ] 上部グラデーションストリップがモーダル上角に正確に配置される
- [ ] チェック円のグラデーション（`#EC4899 → #7C3AED`）が反映される
- [ ] イベントタグに `eventTitle` と `quantity` が正しく表示される
- [ ] "一覧に戻る" ボタン押下で /events に遷移し、Redux bookingSlice がリセットされる
- [ ] Figma のカラートークン・スペーシングを正確に反映
- [ ] モックデータ禁止 — `bookingResult` は task-3 API の実レスポンスのみ使用

---

## QC テスト手順

### テスト観点（手動確認）

| # | テスト観点 | 確認手順 | 期待結果 |
|---|---|---|---|
| 1 | ポップアップ表示（正常系） | チェックアウトで "注文を確定する" をクリック後、API 成功を受信 | SuccessModal が画面中央に表示される |
| 2 | オーバーレイ確認 | ポップアップ表示中にモーダル外を確認 | 背景がブラー処理 + 暗い紫オーバーレイで覆われている |
| 3 | グラデーションストリップ | モーダル上部を確認 | ピンク→パープルのグラデーションストリップ（高さ 6px）が表示される |
| 4 | チェック円 | モーダル上部中央を確認 | グラデーション円（80×80）に白 ✓ が表示される |
| 5 | メインメッセージ | モーダル本文を確認 | "ご予約が完了しました！" 22px Bold が中央揃えで表示される |
| 6 | サブメッセージ | 本文下部を確認 | "ご登録のメールアドレスに確認メールをお送りしました。" が表示される |
| 7 | イベントタグ | イベントタグエリアを確認 | 「📅 {イベント名} ・ {人数}名」が表示される（API レスポンス値が正しく反映） |
| 8 | "一覧に戻る" ボタン | ボタンをクリック | `/events` に遷移し、チェックアウトの入力内容がリセットされる |
| 9 | 閉じる × ボタン | × をクリック | モーダルが閉じ、チェックアウトページに戻る |
| 10 | UI確認（Figma比較） | Figma と並べて目視確認 | ポップアップのレイアウト・グラデーション・サイズ・余白が一致 |

### テストケース作成ガイド（QC向け）

**機能テスト:**
- AC-4 の各項目をそのままテストケースに変換
- bookingResult の各フィールド（eventTitle、quantity）がUIに正しく表示されること

**UIテスト:**
- design_spec.md Section 6 の仕様を Figma と照合
- backdrop-filter blur(4px) の確認（DevTools → Elements → Computed）
- グラデーション `#EC4899 → #7C3AED` の目視確認
- モーダルシャドウ `rgba(30,27,75,0.28)` の目視確認

**エッジケース:**
- イベント名が長い場合: イベントタグが折り返しまたは省略表示されること
- × ボタンでモーダルを閉じた後、再度 "注文を確定する" を押せないこと（二重送信防止）

**非リグレッション:**
- "一覧に戻る" 押下後、`/events` ページが正常に表示されること（task-1 に影響なし）
- Redux bookingSlice が `resetBooking` により正しくリセットされていること

---

## Definition of Done

- [ ] Step 1〜2 実装完了
- [ ] `npm run build` / `npm run lint` / `npm run type-check` パス
- [ ] localhost で実 API データが正しく表示される（task-3 と統合テスト）
- [ ] QC テスト手順の目視確認完了
- [ ] Actual Hour 記入: ___h
