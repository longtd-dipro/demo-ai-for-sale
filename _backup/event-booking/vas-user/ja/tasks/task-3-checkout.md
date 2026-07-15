# Task 3 — チェックアウト画面 (`/checkout`)

**Figma node:** `24012:88302`  
**推定時間:** 7時間  
**担当:** Frontend Dev

---

## 対象ファイル

- `app/checkout/page.tsx` — チェックアウトページ（修正）
- `store/bookingSlice.ts` — Redux slice（修正: フィールド追加）
- `components/event-booking/QuantitySelector.tsx` — 数量セレクター（再利用）

---

## 実装ステップ

### ステップ 1 — bookingSlice 確認・修正（1h）

`store/bookingSlice.ts` を確認。以下の state・action が存在するか:

**確認必要な state フィールド:**
```typescript
interface BookingState {
  selectedEvent: Event | null      // setSelectedEvent action
  quantity: number                 // setQuantity action
  registrationType: 'individual' | 'group'  // setRegistrationType action
  paymentTiming: 'now' | 'later'   // setPaymentTiming action
  purchaseType: 'gift' | 'bundle'  // setPurchaseType action
  participants: Participant[]       // addParticipant / updateParticipant actions
  showSuccessPopup: boolean         // confirmOrder / resetBooking actions
}
```

**確認必要な action:**
- `setSelectedEvent(event: Event)` — selectedEvent更新
- `setQuantity(n: number)` — clamp(n, 1, 50)でquantity更新
- `setRegistrationType(type)` — registrationType更新
- `setPaymentTiming(v: 'now' | 'later')` — paymentTiming更新
- `setPurchaseType(v: 'gift' | 'bundle')` — purchaseType更新
- `addParticipant()` — participants に空行を追加
- `updateParticipant({ index, field, value })` — 特定参加者の特定フィールド更新
- `confirmOrder()` — showSuccessPopup = true
- `resetBooking()` — 全stateをリセット（showSuccessPopup = false）

**修正が必要な場合:** 上記のいずれかが存在しない場合のみ追加。既存コードを破壊しないこと。

**BR-01 確認:** `setQuantity` reducerで `Math.max(1, Math.min(50, n))` のclampが行われているか

### ステップ 2 — チェックアウトページ構造確認・修正（4h）

`app/checkout/page.tsx` を確認済み。Figma `24012:88302` と照合し、以下を修正:

**ヘッダー（60px）:**
- 「＜ 戻る」: color `#7C3AED`、14px Medium（現状OK）
- 「CHECKOUT」: `position: absolute`、`left: 50%`、`transform: translateX(-50%)`（現状OK）
- 右アイコン `🛒 👤`（現状OK）

**ステップインジケーター:**
- 現在: ステップ①のみアクティブ（固定）
- Figma確認: 3ステップ全て表示（① ログイン情報・② 決済区分・③ 座席選択）
- 現状の実装でOK（全ステップ表示、①のみ紫色）

**セクション② 決済区分:**
- ラジオボタンの実装確認: `onClick={() => dispatch(setPaymentTiming(v))}`（現状OK）
- デフォルト `paymentTiming: 'now'`（初期値確認）
- 「今すぐ払う」がデフォルト選択状態であること

**グループ情報アコーディオン:**
- `groupOpen` state（useState、初期値: false）
- ヘッダー: bg `#F0FDF4`、text `#065F46`（現状OK）
- 開閉時 `∧` / `∨` 切り替え（現状OK）

**申し込みタイプ（2択）:**
- 「ギフトとして購入」/ 「付帯で申し込む」
- 選択: `border: '2px solid #7C3AED'`、bg `#F5F3FF`（現状OK）
- `dispatch(setPurchaseType(v))`（現状OK）

**購入数セクション:**
- `QuantitySelector` 再利用（現状OK）
- 案内テキスト「最小1名 / 最大50名 / 残り47名」（現状OK、BR-02 mock）

**参加者情報テーブル:**
- 列構成: `160px 180px 130px 130px 120px`（現状OK）
- `participants.map()` でrows描画（現状OK）
- `addParticipant()` dispatch（現状OK）
- フィールドPlaceholder確認: 氏名・メール・電話番号・会社名・役職

