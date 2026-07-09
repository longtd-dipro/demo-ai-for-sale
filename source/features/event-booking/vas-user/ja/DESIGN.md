# DESIGN: Event Booking — vas-user（日本語版）

---

## 1. ユーザーフロー

<div style="display:flex;flex-direction:row;align-items:center;gap:16px;font-family:sans-serif;padding:24px 0;">
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">画面 1</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">イベント一覧</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">画面 2</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">イベント詳細</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events/:id</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">画面 3</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">チェックアウト</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/checkout</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #2da44e;background:#edfdf0;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">画面 4</div>
    <div style="font-size:13px;color:#2da44e;margin-top:4px">成功ポップアップ</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">overlay on /checkout</div>
  </div>
</div>

---

## 2. データモデル

### 2.1 TypeScript インターフェース

```typescript
// lib/mock/events.ts

export interface Instructor {
  name: string       // "田中 太郎"
  title: string      // "CFOコンサルタント / 元上場企業財務部長"
  bio: string        // 経歴テキスト（3行以内）
}

export interface CurriculumItem {
  time: string       // "13:00〜"
  title: string      // セッションタイトル
  desc: string       // 説明文
}

export interface Event {
  id: string                // "event-001"
  title: string             // イベントタイトル
  category: string          // "投資" | "マーケティング" | "リーダーシップ" | "アウトドア" | "写真" | "テクノロジー" | "ビジネス"
  date: string              // "2026-09-15"
  timeStart: string         // "13:00"
  timeEnd: string           // "17:00"
  duration: string          // "4時間"
  venue: string             // "東京ビジネスセンター"
  capacity: number          // 50
  price: number             // 80000
  rating: number            // 1–5
  isGroup: boolean          // グループ申し込み対応フラグ
  isOnline: boolean         // オンライン開催フラグ
  isFeatured: boolean       // ヒーローバナー表示フラグ
  gradientStart: string     // "#1E1B4B"
  gradientEnd: string       // "#312E81"
  instructor: Instructor
  curriculum: CurriculumItem[]  // 空配列の場合はデフォルト4アイテムを使用
}

// store/bookingSlice.ts

export interface Participant {
  name: string
  email: string
  phone: string
  company: string
  role: string
}

export interface BookingState {
  selectedEvent: Event | null
  quantity: number                    // 初期値: 1、範囲: 1–50
  registrationType: 'individual' | 'group'
  paymentTiming: 'now' | 'later'
  purchaseType: 'gift' | 'bundle'
  participants: Participant[]         // 初期値: [{ name:'', email:'', phone:'', company:'', role:'' }]
  showSuccessPopup: boolean
}
```

### 2.2 モックデータ形状

```typescript
// MOCK_EVENTS — 9件以上（ページネーション表示用）
const MOCK_EVENTS: Event[] = [
  {
    id: 'event-001',
    title: '上場者向け投資戦略セミナー',
    category: '投資',
    date: '2026-09-15',
    timeStart: '13:00',
    timeEnd: '17:00',
    duration: '4時間',
    venue: '東京ビジネスセンター',
    capacity: 50,
    price: 80000,
    rating: 4,
    isGroup: true,
    isOnline: false,
    isFeatured: true,
    gradientStart: '#1E1B4B',
    gradientEnd: '#312E81',
    instructor: { name: '田中 太郎', title: 'CFOコンサルタント', bio: '元上場企業財務部長。15年の投資経験を持つ。' },
    curriculum: [],
  },
  // ... 8件以上追加
]
```

---

## 3. コンポーネントツリー

