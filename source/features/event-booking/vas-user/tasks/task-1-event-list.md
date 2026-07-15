# タスク1 — イベント一覧

## 概要

- **対象画面:** VU_EVNT_001 — イベント一覧
- **Figma:** https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24877-39863
- **見積り:** 6h
- **依存:** なし（最初のタスク）

---

## DEV 実装手順

### Step 1 — 型定義・APIサービス作成

**ファイル:** `src/types/event.ts`

```typescript
export interface CurriculumItem {
  time: string;
  title: string;
  description: string;
}

export interface EventDto {
  id: string;
  title: string;
  category: string;
  eventDate: string;       // "2024-03-15"
  startTime: string;       // "13:00"
  endTime: string;         // "17:00"
  venue: string;
  capacity: number;
  price: number;           // 円（税込）
  thumbnailUrl: string | null;
  isOnline: boolean;
  isGroupAvailable: boolean;
  rating: number;
  ratingCount: number;
  availableSeats: number;
  status: 'active' | 'sold_out' | 'cancelled';
}

export interface EventListResponse {
  items: EventDto[];
  total: number;
  page: number;
  limit: number;
}

export interface EventListParams {
  category?: string | string[];
  page?: number;
  limit?: number;
  is_online?: boolean;
  is_group?: boolean;
}
```

**ファイル:** `src/services/eventApi.ts`

```typescript
import apiClient from './apiClient';
import { EventListParams, EventListResponse } from '../types/event';

export const eventApi = {
  getList: (params: EventListParams) =>
    apiClient.get<EventListResponse>('/api/events', { params }),
};
```

使用エンドポイント（DESIGN.md ## 4. APIカタログより）:
- `GET /api/events` — クエリ: `?category&page&limit&is_online&is_group`
- レスポンス型: `{ items: EventDto[], total, page, limit }`
- Base URL: `VITE_API_URL` 環境変数（ハードコード禁止）

### Step 2 — TanStack Query フック作成

**ファイル:** `src/hooks/useEvents.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { eventApi } from '../services/eventApi';
import { EventListParams } from '../types/event';

export const useEvents = (params: EventListParams) =>
  useQuery({
    queryKey: ['events', params],
    queryFn: () => eventApi.getList(params),
    staleTime: 1000 * 60 * 5, // 5分キャッシュ
  });
```

注意: TanStack Query v5 object syntax 必須（v4 positional syntax 禁止）

### Step 3 — UIコンポーネント実装（Figma仕様に従う）

#### 3-1. Navbar

**ファイル:** `src/components/common/Navbar.tsx`

Figma仕様（design_spec.md Section 3.1より）:
- 高さ: 64px、背景: `#0B0118`、padding: `0 40px`
- ロゴ: 円 28×28 グラデーション `#EC4899 → #7C3AED`（斜め）+ "Hapaniss" 18px Bold 白
- ナビリンク: 14px Regular、`#C4B5E6`、gap 32px
- ユーザーアバター: 円 36×36、背景 `#7C3AED`、白イニシャル "U"

```tsx
// Tailwind + インラインスタイルの組み合わせでグラデーションを実現
// ナビリンク: セミナー / ワークショップ / 勉強会 / オンライン
```

#### 3-2. HeroBanner

**ファイル:** `src/components/events/HeroBanner.tsx`

Figma仕様（design_spec.md Section 3.2より）:
- 高さ: 288px
- 背景: `linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)`
- バッジ: ピル `rgba(236,72,153,0.25)` / テキスト `#F9A8D4` 11px Medium
- タイトル: 36px weight 900（CSS `font-weight: 900`）白
- CTAボタン: 背景 `#7C3AED`、白 14px Bold、h=44、radius=8、px=28

```tsx
interface HeroBannerProps {
  title: string;
  subtitle: string;
  price: number;
  onCtaClick: () => void;
}
```

#### 3-3. CategoryTabNav

**ファイル:** `src/components/events/CategoryTabNav.tsx`

Figma仕様（design_spec.md Section 3.3より）:
- 高さ: 52px、背景 `#FFFFFF`、下ボーダー `1px solid #E5E7EB`
- アクティブタブ: `#7C3AED`、14px SemiBold（CSS `font-weight: 600`）、下線 3px
- タブ間 gap: 40px
- タブ項目: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン

```tsx
interface CategoryTabNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}
```

#### 3-4. CategorySidebar

**ファイル:** `src/components/events/CategorySidebar.tsx`

Figma仕様（design_spec.md Section 3.5より）:
- 幅: 220px
- チェックボックス ON: 背景 `#7C3AED` + ✓ 白
- チェックボックス OFF: ボーダー 1.5px `#D1D5DB`
- カテゴリ: 投資 / マーケティング / リーダーシップ / アウトドア / 写真 / テクノロジー / ビジネス
- 件数表示: 12px `#9CA3AF` 右揃え

```tsx
interface CategorySidebarProps {
  categories: { name: string; count: number }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}
```

#### 3-5. EventCard

**ファイル:** `src/components/events/EventCard.tsx`

