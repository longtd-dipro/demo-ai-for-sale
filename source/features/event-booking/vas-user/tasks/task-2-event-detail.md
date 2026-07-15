# タスク2 — イベント詳細

## 概要

- **対象画面:** VU_EVNT_002 — イベント詳細
- **Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-34415
- **見積り:** 6h
- **依存:** task-1（型定義 `EventDto` を共有）

---

## DEV 実装手順

### Step 1 — 型定義・APIサービス追加

**ファイル:** `src/types/event.ts`（task-1 で作成済み → 追記）

```typescript
export interface CurriculumItem {
  time: string;        // "13:00"
  title: string;
  description: string;
}

export interface EventDetailDto extends EventDto {
  description: string;
  instructorName: string;
  instructorTitle: string;
  instructorBio: string;
  instructorAvatarUrl: string | null;
  curriculum: CurriculumItem[];
  notes: string;       // 受講に関する注意事項
}
```

**ファイル:** `src/services/eventApi.ts`（追記）

```typescript
// 既存 getList に追加
getDetail: (id: string) =>
  apiClient.get<EventDetailDto>(`/api/events/${id}`),
```

使用エンドポイント（DESIGN.md ## 4. APIカタログより）:
- `GET /api/events/:id`
- レスポンス型: `EventDetailDto`
- エラー: 404 → 一覧へリダイレクト

### Step 2 — TanStack Query フック作成

**ファイル:** `src/hooks/useEventDetail.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { eventApi } from '../services/eventApi';

export const useEventDetail = (id: string) =>
  useQuery({
    queryKey: ['events', id],
    queryFn: () => eventApi.getDetail(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
```

注意: TanStack Query v5 object syntax 必須

### Step 3 — UIコンポーネント実装（Figma仕様に従う）

#### 3-1. DetailNavbar

**ファイル:** `src/components/events/DetailNavbar.tsx`

Figma仕様（design_spec.md Section 4.2より）:
- 高さ: 56px、背景 `#FFFFFF`、下ボーダー `1px solid #E5E7EB`
- 戻るリンク: "＜ セミナー詳細に戻る"、14px Regular `#7C3AED`、x=40
- 中央: イベント名（省略）13px Regular `#6B7280`
- 右: カートアイコン 36×36 円、背景 `#F5F3FF`

#### 3-2. EventHeaderCard

**ファイル:** `src/components/events/EventHeaderCard.tsx`

Figma仕様（design_spec.md Section 4.4より）:
- 背景 `#FFFFFF`、radius 12px、padding 24px
- グリッド: `200px 1fr`、gap 24px
- サムネイル: 200×160px、radius 8px、ダークグラデーション
- 有料バッジ: ピル 背景 `#FFF3E0`、テキスト `#D97706`、11px Bold
- タイトル: 24px Bold `#1E1B4B`
- 説明文: 13px Regular `#6B7280`、最大2行
- メタ行: 📅 日付 · ⏰ 時間 · 📍 会場 · 👥 定員（12px `#6B7280`、gap 24px）

```tsx
interface EventHeaderCardProps {
  event: EventDetailDto;
}
```

#### 3-3. InstructorCard

**ファイル:** `src/components/events/InstructorCard.tsx`

Figma仕様（design_spec.md Section 4.4 講師セクションより）:
- 背景 `#FFFFFF`、radius 12px、padding 20px 24px、mt 16px
- アバター: 72×72px 円、グラデーション `#4C1D95 → #6D28D9`、白イニシャル 24px Bold
- 氏名: 15px Bold `#1E1B4B`
- 肩書き: 12px Medium `#7C3AED`
- 経歴: 12px Regular `#6B7280`、最大3行

```tsx
interface InstructorCardProps {
  name: string;
  title: string;
  bio: string;
  avatarUrl: string | null;
}
```

#### 3-4. CurriculumSection

**ファイル:** `src/components/events/CurriculumSection.tsx`

Figma仕様（design_spec.md Section 4.4 カリキュラムより）:
- 背景 `#FFFFFF`、radius 12px、padding 24px、mt 16px
- ヘッダー: "カリキュラム／アジェンダ" 16px Bold `#1E1B4B`
- タイムライン各項目:
  - ドット: 12×12px 円 `#7C3AED`
  - 接続線: 2px `#DDD6FE`
  - 時刻: 12px Medium `#7C3AED`
  - タイトル: 13px SemiBold `#1E1B4B`（CSS `font-weight: 600`）
  - 説明: 11px Regular `#6B7280`

```tsx
interface CurriculumSectionProps {
  items: CurriculumItem[];
}
```

#### 3-5. NotesAccordion

**ファイル:** `src/components/events/NotesAccordion.tsx`

Figma仕様（design_spec.md Section 4.4 注意事項より）:
- 折りたたみ高さ: 56px、背景 `#FFFFFF`、radius 12px、padding 16px 24px、mt 16px
- ボーダー: `1px solid #E5E7EB`
- ラベル: "⚠ 受講に関する注意事項" 13px Medium `#374151` + "∨" 右側

```tsx
interface NotesAccordionProps {
  notes: string;
}
// useState で open/close を管理
```