```
app/
├── events/
│   └── page.tsx                    ← 画面1: イベント一覧ページ（ルートコンポーネント）
│       ├── components/event-booking/HeroBanner.tsx       Props: { event: Event }
│       ├── [タブナビゲーション — inline]                 State: activeTab (useState)
│       ├── [左サイドバー — inline]                       State: selectedCategories (useState)
│       ├── components/event-booking/EventCard.tsx × N    Props: { event: Event }
│       └── [ページネーション — inline]                   State: currentPage (useState)
│
├── events/[id]/
│   └── page.tsx                    ← 画面2: イベント詳細ページ
│       ├── [EventHeader — inline]
│       ├── [InstructorSection — inline]
│       ├── [CurriculumTimeline — inline]
│       ├── [NotesAccordion — inline]     State: notesOpen (useState)
│       └── [RightSidebar sticky — inline]
│           └── components/event-booking/QuantitySelector.tsx  Props: { value: number; onChange: (n: number) => void }
│
├── checkout/
│   └── page.tsx                    ← 画面3: チェックアウトページ
│       ├── [StepIndicator — inline]
│       ├── [Section① LoginInfo — inline]
│       ├── [Section② PaymentTiming — inline]
│       ├── [OrderSummary — inline]
│       ├── [GroupInfoAccordion — inline]  State: groupOpen (useState)
│       ├── [PurchaseType — inline]
│       ├── components/event-booking/QuantitySelector.tsx
│       ├── [ParticipantForm — inline]
│       ├── [Section③ SeatPicker — inline]
│       ├── [TotalDiscountRow — inline]
│       ├── [PaymentMethod — inline]       State: ccTab (useState)
│       ├── [RightStickyPanel — inline]
│       └── components/event-booking/SuccessPopup.tsx    Props: { event: Event; quantity: number; onClose: () => void }
│
store/
├── index.ts                        ← Redux store設定
└── bookingSlice.ts                 ← BookingState管理（RTK slice）
│
lib/
└── mock/
    └── events.ts                   ← Event型定義 + MOCK_EVENTS配列
│
components/event-booking/
├── HeroBanner.tsx                  ← ヒーローバナー
├── EventCard.tsx                   ← イベントカード
├── QuantitySelector.tsx            ← − / ＋ 数量セレクター
└── SuccessPopup.tsx                ← 成功モーダル
```

---

## 4. 画面別スペック

### 画面1 — イベント一覧 (`/events`)

**Figma node:** `24012:87271`

**レイアウト:**
- キャンバス幅: 1440px、コンテンツmax-width: 1360px（左右padding: 40px）
- ナビバー: 高さ64px、bg `#0B0118`
- ヒーローバナー: 高さ288px、bg `linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)`
- タブナビゲーション: 高さ52px、bg `#FFFFFF`、border-bottom `1px solid #E5E7EB`
- コンテンツエリア: `grid-template-columns: 220px 1fr`、gap: 24px、padding: `24px 40px`

**ナビバー要素:**
| 要素 | スペック |
|---|---|
| ロゴサークル | 28×28px、グラデーション `#EC4899→#7C3AED`（対角）|
| ロゴテキスト「Hapaniss」| 18px Bold、white |
| ナビリンク | 14px Regular、`#C4B5E6`、gap: 32px |
| ナビ項目 | セミナー・ワークショップ・勉強会・オンライン |
| ユーザーアバター | 36×36px circle、bg `#7C3AED`、white「U」 |

**ヒーローバナー要素:**
| 要素 | スペック |
|---|---|
| 「おすすめイベント」バッジ | pill、bg `rgba(236,72,153,0.25)`、text `#F9A8D4`、11px Medium |
| タイトル | 36px Black（weight:900）、white |
| サブタイトル | 15px Regular、`#C4B5E6` |
| 価格 | 15px SemiBold、`#F9A8D4` |
| CTAボタン | bg `#7C3AED`、white 14px Bold、h=44、radius=8、px=28 |
| 右側チャート装飾 | 480×240px、bg `rgba(255,255,255,0.06)`、radius:12px、グリーン/レッドバー |

**タブナビゲーション:**
- アクティブタブ: color `#7C3AED`、14px SemiBold、3px purple underline
- デフォルトタブ: color `#6B7280`、14px Regular
- タブ項目: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
- タブ間gap: 40px

**左サイドバー（幅220px）:**
| 要素 | スペック |
|---|---|
| ヘッダー「カテゴリ」| 14px Bold、`#1E1B4B` |
| 仕切り線 | 1px `#E5E7EB`、mt:8 mb:16 |
| チェックボックス | 16×16、radius:4px。アクティブ: bg `#7C3AED` + ✓ white |
| カテゴリラベル | 13px Regular、`#374151`、ml:10 |
| 件数表示「(24)」| 12px Regular、`#9CA3AF`、右寄せ |
| カテゴリ | 投資・マーケティング・リーダーシップ・アウトドア・写真・テクノロジー・ビジネス |

