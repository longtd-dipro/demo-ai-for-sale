# Task 1 — イベント一覧画面 (`/events`)

**Figma node:** `24012:87271`  
**推定時間:** 6時間  
**担当:** Frontend Dev

---

## 対象ファイル

- `app/events/page.tsx` — メインページコンポーネント（新規作成 or 修正）
- `components/event-booking/HeroBanner.tsx` — ヒーローバナー（修正）
- `components/event-booking/EventCard.tsx` — イベントカード（修正）
- `lib/mock/events.ts` — モックデータ + 型定義（確認・拡充）

---

## 実装ステップ

### ステップ 1 — モックデータ確認・拡充（0.5h）

`lib/mock/events.ts` を確認:
- `Event` インターフェースに `isFeatured: boolean` フィールドが存在するか確認
- `MOCK_EVENTS` に9件以上のデータがあるか確認
- 存在しない場合は追加（DESIGN.md § 2.2 の形状に従う）
- 各イベントに `isGroup`、`isOnline`、`isFeatured` フラグが設定されていること

### ステップ 2 — HeroBanner コンポーネント修正（1h）

`components/event-booking/HeroBanner.tsx`:

現在の実装を確認済み。以下を確認・修正:
- Props: `{ event: Event }` — 変更なし
- ヒーロータイトル: `event.title` を使用（現状OK）
- 価格: `event.price.toLocaleString()` を使用（現状OK）
- CTAリンク: `href={/events/${event.id}}` — 正しく設定されているか確認
- 右側チャート装飾: バー14本、グリーン/レッド交互（現状OK）
- 「おすすめイベント」バッジ: bg `rgba(236,72,153,0.25)`、text `#F9A8D4`、11px Medium

**確認事項:** Figma node `24012:87271` のヒーローバナー部分と照合し、視覚的に一致するか確認。

### ステップ 3 — EventCard コンポーネント修正（1h）

`components/event-booking/EventCard.tsx`:

現在の実装を確認済み。以下を確認・追加:
- サムネイルh=180pxであること（現状OK）
- グループバッジ: `event.isGroup` フラグで条件表示（現状OK）
- オンラインバッジ: `event.isOnline` フラグで条件表示（現状OK）
- カテゴリpill: bg `#EDE9FF`、text `#7C3AED`（現状OK）
- 星評価: `#FBBF24`（現状OK）
- 「詳細を見る」ボタン: `href` が `/events/${event.id}` になっているか確認

### ステップ 4 — イベント一覧ページ実装（3h）

`app/events/page.tsx` を実装:

```
レイアウト構造:
1. ナビバー（64px）
   - ロゴサークル（gradient #EC4899→#7C3AED）+ 「Hapaniss」
   - ナビリンク（セミナー・ワークショップ・勉強会・オンライン）
   - ユーザーアバター（36×36 circle、bg #7C3AED）

2. HeroBanner コンポーネント
   - isFeatured=true の最初のイベントを渡す

3. タブナビゲーション（52px）
   - activeTab state（useState）
   - タブ: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
   - アクティブ: color #7C3AED、3px purple underline

4. コンテンツエリア（grid-template-columns: 220px 1fr）
   4a. 左サイドバー（220px）
       - selectedCategories state（useState<string[]>）
       - カテゴリリスト（チェックボックス）
       - チェックボックスON: bg #7C3AED、white ✓

   4b. 右エリア
       - フィルタリングロジック:
         * selectedCategories が空 → 全件表示
         * selectedCategories が非空 → category が含まれるもの
         * activeTab が「すべてのイベント」以外 → tabに対応するcategoryのみ
       - 3列グリッド（gap:20px）
       - EventCard コンポーネント × N

5. ページネーション
   - currentPage state（useState、初期値:1）
   - 1ページあたり9件（ITEMS_PER_PAGE = 9）
   - 「前へ」「次へ」+ ページ番号ボタン
   - アクティブページ: bg #7C3AED、white
```

**ビジネスルール:**
- BR-04: タブとチェックボックスは独立したフィルタ（両方適用）
- 「カートに追加」はPhase 1では無効化（Q5）

### ステップ 5 — 動作確認（0.5h）

- [ ] 一覧が9枚表示される
- [ ] カテゴリチェックで絞り込みが機能する
- [ ] タブで絞り込みが機能する
- [ ] 「詳細を見る」クリックで `/events/:id` に遷移する
- [ ] ヒーローバナーCTAで `/events/:id` に遷移する
- [ ] ページネーションが機能する

---

## ACチェックリスト（SPEC.md より）

- [ ] イベント一覧ページが読み込まれ、カードのグリッドが表示される
- [ ] 各カードに: サムネイル・カテゴリバッジ・タイトル・開催日・星評価・参加費（¥）が表示される
- [ ] グループ対応イベントのカードに「グループ申し込み」バッジが表示される
- [ ] オンライン開催イベントのカードに「オンライン」タグが表示される
- [ ] 各カードに「詳細を見る」ボタン（パープル）があり、詳細ページへ遷移する
- [ ] 一覧下部にページネーションが表示される
- [ ] 左サイドバーにカテゴリのチェックボックスが表示される
- [ ] 複数カテゴリを同時に選択できる
- [ ] タブナビゲーションに「すべてのイベント」（デフォルト）＋カテゴリ別タブが表示される
- [ ] カテゴリ選択により表示カードが絞り込まれる（モック動作）
- [ ] ヒーローバナーに: 注目イベントのタイトル・キャッチコピー・価格・CTAボタンが表示される
- [ ] 背景はパープル〜インディゴのグラデーション
- [ ] CTAボタンをクリックするとそのイベントの詳細ページへ遷移する
