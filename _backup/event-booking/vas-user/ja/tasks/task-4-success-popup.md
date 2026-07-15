# Task 4 — 成功ポップアップ (チェックアウト上のオーバーレイ)

**Figma node:** `24012:88829`  
**推定時間:** 2時間  
**担当:** Frontend Dev

---

## 対象ファイル

- `components/event-booking/SuccessPopup.tsx` — 成功モーダル（修正）
- `app/checkout/page.tsx` — ポップアップ表示ロジック（確認）
- `store/bookingSlice.ts` — confirmOrder / resetBooking action（確認）

---

## 実装ステップ

### ステップ 1 — SuccessPopup コンポーネント確認・修正（1h）

`components/event-booking/SuccessPopup.tsx` を確認済み。Figma `24012:88829` と照合:

**Props確認:**
```typescript
interface Props {
  event: Event      // イベントタイトル・IDに使用
  quantity: number  // 「X名」表示に使用
  onClose: () => void  // resetBooking dispatch
}
```

**オーバーレイ:**
- `position: 'fixed'`、`inset: 0`、`z-index: 100`（現状OK）
- `background: 'rgba(30,27,75,0.55)'`（現状OK）

**モーダルコンテナ:**
- width: 480px、radius: 20px、padding: 40px（現状OK）
- shadow: `0 24px 64px rgba(30,27,75,0.28)`（現状OK）
- `overflow: 'hidden'`（グラデーションストリップが角から溢れないよう）（現状OK）

**上部グラデーションストリップ（h=6px）:**
- `position: 'absolute'`、`top: 0`、`left: 0`、`right: 0`
- `background: 'linear-gradient(to right, #EC4899, #7C3AED)'`（現状OK）

**チェックサークル（80×80px）:**
- circle、bg `linear-gradient(135deg, #EC4899, #7C3AED)`（現状OK）
- 「✓」: color white、fontSize: 36、fontWeight: 700（現状OK）
- 中央揃え: `margin: '20px auto 0'`（現状OK）
- Figma note確認: チェックマークが視覚的に中央に来ているか（design_spec.md § 9.1）

**テキスト:**
- 「ご予約が完了しました！」: 22px Bold、`#1E1B4B`、中央（現状OK）
- サブメッセージ: 13px Regular、`#6B7280`、中央（現状OK）

**イベントタグ:**
- bg `#F5F3FF`、radius: 10px、h=44、padding: 0 16px（現状OK）
- `📅 {event.title} ・ {quantity}名`（現状OK）
- color `#4C1D95`、12px Medium（現状OK）

**「一覧に戻る」ボタン:**
- `Link href="/events"` + `onClick={onClose}`（現状OK）
- full width、h=52、radius: 12px
- bg `linear-gradient(to right, #7C3AED, #4C1D95)`（現状OK）
- color white、16px Bold（現状OK）

**閉じる「×」ボタン:**
- `position: 'absolute'`、`top: 16`、`right: 16`
- 28×28 circle、bg `#F3F4F6`、color `#9CA3AF`（現状OK）
- `Link href="/events" onClick={onClose}`（現状OK）

**確認必要な修正点:**
- チェックマーク「✓」が視覚的にサークルの中央に配置されているか、実際にブラウザで確認
- ずれている場合: `display: 'flex'`、`alignItems: 'center'`、`justifyContent: 'center'` を circle div に追加

### ステップ 2 — 表示トリガー確認（0.5h）

`app/checkout/page.tsx` を確認:

```typescript
// 確認: showSuccessPopup が true のとき SuccessPopup が表示されるか
{showSuccessPopup && event && (
  <SuccessPopup event={event} quantity={quantity} onClose={handleClose} />
)}

// 確認: handleClose が resetBooking を dispatch するか
const handleClose = () => { dispatch(resetBooking()) }
```

`store/bookingSlice.ts` を確認:
- `confirmOrder()`: `showSuccessPopup = true` にセット
- `resetBooking()`: 全stateを初期値にリセット（showSuccessPopup = false を含む）

### ステップ 3 — 動作確認（0.5h）

フロー全体テスト:
1. `/events` → 任意のイベント「詳細を見る」
2. `/events/:id` → 「今すぐ予約する」
3. `/checkout` → 「注文を確定する」クリック

確認項目:
- [ ] 「注文を確定する」クリックでポップアップが表示される（BR-08）
- [ ] ポップアップに「ご予約が完了しました！」が表示される
- [ ] ポップアップにサブメッセージ（確認メール案内）が表示される
- [ ] イベントタグにイベント名と人数が表示される
- [ ] 「一覧に戻る」クリックで `/events` に遷移する
- [ ] 遷移後 Redux state がリセットされる（showSuccessPopup = false）
- [ ] 「×」クリックでも `/events` に遷移する
- [ ] チェックマーク「✓」がサークル内に視覚的に中央配置されている（design_spec.md § 9.1）

---

## ACチェックリスト（SPEC.md より）

- [ ] 「注文を確定する」クリックで成功ポップアップが表示される
- [ ] ポップアップに「ご予約が完了しました！」メッセージが表示される
- [ ] 確認メール送信の案内が表示される
- [ ] 「一覧に戻る」ボタンでイベント一覧（/events）に戻れる