**イベントカード（3列グリッド）:**
| 要素 | スペック |
|---|---|
| カード幅 | `calc((100% - 40px) / 3)` ≈ 356px |
| bg | `#FFFFFF`、radius:12px、shadow: `0 4px 16px rgba(0,0,0,0.08)` |
| サムネイル | h=180px、カテゴリ別グラデーション |
| グループバッジ | bg `rgba(109,40,217,0.88)`、white、11px Medium、top-left |
| オンラインバッジ | bg `rgba(5,150,105,0.88)`、white、11px Medium |
| カテゴリpill | bg `#EDE9FF`、text `#7C3AED`、11px Medium |
| タイトル | 14px SemiBold、`#1E1B4B`、2行上限 |
| 日付 | 12px Regular、`#6B7280` |
| 星評価 | `#FBBF24` |
| 価格 | 14px Bold、`#7C3AED` |
| 「詳細を見る」ボタン | full width、h=36、bg `#7C3AED`、white |

**ページネーション:**
- アクティブページ: bg `#7C3AED`、white、14px Bold
- デフォルト: bg white、border `#E5E7EB`、text `#6B7280`
- サイズ: 36×36px、radius:8px、gap:8px

---

### 画面2 — イベント詳細 (`/events/:id`)

**Figma node:** `24012:88096`

**レイアウト:**
- bg: `#EEEAF5`
- トップナビ: 高さ56px、bg `#FFFFFF`、border-bottom `1px solid #E5E7EB`
- メインレイアウト: `grid-template-columns: 1fr 340px`、gap:40px、padding: `32px 40px`

**トップナビ要素:**
| 要素 | スペック |
|---|---|
| 戻るリンク | 「＜ セミナー詳細に戻る」14px Regular、`#7C3AED` |
| ページタイトル | イベント名（省略）13px Regular、`#6B7280`、中央 |
| カートアイコン | 36×36 circle、bg `#F5F3FF` |

**左カラム — イベントヘッダーカード:**
```
bg: #FFFFFF、radius:12px、padding:24px
shadow: 0 2px 12px rgba(0,0,0,0.06)
grid-template-columns: 200px 1fr、gap:24px
```
| 要素 | スペック |
|---|---|
| サムネイル | 200×160px、radius:8px、カテゴリグラデーション |
| 「有料」バッジ | bg `#FFF3E0`、text `#D97706`、11px Bold |
| タイトル（h1） | 24px Bold、`#1E1B4B` |
| 説明文 | 13px Regular、`#6B7280`、最大2行 |
| メタ情報 | 12px Regular、`#6B7280`、flex row gap:24px |
| メタ項目 | 📅日付 ・⏰時間（所要時間） ・📍会場 ・👥定員 |

**左カラム — 講師セクション:**
```
bg: #FFFFFF、radius:12px、padding: 20px 24px、mt:16px
display:flex、gap:16px
```
| 要素 | スペック |
|---|---|
| 写真（プレースホルダー） | 72×72px circle、gradient `#4C1D95→#6D28D9`、白イニシャル24px Bold |
| 氏名 | 15px Bold、`#1E1B4B` |
| 肩書き | 12px Medium、`#7C3AED` |
| 経歴 | 12px Regular、`#6B7280`、3行以内 |

**左カラム — カリキュラムセクション:**
```
bg: #FFFFFF、radius:12px、padding:24px、mt:16px
```
- ヘッダー: 「カリキュラム／アジェンダ」16px Bold、`#1E1B4B`
- タイムラインアイテム（4件）: `grid-template-columns: 24px 80px 1fr`、gap:12px
  - ドット: 12×12px circle、`#7C3AED`
  - コネクターライン: 2px、`#DDD6FE`
  - 時刻: 12px Medium、`#7C3AED`
  - タイトル: 13px SemiBold、`#1E1B4B`
  - 説明: 11px Regular、`#6B7280`

**左カラム — 注意事項アコーディオン:**
```
bg: #FFFFFF、radius:12px、border: 1px solid #E5E7EB
デフォルト: 閉じた状態（h=56px）
```
- ラベル: 「⚠ 受講に関する注意事項」13px Medium、`#374151`
- 矢印: 「∨」右寄せ、`#9CA3AF`