**セクション③ 座席選択:**
- 警告文: bg `#FFFBEB`、text `#D97706`（現状OK）
- 販売区分ボタン3択（現状OK）
- ホールマップ: gradient `linear-gradient(135deg, #7C3AED, #4C1D95)`、h=140（現在h=140 OK）
- カレンダーグリッド: 7列×2行（現状OK）

**合計・割引行:**
- `fmt(total)` = `event.price * quantity`（現状OK、event=null時は0）
- 「ディスカウントコードを追加 ＋」リンク表示（現状OK）

**支払い方法タブ:**
- `ccTab` state（useState: 'cc'）（現状OK）
- クレジットカードフォーム4フィールド（カード番号/有効期限/CVV/名義）（現状OK）
- 銀行振込時テキスト表示（現状OK）

**右スティッキーパネル（340px）:**
- 小計: `小計 (${quantity}名)` + `fmt(total)`（現状OK）
- 割引: `−¥0`（Phase 1 mock）（現状OK）
- 合計金額: 24px Bold、`#DC2626`（現状OK）
- 割引コードinput: placeholder「コードを入力」（現状OK）
- 「注文を確定する」ボタン: `onClick={() => dispatch(confirmOrder())}`（現状OK）
- 警告文: bg `#FFFBEB`、text `#D97706`（現状OK）

### ステップ 3 — 数量変更時の合計更新確認（1h）

```typescript
// 確認: total計算がquantity変更に反応するか
const total = event ? event.price * quantity : 0
// → quantityはRedux stateから来ているため、setQuantity()でuseSelector再計算される
// → パネルの合計表示も自動更新されるはず（BR-03）
```

テスト手順:
1. `/events/event-001` → `今すぐ予約する`
2. `/checkout` で ＋ ボタンを数回クリック
3. 右パネルの合計金額が更新されることを確認

### ステップ 4 — 動作確認（1h）

- [ ] ヘッダーに「CHECKOUT」が中央表示される
- [ ] ステップインジケーター3ステップが表示される（①のみ紫）
- [ ] ① ログイン情報が表示される（山田 太郎 + 確認済みバッジ）
- [ ] ② 決済区分ラジオが切り替わる（デフォルト: 今すぐ払う）
- [ ] お申し込み内容にイベント情報が表示される
- [ ] グループ情報アコーディオンが開閉する
- [ ] 申し込みタイプ（ギフト/付帯）が選択できる
- [ ] − / ＋ で数量変更 → 右パネルの合計金額が更新される（BR-03）
- [ ] 参加者フォームに入力できる
- [ ] 「＋ 参加者を追加」で行が増える（BR-10）
- [ ] ③ 座席選択セクションが表示される（ホールマップ + カレンダー）
- [ ] 支払い方法タブが切り替わる（クレジット/銀行振込）
- [ ] 右パネルがスクロール時もスティッキーで表示される（BR-07 sticky）
- [ ] 「注文を確定する」クリックで成功ポップアップが表示される（BR-08）

---

## ACチェックリスト（SPEC.md より）

- [ ] ヘッダー中央に「CHECKOUT」と表示される
- [ ] 左上に戻るボタン、右上にカート・ユーザーアイコンが表示される
- [ ] ステップインジケーター「① ログイン情報 → ② 決済区分 → ③ 座席選択」が表示される
- [ ] 右パネルがスクロール時もスティッキーで表示される
- [ ] 小計・割引・合計が表示される（合計: 赤字）
- [ ] 「注文を確定する」ボタン（パープル）が目立つ位置に表示される
- [ ] ⚠ 返金・キャンセルポリシーの警告文が表示される
- [ ] − / ＋ ボタンで数量を変更できる（min:1 max:50）
- [ ] 数量変更時にサマリーパネルの合計金額が更新される
- [ ] 「最小1名 / 最大50名 / 残り47名」の案内が表示される
- [ ] 参加者ごとに氏名・メール・電話番号・会社名・役職のフォームが表示される
- [ ] 「＋ 参加者を追加」ボタンで行を追加できる
- [ ] 「グループ情報」セクションがアコーディオンで折りたたみ可能
- [ ] ② 決済区分にラジオボタン「今すぐ払う」/「後で払う」が表示される（デフォルト: 今すぐ払う）
- [ ] 合計金額の下に「ディスカウントコードを追加」入力欄が表示される
- [ ] ③ 座席選択セクションに⚠警告が表示される
- [ ] ホール全体マップが表示される
- [ ] カレンダー型シートピッカーが表示される（空席/予約済の視覚的区別）