Figma仕様（design_spec.md Section 3.6より）:
- 幅 ≈356px、背景 `#FFFFFF`、radius 12px
- シャドウ: `0px 4px 16px rgba(0,0,0,0.08)`
- サムネイル: h=180px、カテゴリ別グラデーション（投資: `#1E1B4B → #312E81` など）
- バッジ: グループ申し込み（紫）/ オンライン（緑）ピル、サムネイル左上
- カテゴリバッジ: ピル `#EDE9FF` テキスト `#7C3AED` 11px
- タイトル: 14px SemiBold 最大2行
- 日付: 12px `#6B7280`
- 評価: 星 `#FBBF24` + 価格 `#7C3AED` 14px Bold
- 詳細ボタン: 全幅 h=36 背景 `#7C3AED` 白、padding 0 14px 14px 14px

```tsx
interface EventCardProps {
  event: EventDto;
  onDetailClick: (id: string) => void;
}
```

#### 3-6. Pagination

**ファイル:** `src/components/common/Pagination.tsx`

Figma仕様（design_spec.md Section 3.7より）:
- flex row 中央揃え、gap=8px、mt=40px mb=48px
- アクティブ: 背景 `#7C3AED`、白 14px Bold、36×36 radius 8px
- デフォルト: 白背景、ボーダー `#E5E7EB`

```tsx
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
```

#### 3-7. EventListPage（ページ組み立て）

**ファイル:** `src/pages/EventListPage.tsx`

```tsx
// useEvents フックからデータ取得
// URL query params で category / page を管理（useSearchParams）
// コンテンツレイアウト: grid-template-columns: 220px 1fr、gap 24px
// loading 状態: スケルトン表示（背景 #E5E7EB）
// error 状態: エラーメッセージ表示
// data 状態: EventGrid（3カラム、gap 20px）
```

実装チェック:
- [ ] `useEvents` フックから data / loading / error 状態をすべて表示
- [ ] Figma のカラートークン・スペーシングを正確に反映
- [ ] モックデータ禁止 — 実 API のみ使用
- [ ] カテゴリフィルタが URL クエリと同期
- [ ] ページネーションが `useEvents(page)` を再フェッチ

---

## QC テスト手順

### テスト観点（手動確認）

| # | テスト観点 | 確認手順 | 期待結果 |
|---|---|---|---|
| 1 | イベント一覧表示（正常系） | `/events` を開く | ヒーローバナー + カテゴリサイドバー + イベントカード（3カラム）が表示される |
| 2 | カテゴリフィルタ（正常系） | サイドバーの「投資」にチェック → 他カテゴリのチェックを外す | 投資カテゴリのイベントのみカードに表示される |
| 3 | タブフィルタ | タブナビ「セミナー」をクリック | セミナーイベントのみ表示される |
| 4 | ページネーション | 下部の「2」ページボタンをクリック | 次ページのイベントが読み込まれる、カレントページが強調表示 |
| 5 | 詳細遷移 | イベントカードの「詳細を見る」をクリック | `/events/:id` に遷移する |
| 6 | ヒーロー CTA | ヒーローの「今すぐ申し込む →」クリック | `/events/:id`（対応するイベント）に遷移する |
| 7 | グループバッジ表示 | グループ対応イベントのカード | "グループ申し込み" 紫ピルがサムネイル左上に表示される |
| 8 | オンラインバッジ | オンラインイベントのカード | "オンライン" 緑ピルが表示される |
| 9 | ローディング状態 | ネットワーク遅延（DevTools で Slow 3G 設定）| スケルトン UI が表示される |
| 10 | エラー状態 | API が 500 を返す（DevTools でブロック） | エラーメッセージが表示される |
| 11 | UI確認（Figma比較） | Figma と並べて目視確認 | ナビ・ヒーロー・カード・ページネーションのレイアウト・色・間隔が一致 |

### テストケース作成ガイド（QC向け）

**機能テスト:**
- AC-1 の各項目をそのままテストケースに変換
- カテゴリ複数選択（AND条件 / OR条件）の動作確認
- ページネーション: 最初/最後/中間ページで動作確認

**UIテスト:**
- design_spec.md Section 3 の仕様を Figma と照合
- ナビバー背景 `#0B0118`、ヒーローグラデーション確認（dev tools）
- イベントカードのシャドウ `rgba(0,0,0,0.08)` 適用確認

**エッジケース:**
- イベント件数が 0 件: 空状態 UI が表示されること
- カテゴリ全解除: 全イベントが表示されること
- ページ最大（末尾）での「次へ」ボタン非活性

**非リグレッション:**
- 既存ページへのナビゲーション（ルート衝突がないこと）
- グローバルスタイルへの影響がないこと

---

## Definition of Done

- [ ] Step 1〜3 実装完了
- [ ] `npm run build` / `npm run lint` / `npm run type-check` パス
- [ ] localhost で実 API データが正しく表示される
- [ ] QC テスト手順の目視確認完了
- [ ] Actual Hour 記入: ___h