**右サイドバー（スティッキー、幅340px）:**
```
bg: #FFFFFF、radius:16px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky、top:24px
```
| 要素 | スペック |
|---|---|
| タブ行 | bg `#F5F3FF`、h=48px、grid 1fr 1fr |
| アクティブタブ | bg `#7C3AED`、text white、13px SemiBold |
| 非アクティブタブ | transparent、text `#7C3AED` |
| ドロップダウン | h=40、bg `#F7F5FF`、border `#DDD6FE`、radius:8px |
| 「参加人数」ラベル | 12px Medium、`#6B7280` |
| 数量行 | −ボタン（36×36、bg `#EDE9FF`）+ 数字（20px Bold）+ ＋ボタン（36×36、bg `#7C3AED`） |
| 価格 | 28px Bold、`#1E1B4B` |
| 「/ 1名」 | 13px Regular、`#6B7280` |
| 「カートに追加」| full width、h=44、bg white、border `#7C3AED`、text `#7C3AED`（Phase 1: 無効化） |
| 「今すぐ予約する」| full width、h=48、bg `#7C3AED`、white 15px Bold、radius:8px |
| セキュリティバッジ | 「✅ 安全なオンライン決済...」11px Regular、`#059669` |
| サブリンク | 11px Regular、`#7C3AED`、中央揃え |

---

### 画面3 — チェックアウト (`/checkout`)

**Figma node:** `24012:88302`

**レイアウト:**
- bg: `#EEEAF5`
- ヘッダー: 高さ60px、bg `#FFFFFF`、border-bottom `1px solid #E5E7EB`
- ステップインジケーター: bg `#FFFFFF`、border-bottom `1px solid #F3F4F6`
- メインレイアウト: `grid-template-columns: 1fr 340px`、gap:24px、padding: `24px 40px`

**ヘッダー要素:**
| 要素 | スペック |
|---|---|
| 戻るボタン | 「＜ 戻る」14px Medium、`#7C3AED` |
| 「CHECKOUT」 | 18px Bold、`#1E1B4B`、absolute中央 |
| アイコン | 🛒 👤、右側 |

**ステップインジケーター:**
- アクティブ: circle 28×28 bg `#7C3AED` white text + ラベル 13px SemiBold `#7C3AED`
- 非アクティブ: circle bg `#E5E7EB` text `#9CA3AF` + ラベル 13px Regular `#9CA3AF`
- コネクター: 48px、2px、`#E5E7EB`
- ステップ: ① ログイン情報・② 決済区分・③ 座席選択

**セクションカードパターン:**
```
bg: #FFFFFF、radius:12px、padding: 20px 24px
shadow: 0 2px 8px rgba(0,0,0,0.05)、mb:12px
```

**セクション① ログイン情報:**
- ユーザー行: bg `#F7F5FF`、radius:8px、h=44px、padding: 12px 16px
- 内容: 氏名（13px Medium）+ 「✓ 確認済み」（green pill）+ 「変更する」リンク（right）

**セクション② 決済区分:**
- ラジオ水平配置: 「今すぐ払う」（デフォルト選択）/ 「後で払う」
- ラジオ: 18×18、border `#7C3AED`、filled `#7C3AED` + white dot

**お申し込み内容:**
- イベントサムネイル（60×60、グラデーション）+ タイトル 13px Bold + 日付 12px gray

**グループ情報（アコーディオン）:**
- bg `#F0FDF4`、text `#065F46`、13px Medium

**申し込みタイプ:**
- 2択ボタン（全幅）: h=52、radius:10px
  - 非選択: border `#E5E7EB`、bg white
  - 選択済み: border 2px `#7C3AED`、bg `#F5F3FF`、text `#7C3AED`

**購入数:**
- −ボタン: 40×40、bg `#EDE9FF`、text `#7C3AED`
- 数字: 24px Bold、`#1E1B4B`
- ＋ボタン: 40×40、bg `#7C3AED`、white
- 案内: 「最小1名 / 最大50名 / 残り47名」11px Regular、`#9CA3AF`

**参加者情報（テーブル）:**
| カラム | 幅 |
|---|---|
| 参加者名 | 160px |
| メール | 180px |
| 電話番号 | 130px |
| 会社名 | 130px |
| 役職 | 120px |
- フィールド: h=36、bg `#F9FAFB`、border `#E5E7EB`、radius:6px、12px Regular
- 「＋ 参加者を追加」: 13px Regular、`#7C3AED`

**セクション③ 座席選択:**
- 警告バナー: bg `#FFFBEB`、text `#D97706`、11px、radius:6px、padding: 8px 12px
- 販売区分（3択）: h=40、radius:8px。アクティブ: border `#7C3AED`、bg `#F5F3FF`
  - 一般に販売 / 個別に申し込む / まとめて申し込む