#### 3-6. BookingSidebar（スティッキー）

**ファイル:** `src/components/events/BookingSidebar.tsx`

Figma仕様（design_spec.md Section 4.5より）:
- 幅: 340px、背景 `#FFFFFF`、radius 16px
- シャドウ: `0px 8px 32px rgba(109,40,217,0.12)`
- position: sticky、top: 24px
- タブ行（高さ 48px）: 背景 `#F5F3FF`、アクティブ `#7C3AED` 白テキスト 13px SemiBold
- ドロップダウン: h=40 背景 `#F7F5FF` ボーダー `#DDD6FE` radius 8px
- 参加数セレクター: − 36×36 `#EDE9FF` / + 36×36 `#7C3AED`、数量 20px Bold
- 価格: 28px Bold `#1E1B4B` + "/ 1名" 13px `#6B7280`
- 予約ボタン: 全幅 h=48 背景 `#7C3AED` 白 15px Bold radius 8px
- 満席時: ボタン disabled + "満席" テキスト
- セキュリティバッジ: "✅ 安全なオンライン決済を保証しています" 11px `#059669`

```tsx
interface BookingSidebarProps {
  event: EventDetailDto;
  onBookingClick: (quantity: number) => void;
}
// quantity の内部 state を管理
// quantity > availableSeats の場合、+ ボタンを disabled
```

#### 3-7. EventDetailPage（ページ組み立て）

**ファイル:** `src/pages/EventDetailPage.tsx`

```tsx
// useEventDetail(id) フックからデータ取得
// ページ背景: #EEEAF5（body または wrapper div）
// レイアウト: grid-template-columns: 1fr 340px、gap 40px、padding 32px 40px
// 404: "イベントが見つかりません" + 一覧に戻るリンク
// loading: スケルトン表示
// 予約ボタン押下: Redux bookingSlice に eventId + quantity をセット → /checkout へ遷移
```

実装チェック:
- [ ] `useEventDetail` フックから data / loading / error 状態をすべて表示
- [ ] Figma のカラートークン・スペーシングを正確に反映
- [ ] モックデータ禁止 — 実 API のみ使用
- [ ] 満席時のボタン disabled 確認
- [ ] アコーディオンの開閉動作確認
- [ ] 右サイドバーが sticky で追従すること

---

## QC テスト手順

### テスト観点（手動確認）

| # | テスト観点 | 確認手順 | 期待結果 |
|---|---|---|---|
| 1 | イベント詳細表示（正常系） | イベントカードの「詳細を見る」をクリック | EventHeaderCard + 講師 + カリキュラム + 注意事項 + 右サイドバーが表示される |
| 2 | 有料バッジ | 有料イベントの詳細を表示 | "有料" オレンジバッジがタイトル左上に表示される |
| 3 | カリキュラムタイムライン | 詳細ページを開く | 時刻・タイトル・説明が縦タイムライン形式で表示される |
| 4 | 注意事項アコーディオン | "受講に関する注意事項" の "∨" をクリック | 注意事項テキストが展開される / 再クリックで折りたたまれる |
| 5 | 参加数セレクター | サイドバーの + ボタンを複数回クリック | 数量が増加、価格が更新される |
| 6 | 残り席数チェック | availableSeats=0 のイベントを確認 | 予約ボタンが disabled になり "満席" が表示される |
| 7 | 予約ボタン遷移 | "今すぐ予約する" をクリック | `/checkout` へ遷移し、選択数量が引き継がれる |
| 8 | スティッキーサイドバー | ページをスクロール | 右サイドバーが画面上部に固定されたまま追従する |
| 9 | セキュリティバッジ | サイドバー下部を確認 | "✅ 安全なオンライン決済を保証しています" 緑テキストが表示される |
| 10 | 404ハンドリング | 存在しないIDで `/events/999` にアクセス | エラーメッセージ + "一覧に戻る" リンクが表示される |
| 11 | UI確認（Figma比較） | Figma と並べて目視確認 | ヘッダーカード・講師・カリキュラム・サイドバーのレイアウト・色が一致 |

### テストケース作成ガイド（QC向け）

**機能テスト:**
- AC-2 の各項目をそのままテストケースに変換
- グループ申し込みタブの切り替え動作
- 参加数の最大値（available_seats）超過時の + ボタン制御

**UIテスト:**
- design_spec.md Section 4 の仕様を Figma と照合
- ページ背景 `#EEEAF5`（薄いラベンダー）確認（dev tools）
- サイドバーシャドウ `rgba(109,40,217,0.12)` 確認

**エッジケース:**
- curriculum が 0 件: カリキュラムセクション非表示またはプレースホルダー表示
- instructorAvatarUrl が null: グラデーションイニシャルフォールバック表示

**非リグレッション:**
- task-1 で作成した Navbar / EventCard との整合性
- Redux bookingSlice への書き込みが正常に動作

---

## Definition of Done

- [ ] Step 1〜3 実装完了
- [ ] `npm run build` / `npm run lint` / `npm run type-check` パス
- [ ] localhost で実 API データが正しく表示される
- [ ] QC テスト手順の目視確認完了
- [ ] Actual Hour 記入: ___h
