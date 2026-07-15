# Task 2 — イベント詳細画面 (`/events/:id`)

**Figma node:** `24012:88096`  
**推定時間:** 5時間  
**担当:** Frontend Dev

---

## 対象ファイル

- `app/events/[id]/page.tsx` — 詳細ページ（修正）
- `components/event-booking/QuantitySelector.tsx` — 数量セレクター（確認）
- `store/bookingSlice.ts` — Redux slice（確認）

---

## 実装ステップ

### ステップ 1 — 既存コード確認（0.5h）

`app/events/[id]/page.tsx` を確認済み。以下の点を検証:
- `useParams<{ id: string }>()` によるルートパラメータ取得
- `MOCK_EVENTS.find(e => e.id === id)` によるイベント検索
- `useEffect` + `dispatch(setSelectedEvent(event))` による Redux state 更新
- `notesOpen` state によるアコーディオン制御

### ステップ 2 — ページ構造の修正・補完（2h）

現在の実装と Figma `24012:88096` を照合し、以下を確認・修正:

**トップナビ（56px）:**
- 戻るリンク: `href="/events"`、color `#7C3AED`（現状OK）
- イベント名（中央、省略）: `overflow: hidden、textOverflow: ellipsis`（現状OK）
- カートアイコン: 36×36 circle、bg `#F5F3FF`（現状OK）

**イベントヘッダーカード（左カラム）:**
- `grid-template-columns: 200px 1fr` （現状OK）
- サムネイル: `200×160px`（現在 `180px` → `160px` に修正が必要か確認）
- 「有料」バッジ: bg `#FFF3E0`、text `#D97706`（現状OK）
- メタ行: 4項目（📅・⏰・📍・👥）（現状OK）
- 説明文: `event.description` フィールドが存在するか確認。なければ `event.instructor.bio` の前のフィールドとして追加検討

**講師セクション:**
- 写真プレースホルダー: 72×72 circle、gradient `#4C1D95→#6D28D9`、イニシャル文字（現状OK）
- 氏名: `event.instructor.name`（現状OK）
- 肩書き: `event.instructor.title`（現状OK）
- 経歴: `event.instructor.bio`（現状OK）

**カリキュラムセクション:**
- `event.curriculum.length > 0` の場合はデータを使用、空の場合はデフォルト4アイテム（現状OK）
- タイムラインドット: 12×12 circle、bg `#7C3AED`（現状OK）
- コネクターライン: 2px、`#DDD6FE`（現状OK）

**注意事項アコーディオン:**
- デフォルト: `notesOpen = false`（現状OK）
- ラベル: 「⚠ 受講に関する注意事項」（現状OK）
- 開閉矢印: `notesOpen ? '∧' : '∨'`（現状OK）

### ステップ 3 — 右サイドバー修正（2h）

`app/events/[id]/page.tsx` の右サイドバー部分:

**タブ行（スティッキー）:**
- 現在: `position: 'sticky', top: 24` が `div` の親要素に設定（OK）
- タブ: `regType === type ? '#7C3AED' : 'transparent'`（現状OK）
- `dispatch(setRegistrationType(type))` で Redux 更新（現状OK）

**数量セレクター:**
- `QuantitySelector` コンポーネントを使用（現状OK）
- `value={quantity}`、`onChange={n => dispatch(setQuantity(n))}` （現状OK）
- BR-01確認: min=1、max=50 が `QuantitySelector` 内で制限されているか

**「カートに追加」ボタン:**
- Phase 1: `disabled` 属性追加 + `opacity: 0.5`、`cursor: 'not-allowed'`
- Q5（未確定）に基づきボタンは表示するが機能しない

**「今すぐ予約する」ボタン:**
- `Link href="/checkout"` であること（現状OK）
- クリック前に `dispatch(setSelectedEvent(event))` が実行済みであること（useEffectで対応済み）

### ステップ 4 — 動作確認（0.5h）

- [ ] `/events/event-001` でイベント詳細が表示される
- [ ] 存在しないIDの場合「イベントが見つかりません」が表示される
- [ ] 戻るリンクで `/events` に遷移する
- [ ] 「個人申し込み」/「グループ申し込み」タブが切り替わる
- [ ] − / ＋ ボタンで数量が変更される（min=1、max=50）
- [ ] 注意事項アコーディオンが開閉する（デフォルト: 閉じ）
- [ ] 「今すぐ予約する」クリックで `/checkout` に遷移する
- [ ] Redux state に `selectedEvent` と `quantity` が保存される

---

## ACチェックリスト（SPEC.md より）

- [ ] 「有料」バッジ・イベントタイトル（h1）・短い説明文が表示される
- [ ] 開催日 / 時間（開始〜終了・所要時間）/ 会場名 / 定員が表示される
- [ ] 講師セクションに: 写真・氏名・肩書き・経歴が表示される
- [ ] カリキュラムセクションが縦型タイムライン（13:00 / 14:30 / 15:30 / 16:30）で表示される
- [ ] 注意事項セクションがアコーディオン（デフォルト: 閉じた状態）で表示される
- [ ] 左上の「＜ セミナー詳細に戻る」リンクで一覧に戻れる
- [ ] 右上にカートアイコンが表示される
- [ ] 右サイドバー（スティッキー）に「個人申し込み」/「グループ申し込み」タブが表示される
- [ ] タブ切り替えでサイドバーの表示が変わる
- [ ] 参加費が「¥80,000 / 1名」と表示される
- [ ] 「カートに追加」ボタンが表示される（Phase 1: 無効化）
- [ ] 「今すぐ予約する」ボタン（パープル・メインCTA）が表示される
- [ ] セキュリティバッジ「✅ 安全なオンライン決済を保証しています」が表示される
- [ ] − / ＋ ボタンで数量が変更できる（min:1、max:50）