- ホールマップ: h=140、bg `linear-gradient(135deg, #7C3AED, #4C1D95)`、radius:12px
  - 「メインホール」18px Bold white（中央）
  - 「← ステージ →」12px rgba(255,255,255,0.7)
- カレンダーシートピッカー: bg `#F7F5FF`、radius:10px、padding:16px
  - 7列（月〜日）× 2行グリッド
  - 空席: bg `#7C3AED`、text white、「A-11」10px
  - 予約済: bg `#EDE9FF`、text `#9CA3AF`、「予約済」10px

**合計・割引行:**
- 合計: 26px Bold、`#1E1B4B`
- 「ディスカウントコードを追加 ＋」: 12px Regular、`#7C3AED`

**支払い方法:**
- タブ: 「💳 クレジットカード」/ 「🏦 銀行振込」
- アクティブ: bg `#F5F3FF`、border-bottom 2px `#7C3AED`、text `#7C3AED`
- カード入力フォーム（クレジット選択時）:
  - カード番号（全幅）: h=44、placeholder「0000 0000 0000 0000」
  - 3列: 有効期限「MM / YY」/ CVV / カード名義
  - フィールド共通: bg `#F9FAFB`、border `#E5E7EB`、radius:8px

**右スティッキーパネル（幅340px）:**
```
bg: #FFFFFF、radius:16px、padding:24px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky、top:24px
```
| 要素 | スペック |
|---|---|
| ヘッダー「ご注文内容」| 15px Bold、`#1E1B4B` |
| 小計行 | label 13px `#6B7280` + value 13px Medium `#1E1B4B` |
| 割引行 | 同パターン、値「−¥0」|
| 仕切り | 1px `#E5E7EB`、my:12 |
| 「合計金額」 | 13px Regular、`#6B7280` |
| 合計額 | 24px Bold、`#DC2626`（赤）|
| 割引コード入力 | h=40、bg `#F7F5FF`、border `#DDD6FE`、radius:8px |
| 「注文を確定する」| full width、h=52、bg `#7C3AED`、white 15px Bold、radius:10px |
| サブリンク | 11px Regular、`#7C3AED`、中央 |
| 警告文 | 「⚠ 返金・キャンセルポリシー...」10px `#D97706`、bg `#FFFBEB`、radius:6px |

---

### 画面4 — 成功ポップアップ（チェックアウト上のオーバーレイ）

**Figma node:** `24012:88829`

**オーバーレイ:**
```
position: fixed、inset:0、z-index:100
bg: rgba(30,27,75,0.55)
```

**モーダル:**
```
width: 480px
bg: #FFFFFF
radius: 20px
padding: 40px
shadow: 0 24px 64px rgba(30,27,75,0.28)
position: 中央（fixed + flexbox）
```
| 要素 | スペック |
|---|---|
| 上部グラデーションストリップ | h=6px、bg `linear-gradient(to right, #EC4899, #7C3AED)` |
| チェックサークル | 80×80px、bg `linear-gradient(135deg, #EC4899, #7C3AED)`、white「✓」36px Bold |
| 「ご予約が完了しました！」| 22px Bold、`#1E1B4B`、中央、mt:20 |
| サブメッセージ | 13px Regular、`#6B7280`、中央、mt:8 |
| イベントタグ | bg `#F5F3FF`、radius:10px、h=44、padding: 0 16px、12px Medium `#4C1D95` |
| 「一覧に戻る」ボタン | full width、h=52、bg `linear-gradient(to right, #7C3AED, #4C1D95)`、white 16px Bold、radius:12px |
| 閉じる「×」| 28×28 circle、bg `#F3F4F6`、text `#9CA3AF`、absolute top-right |

---

## 5. デザイントークン

### カラー
| トークン | HEX | 用途 |
|---|---|---|
| `purple-400` | `#7C3AED` | プライマリCTA、アクティブ状態、価格 |
| `purple-900` | `#1E1B4B` | ページタイトル、本文（濃）|
| `purple-50` | `#F5F3FF` | カードホバー、ライトアクセント |
| `purple-100` | `#EDE9FF` | カテゴリバッジ背景 |
| `pink-400` | `#EC4899` | ロゴアクセント、グラデーション |
| `bg-page` | `#EEEAF5` | ページ背景 |
| `bg-navbar` | `#0B0118` | ナビバー背景 |
| `red-price` | `#DC2626` | チェックアウト合計金額 |
| `text-secondary` | `#6B7280` | メタ情報、説明文 |
| `border-light` | `#E5E7EB` | 仕切り、inputボーダー |
| `green-success` | `#059669` | セキュリティバッジ、成功状態 |
| `orange-warning` | `#D97706` | 警告文、有料バッジ |
| `star-yellow` | `#FBBF24` | 星評価 |

### タイポグラフィ
| スタイル | Font | Weight | Size | LineHeight |
|---|---|---|---|---|
| ヒーロータイトル | Noto Sans JP | 900 | 36px | 44px |
| ページタイトル | Noto Sans JP | 700 | 24px | 32px |
| セクションタイトル | Noto Sans JP | 700 | 18px | 28px |
| カードタイトル | Noto Sans JP | 600 | 14px | 22px |
| ボディデフォルト | Noto Sans JP | 400 | 14px | 22px |
| ラベル | Noto Sans JP | 500 | 13px | 20px |
| 価格（大）| Noto Sans JP | 700 | 28px | 36px |
| バッジ | Noto Sans JP | 500 | 11px | — |

### ボーダー半径
| 要素 | 半径 |
|---|---|
| カード | 12px |
| プライマリボタン | 8px |
| バッジ / pill | 9999px |
| Inputフィールド | 8px |
| モーダルポップアップ | 20px |
| サイドバーパネル | 16px |

---

## 6. ビジネスルール

| ルール | 実装内容 |
|---|---|
| **BR-01** 参加人数 | min=1、max=50。bookingSlice.setQuantity()でclamp |
| **BR-02** 残席表示 | 固定値「残り47名」（Phase 1 mock）|
| **BR-03** 料金計算 | `total = event.price * quantity`（bookingSlice内で計算） |
| **BR-04** 個人/グループタブ | UIの表示変更のみ。どちらも同じ/checkoutへ |
| **BR-05** 支払いタイミング | 「今すぐ払う」= カードフォーム表示。「後で払う」= Phase 1 mock |
| **BR-06** 決済委託 | Phase 1: カード情報フォームはUI表示のみ。送信なし |
| **BR-07** 座席選択スコープ | ⚠ 警告テキストのみ表示。選択はUIのみ（モック） |
| **BR-08** 成功ポップアップ | 「注文を確定する」クリック → bookingSlice.confirmOrder() → showSuccessPopup=true |
| **BR-09** キャンセルポリシー | プレースホルダーテキスト（TBD） |
| **BR-10** 参加者フォーム行 | participants.length分のrows。addParticipant()で追加 |

---

## 7. APIカタログ

> **Phase 1 スコープ**: すべてのデータはモック。外部API呼び出しなし。

| #  | エンドポイント | メソッド | フェーズ | 備考 |
|---|---|---|---|---|
| 1 | — | — | Phase 2 | イベント一覧取得 `GET /api/events` |
| 2 | — | — | Phase 2 | イベント詳細取得 `GET /api/events/:id` |
| 3 | — | — | Phase 2 | 予約確定 `POST /api/bookings` |
| 4 | — | — | Phase 2 | 割引コード検証 `POST /api/discounts/validate` |

**Phase 1 では以下のモックで代替:**
- `lib/mock/events.ts` → `MOCK_EVENTS: Event[]`
- Redux bookingSlice → クライアント側状態管理
- `confirmOrder()` → `showSuccessPopup = true`（エラー処理なし）

---

## 8. 非回帰リスク

| 既存機能 | ファイル | リスク |
|---|---|---|
| bookingSlice の既存state | `store/bookingSlice.ts` | 新フィールド追加時に既存のreducerが壊れる可能性 |
| EventCard の dispatch | `components/event-booking/EventCard.tsx` | `setSelectedEvent` action への依存 |
| EventDetailPage の useEffect | `app/events/[id]/page.tsx` | `id` パラメータ変更時の副作用 |
| CheckoutPage の totalの計算 | `app/checkout/page.tsx` | `quantity` / `price` が null のときのゼロ除算 |
| SuccessPopup の onClose | `components/event-booking/SuccessPopup.tsx` | `resetBooking()` が他のstate（participants等）をクリアする |
