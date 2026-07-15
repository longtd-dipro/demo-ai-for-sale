# Design Spec — Event Booking UI

> **Purpose:** Visual specification for the Designer agent to recreate in Figma.  
> Read alongside `SPEC.md` (business requirements).  
> All measurements in px. All colors in HEX. Font: **Noto Sans JP** throughout.

---

## 1. Design Tokens

### 1.1 Color Palette

| Token | Hex | Usage |
|---|---|---|
| `purple-900` | `#1E1B4B` | Page titles, body text dark |
| `purple-700` | `#3730A3` | Secondary headings |
| `purple-600` | `#4F46E5` | Hover states |
| `purple-500` | `#6D28D9` | Primary CTA background |
| `purple-400` | `#7C3AED` | Buttons, active tab underline, price text |
| `purple-300` | `#8B5CF6` | Secondary buttons hover |
| `purple-100` | `#EDE9FF` | Category badge background, tab bg |
| `purple-50` | `#F5F3FF` | Card hover, light accent |
| `pink-500` | `#DB2777` | Logo accent, hero badge text |
| `pink-400` | `#EC4899` | Hero price text, gradient start |
| `bg-page` | `#EEEAF5` | Page background (content area) |
| `bg-navbar` | `#0B0118` | Navbar background |
| `bg-hero-start` | `#1A0A3D` | Hero gradient start (left) |
| `bg-hero-end` | `#050210` | Hero gradient end (right) |
| `bg-card` | `#FFFFFF` | Card / panel background |
| `bg-input` | `#F7F5FF` | Input field background |
| `text-primary` | `#1E1B4B` | Main body text |
| `text-secondary` | `#6B7280` | Meta, descriptions, labels |
| `text-disabled` | `#9CA3AF` | Placeholder, disabled |
| `text-white` | `#FFFFFF` | Text on dark/colored backgrounds |
| `border-light` | `#E5E7EB` | Dividers, input borders |
| `border-purple` | `#DDD6FE` | Purple-toned borders |
| `orange-badge-bg` | `#FFF3E0` | 有料 badge background |
| `orange-badge-text` | `#D97706` | 有料 badge text |
| `green-online` | `#059669` | Online badge background |
| `star-yellow` | `#FBBF24` | Star rating color |
| `red-price` | `#DC2626` | Total price in checkout panel |
| `shadow-card` | `rgba(0,0,0,0.08)` | Card drop shadow |
| `shadow-panel` | `rgba(109,40,217,0.12)` | Sidebar panel shadow |

### 1.2 Typography

| Style | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| Hero title | Noto Sans JP | 900 (Black) | 36px | 44px |
| Hero subtitle | Noto Sans JP | 400 | 15px | 24px |
| Page title | Noto Sans JP | 700 | 24px | 32px |
| Section title | Noto Sans JP | 700 | 18px | 28px |
| Card title | Noto Sans JP | 600 | 14px | 22px |
| Body default | Noto Sans JP | 400 | 14px | 22px |
| Body small | Noto Sans JP | 400 | 12px | 18px |
| Label | Noto Sans JP | 500 | 13px | 20px |
| Price large | Noto Sans JP | 700 | 28px | 36px |
| Price card | Noto Sans JP | 700 | 14px | 20px |
| Button primary | Noto Sans JP | 700 | 15px | — |
| Button secondary | Noto Sans JP | 600 | 14px | — |
| Badge | Noto Sans JP | 500 | 11px | — |
| Nav link | Noto Sans JP | 400 | 14px | — |

### 1.3 Spacing

```
4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64px
```

### 1.4 Border Radius

| Element | Radius |
|---|---|
| Card | 12px |
| Button primary | 8px |
| Badge / pill | 9999px |
| Input field | 8px |
| Modal popup | 20px |
| Sidebar panel | 16px |
| Image thumbnail (top corners only) | 12px |

### 1.5 Shadows

```
Card:    0px 4px 16px rgba(0,0,0,0.08)
Panel:   0px 8px 32px rgba(109,40,217,0.12)
Popup:   0px 24px 64px rgba(30,27,75,0.28)
```

---

## 2. Layout Grid

- Canvas width: **1440px**
- Content max-width: **1360px** (centered, 40px padding each side)
- Column gap (cards): **20px**

---

## 3. Screen 1 — Event List (`/events`)

### 3.1 Navbar — height: 64px

```
bg: #0B0118
padding: 0 40px
layout: flex row, align-center, justify-between
```

| Element | Spec |
|---|---|
| Logo mark | Circle 28×28px, gradient fill: #EC4899 → #7C3AED (diagonal) |
| Logo text "Hapaniss" | 18px Bold, white, x=76 |
| Nav links | 14px Regular, color #C4B5E6, gap 32px, centered vertically |
| Nav items | セミナー · ワークショップ · 勉強会 · オンライン |
| User avatar | Circle 36×36, bg #7C3AED, white initial "U", right side |

### 3.2 Hero Banner — height: 288px

```
bg: linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)
padding-left: 80px
```

| Element | Spec |
|---|---|
| "おすすめイベント" badge | Pill, bg rgba(236,72,153,0.25), text #F9A8D4, font 11px Medium |
| Hero title | "上場者向け投資戦略" — 36px Black, white, y=88 from hero top |
| Hero subtitle | "株式投資の基礎から実践まで、プロが徹底解説" — 15px Regular, color #C4B5E6 |
| Price label | "今すぐ ¥5,000" — 15px SemiBold, color #F9A8D4 (pink-300) |
| CTA button | "今すぐ申し込む →", bg #7C3AED, white text 14px Bold, h=44, radius=8, px=28 |
| Right decoration | Candlestick chart area: x=860, w=500, h=240, dark overlay bg, green/red bar charts + white line graph |

**Chart decoration spec (right side of hero):**
- Dark semi-transparent container: bg rgba(255,255,255,0.06), radius 12px
- 12–14 vertical bars alternating green (#22C55E opacity 0.8) and red (#EF4444 opacity 0.8), width 18px each, gap 28px
- White line graph overlay connecting bar peaks, stroke 2px, opacity 0.4

### 3.3 Tab Navigation — height: 52px

```
bg: #FFFFFF
border-bottom: 1px solid #E5E7EB
padding-left: 40px
```

| Tab | State | Style |
|---|---|---|
| すべてのイベント | Active | color #7C3AED, 14px SemiBold, purple underline 3px radius 2px |
| セミナー | Default | color #6B7280, 14px Regular |
| ワークショップ | Default | same |
| 勉強会 | Default | same |
| オンライン | Default | same |

Tab gap: 40px between each

### 3.4 Content Layout — below tab bar

```
padding: 24px 40px
display: grid
grid-template-columns: 220px 1fr
gap: 24px
```

### 3.5 Left Sidebar — width: 220px

```
bg: transparent (no card background, just flat list)
```

| Element | Spec |
|---|---|
| Header "カテゴリ" | 14px Bold, color #1E1B4B |
| Divider | 1px, color #E5E7EB, mt=8 mb=16 |
| Checkbox item | h=36px, checkbox 16×16 radius 4px |
| Checkbox active | bg #7C3AED (filled purple) with ✓ white |
| Checkbox inactive | border 1.5px #D1D5DB, bg white |
| Category label | 13px Regular, color #374151, ml=10 |
| Count "(24)" | 12px Regular, color #9CA3AF, right-aligned |

Categories: 投資 · マーケティング · リーダーシップ · アウトドア · 写真 · テクノロジー · ビジネス

### 3.6 Event Card — 3 columns

```
width: calc((100% - 40px) / 3)  ≈ 356px
height: auto (~300px)
bg: #FFFFFF
radius: 12px
shadow: 0px 4px 16px rgba(0,0,0,0.08)
```

**Card anatomy (top to bottom):**

```
┌─────────────────────────────────────┐
│  [Photo thumbnail]  h=180px         │  ← gradient placeholder or real photo
│  [Badge overlay: グループ申し込み]   │  ← top-left, pill purple bg
│  [Badge overlay: オンライン]         │  ← top-left (if online), green bg
├─────────────────────────────────────┤
│  [Category badge]  mt=12            │  ← pill #EDE9FF, text #7C3AED 11px
│  [Event title]  mt=8                │  ← 14px SemiBold, 2 lines max, #1E1B4B
│  [Date row] mt=8                    │  ← 📅 icon + date, 12px, #6B7280
│  [Stars ★★★★☆]  [Price ¥XX,XXX]  │  ← stars #FBBF24, price #7C3AED 14px Bold
│  [詳細を見る button]  mt=12          │  ← full width, bg #7C3AED, white, h=36
└─────────────────────────────────────┘
padding: 0 14px 14px 14px
```

**Photo placeholder colors per category:**

| Category | Gradient (top→bottom) |
|---|---|
| 投資 | `#1E1B4B` → `#312E81` with candlestick chart overlay (white lines 20% opacity) |
| マーケティング | `#0C4A6E` → `#0E7490` |
| リーダーシップ | `#1F2937` → `#374151` with subtle abstract pattern |
| アウトドア | `#14532D` → `#166534` |
| 写真 | `#1C1917` → `#292524` |
| テクノロジー | `#0F172A` → `#1E3A5F` |
| ビジネス | `#27272A` → `#3F3F46` |

**Badge pills on photo:**
- グループ申し込み: bg rgba(109,40,217,0.85), text white, 11px Medium, px=10 py=4
- オンライン: bg rgba(5,150,105,0.85), text white, 11px Medium, px=10 py=4

### 3.7 Pagination — below cards

```
layout: flex row, centered, gap=8px
mt: 40px mb: 48px
```

| Element | Active | Default |
|---|---|---|
| Page button | bg #7C3AED, text white, 14px Bold | bg white, border #E5E7EB, text #6B7280 |
| Size | 36×36px, radius 8px | same |

---

## 4. Screen 2 — Event Detail (`/events/:id`)

### 4.1 Page background
```
bg: #EEEAF5
```

### 4.2 Top Navigation Bar — height: 56px

```
bg: #FFFFFF
border-bottom: 1px solid #E5E7EB
```

| Element | Spec |
|---|---|
| Back link | "＜ セミナー詳細に戻る" — 14px Regular, color #7C3AED, x=40 |
| Page title (center) | Event name truncated — 13px Regular, color #6B7280 |
| Cart icon | Right side, icon 🛒, 36×36 circle bg #F5F3FF |

### 4.3 Main Layout

```
padding: 32px 40px
display: grid
grid-template-columns: 1fr 340px
gap: 40px
```

### 4.4 Left Column

#### Event Header Card
```
bg: #FFFFFF, radius: 12px, padding: 24px
shadow: 0px 2px 12px rgba(0,0,0,0.06)
display: grid
grid-template-columns: 200px 1fr
gap: 24px
```

| Element | Spec |
|---|---|
| **Left: Event thumbnail** | 200×160px, radius 8px, dark gradient (same category color from card spec above) with white chart lines overlay for 投資 category |
| **有料 badge** | Pill bg #FFF3E0, text #D97706 "有料", 11px Bold, px=10 py=4 |
| **Event title** | "キャッシュフロー最適化ワークショップ" — 24px Bold, color #1E1B4B |
| **Description** | 13px Regular, color #6B7280, max 2 lines |
| **Meta row** | Icons + text, 12px Regular, color #6B7280, flex row gap=24px |

Meta items: `📅 2026-09-15` · `⏰ 13:00〜17:00（4時間）` · `📍 東京ビジネスセンター` · `👥 定員 50名`

#### Instructor Section
```
bg: #FFFFFF, radius: 12px, padding: 20px 24px, mt: 16px
display: flex, gap: 16px
```

| Element | Spec |
|---|---|
| Photo | 72×72px circle, gradient bg #4C1D95 → #6D28D9 (placeholder for person photo) |
| Name | "田中 太郎" — 15px Bold, #1E1B4B |
| Title | "CFOコンサルタント / 元上場企業財務部長" — 12px Medium, #7C3AED |
| Bio | 11-12px Regular, #6B7280, 3 lines max |

#### Curriculum Section
```
bg: #FFFFFF, radius: 12px, padding: 24px, mt: 16px
```

Header: "カリキュラム／アジェンダ" — 16px Bold, #1E1B4B

**Timeline item:**
```
layout: grid, grid-template-columns: 12px 80px 1fr, gap: 12px
item-height: 64px (with 4px gap between items)
```

| Element | Spec |
|---|---|
| Dot | 12×12px circle, bg #7C3AED |
| Connector line | 2px wide, full height between dots, bg #DDD6FE |
| Time | 12px Medium, color #7C3AED |
| Title | 13px SemiBold, #1E1B4B |
| Description | 11px Regular, #6B7280, mt=2 |

4 items: 13:00 / 14:30 / 15:30 / 16:30

#### Notes Accordion
```
bg: #FFFFFF, radius: 12px, padding: 16px 24px, mt: 16px
height: 56px (collapsed)
border: 1px solid #E5E7EB
```

Label: "⚠  受講に関する注意事項" — 13px Medium, #374151  
Arrow: "∨" right-aligned

### 4.5 Right Sidebar (sticky) — width: 340px

```
bg: #FFFFFF
radius: 16px
padding: 0
shadow: 0px 8px 32px rgba(109,40,217,0.12)
position: sticky, top: 24px
```

#### Tab Row — height: 48px
```
bg: #F5F3FF
radius: 16px (top only)
display: flex
```

| Tab | Active | Inactive |
|---|---|---|
| 個人申し込み | bg #7C3AED, text white, 13px SemiBold | transparent, text #7C3AED |
| グループ申し込み | same but right | same |

Each tab: 170×48px

#### Sidebar body — padding: 20px

| Element | Spec |
|---|---|
| Dropdown "通常申し込み" | h=40, bg #F7F5FF, border #DDD6FE, 13px Regular, radius 8px |
| "参加人数" label | 12px Medium, #6B7280, mt=16 |
| Quantity row | − button (36×36, bg #EDE9FF, text #7C3AED) + number (20px Bold, center) + ＋ button (36×36, bg #7C3AED, text white) |
| Price "¥80,000" | 28px Bold, #1E1B4B, mt=16 |
| "/ 1名" suffix | 13px Regular, #6B7280, aligned right of price baseline |
| "カートに追加" | Full width, h=44, bg white, border 1.5px #7C3AED, text #7C3AED 14px SemiBold, radius 8px, mt=16 |
| "今すぐ予約する" | Full width, h=48, bg #7C3AED, text white 15px Bold, radius 8px, mt=8 |
| Security badge | "✅ 安全なオンライン決済を保証しています" — 11px Regular, #059669, mt=12 |
| Sub-links | "カートに直接  \|  セミナー一覧に戻る" — 11px Regular, #7C3AED, centered, mt=8 |

---

## 5. Screen 3 — Checkout (`/checkout`)

### 5.1 Page background
```
bg: #EEEAF5
```

### 5.2 Header — height: 60px
```
bg: #FFFFFF
border-bottom: 1px solid #E5E7EB
```

| Element | Spec |
|---|---|
| Back button | "＜ 戻る" — 14px Medium, #7C3AED, x=40 |
| "CHECKOUT" | 18px Bold, #1E1B4B, horizontally centered |
| Icons | 🛒 👤 — right side, x=right-40 |

### 5.3 Step Indicator — height: 56px
```
bg: #FFFFFF
border-bottom: 1px solid #F3F4F6
display: flex, align-center, justify-center, gap: 0
```

| Step | Active | Inactive |
|---|---|---|
| Circle | 28×28, bg #7C3AED, text white 13px Bold | 28×28, bg #E5E7EB, text #9CA3AF |
| Label | 13px SemiBold, #7C3AED, ml=8 | 13px Regular, #9CA3AF |
| Connector | 48px line, 2px, #E5E7EB between steps | same |

Steps: ① ログイン情報 · ② 決済区分 · ③ 座席選択

### 5.4 Main Layout
```
padding: 24px 40px
display: grid
grid-template-columns: 1fr 340px
gap: 24px
```

### 5.5 Left Form Sections

Each section card:
```
bg: #FFFFFF, radius: 12px, padding: 20px 24px, mb: 12px
shadow: 0px 2px 8px rgba(0,0,0,0.05)
```

**Section header pattern:**
- Numbered badge: circle 24×24, bg #7C3AED, white number text 12px Bold
- Section label next to badge: 13px SemiBold, #1E1B4B

#### Section ① — ログイン情報
User row: bg #F7F5FF, radius 8px, h=44px, padding 12px 16px  
Content: "山田 太郎" 13px Medium + "✓ 確認済み" green badge + "変更する" link right

#### Section ② — 決済区分
Radio options, horizontal layout:  
- "今すぐ払う" (active): radio filled #7C3AED + label 13px  
- "後で払う": radio empty + label 13px

#### Section — お申し込み内容
Event thumbnail (60×60, same gradient as card) + event title 13px Bold + date 12px gray

#### Section — グループ情報 (accordion)
Header row: green-tinted bg (#F0FDF4), "グループ情報 ∨", 13px Medium, #065F46

#### Section — 申し込みタイプ
Question: "どのようにご購入しますか?" — 13px SemiBold

Two options (full-width buttons):
```
Option A: "ギフトとして購入" — h=52, bg white, border 1.5px #E5E7EB, radius 10px
Option B: "付帯で申し込む" — h=52, bg #F5F3FF, border 2px #7C3AED, radius 10px (selected state = purple border)
```

#### Section — 購入数
```
layout: flex align-center gap-16
```
- "−" button: 40×40, bg #EDE9FF, text #7C3AED, radius 8px
- Number "5": 24px Bold, #1E1B4B, min-width 40px text-center
- "＋" button: 40×40, bg #7C3AED, text white, radius 8px
- Remaining: "最小1名 / 最大50名 / 残り47名" — 11px Regular, #9CA3AF, ml=16

#### Section — 参加者情報
Table structure, multiple rows (one per participant):

| Column | Width | Content |
|---|---|---|
| 参加者名 | 180px | Input field |
| メール | 200px | Input field |
| 電話番号 | 140px | Input field |
| 会社名 | 140px | Input field |
| 役職 | 140px | Input field |

Input fields: h=36, bg #F9FAFB, border #E5E7EB, radius 6px, 12px Regular

"＋ 参加者を追加" link: 13px Regular, #7C3AED, mt=12

#### Section ③ — 座席区分・座席選択

**Warning text:** ⚠ "全てのチケットに関係ある場合のみ選んでください" — 11px Regular, #D97706, bg #FFFBEB, padding 8px 12px, radius 6px

**Sales type buttons (3 options, flex row):**
```
each: h=40, border 1.5px #E5E7EB, radius 8px, 13px Regular, bg white, flex-1
active: border #7C3AED, text #7C3AED, bg #F5F3FF
```
Labels: 一般に販売 · 個別に申し込む · まとめて申し込む

**Hall Map:**
```
w: full, h: 160px, radius: 12px
bg: linear-gradient(135deg, #7C3AED 0%, #4C1D95 100%)
"メインホール" label: 18px Bold, white, centered
bottom caption: "← ステージ →" 12px, rgba(255,255,255,0.7)
```

**Calendar-style Seat Picker:**
```
mt: 12px
bg: #F7F5FF, radius: 10px, padding: 16px
Grid: 7 columns (Mon-Sun) × 3 rows
header row: day labels Mon-Sun, 11px Medium, #6B7280
```

Seat cells: 90×28px, radius 6px
- Available: bg #7C3AED, text white, "A-11" 10px
- Reserved: bg #EDE9FF, text #9CA3AF, "予約済" 10px

#### Total + Discount row
```
layout: flex, justify-between, align-center, mt: 8px
```
- Total: "¥400,000" — 26px Bold, #1E1B4B
- Discount link: "ディスカウントコードを追加  ＋" — 12px Regular, #7C3AED

#### 支払い方法
Two tabs:
- クレジットカード (active): bg #F5F3FF, border-bottom 2px #7C3AED, text #7C3AED 14px SemiBold
- 銀行振込: bg white, text #6B7280 14px Regular

Credit card form below (visible when active):
```
fields: カード番号 / 有効期限 / CVV / カード名義
layout: カード番号 full-width, then 3-col for expiry/CVV/name
field height: 44px, bg #F9FAFB, border #E5E7EB, radius 8px
```

### 5.6 Right Sticky Panel — width: 340px

```
bg: #FFFFFF
radius: 16px
padding: 24px
shadow: 0px 8px 32px rgba(109,40,217,0.12)
position: sticky, top: 24px
```

| Element | Spec |
|---|---|
| Header "ご注文内容" | 15px Bold, #1E1B4B |
| "小計 (5名)" row | label 13px #6B7280 + value 13px Medium #1E1B4B, space-between |
| "割引" row | same pattern, value "−¥0" |
| Divider | 1px #E5E7EB, my=12 |
| "合計金額" label | 13px Regular, #6B7280 |
| "¥440,000" | 24px Bold, #DC2626 (red), right-aligned |
| Discount code input | h=40, bg #F7F5FF, border #DDD6FE, radius 8px, placeholder "コードを入力", 13px |
| "注文を確定する" | Full width, h=52, bg #7C3AED, text white 15px Bold, radius 10px, mt=12 |
| Sub-links | "カートに直接 / セミナー一覧に戻る" — 11px Regular, #7C3AED, centered, mt=8 |
| Warning | "⚠ 返金・キャンセルポリシー…" — 10px Regular, #D97706, bg #FFFBEB, padding 8px, radius 6px, mt=12 |

---

## 6. Screen 4 — Success Popup (overlay on Checkout)

### 6.1 Overlay
```
position: absolute, full 1440×900
bg: rgba(30,27,75,0.55)
backdrop-filter: blur(4px)
```

### 6.2 Modal

```
width: 480px
bg: #FFFFFF
radius: 20px
padding: 40px
centered (x=480, y=250 on 1440×900 canvas)
shadow: 0px 24px 64px rgba(30,27,75,0.28)
```

| Element | Spec |
|---|---|
| Top gradient strip | h=6px, full width, bg gradient #EC4899→#7C3AED, radius top |
| Check circle | 80×80px, centered, bg gradient #EC4899→#7C3AED, "✓" 36px Bold white |
| Main message | "ご予約が完了しました！" — 22px Bold, #1E1B4B, centered, mt=24 |
| Sub message | "ご登録のメールアドレスに確認メールをお送りしました。" — 13px Regular, #6B7280, centered, mt=8 |
| Event tag | bg #F5F3FF, radius 10px, h=44, padding 0 16px — "📅 キャッシュフロー最適化ワークショップ ・ 5名" 12px Medium #4C1D95, mt=20 |
| Back button | "一覧に戻る" — full width h=52, bg gradient #7C3AED→#4C1D95, text white 16px Bold, radius 12px, mt=16 |
| Close × | 28×28 circle, bg #F3F4F6, text #9CA3AF, top-right of modal |

---

## 7. Image Placeholder Strategy

Since real photos cannot be embedded in Figma via code, use these gradient strategies:

| Card type | Gradient | Overlay |
|---|---|---|
| 投資 / Financial | `#1E1B4B → #312E81` | White candlestick chart lines at 25% opacity |
| マーケティング | `#0C4A6E → #0E7490` | Abstract wave lines at 20% opacity |
| リーダーシップ | `#1F2937 → #374151` | Diagonal grid at 15% opacity |
| アウトドア | `#14532D → #166534` | Horizontal terrain lines at 20% opacity |
| 写真 / Photo | `#1C1917 → #292524` | Camera aperture shape at 20% opacity |
| テクノロジー | `#0F172A → #1E3A5F` | Circuit/dot pattern at 20% opacity |
| ビジネス | `#18181B → #3F3F46` | Abstract building silhouette at 20% opacity |

---

## 8. Designer Notes

1. **Font**: Use "Noto Sans JP" throughout. Load weights 400, 500, 600, 700, 900.
2. **Image fills**: Use gradient placeholders per section 7. Do NOT use solid flat colors.
3. **Shadows**: Apply shadows exactly as specified — they define depth hierarchy.
4. **Purple theme**: ALL interactive elements (buttons, active states, prices) use `#7C3AED`.
5. **Card grid**: 3 columns with `calc((content-width - 40px) / 3)` each, 20px gap.
6. **Sidebar sticky**: Both detail and checkout sidebars use `shadow-panel` to stand out from bg.
7. **Step numbers**: Checkout steps use filled purple circles with white number — NOT text labels only.
8. **Accordion**: Notes section collapsed by default (h=56px), show "∨" arrow right-aligned.
9. **Input fields**: All inputs use bg `#F9FAFB` (off-white) with `#E5E7EB` border — NOT pure white.
10. **Page bg**: Content area background is `#EEEAF5` (light lavender) — NOT pure white or plain gray.

---

## 9. Icon & Element Centering Rules

> **CRITICAL** — misaligned icons are the most visible quality issue. Follow these rules exactly.

### 9.1 Success Popup Check Icon

```
Circle: 80×80px, centered horizontally in modal (modal w=480 → x=200)
Checkmark "✓": MUST be visually centered inside the circle
  - fontSize: 40px
  - Use figma auto-layout or manual offset:
    x = circle.x + (80 - textWidth) / 2
    y = circle.y + (80 - fontSize*0.75) / 2
  - Approximate offset: x=216, y=54 (adjust after rendering to ensure visual center)
  - Do NOT place at circle.x directly — text origin is top-left, not center
```

### 9.2 Button Text Centering

All button text must be horizontally centered:
```
textX = (buttonWidth - textWidth) / 2
textY = (buttonHeight - fontSize) / 2
```

Do NOT hardcode x values. Measure text width after creation, then reposition.

### 9.3 Tab Text Centering

Each tab text must be centered within its tab frame:
```
textX = (tabWidth - textWidth) / 2
textY = (tabHeight - fontSize) / 2
```

### 9.4 Pagination Numbers

Number text in each page button must be centered:
```
circle 36×36 → text x = (36 - charWidth) / 2, y = (36 - fontSize) / 2
```

---

## 10. Empty Section Hints

> Any section that appears empty MUST contain a visible hint/placeholder. No blank white boxes.

| Section | When empty | What to show |
|---|---|---|
| Event card image | Always (no real photo) | Gradient per section 7 + category icon overlay |
| グループ情報 accordion | Collapsed | Show header row only with "∨" — do NOT leave body empty |
| Participant form extra rows | Rows 2–3 | Show input outlines with gray placeholder text (氏名、メール…) |
| Seat calendar empty cells | Available slots | Show cell bg `#7C3AED` with seat code "A-11" label |
| Discount code field | Empty | Placeholder text "コードを入力" in #9CA3AF |
| Payment card fields | Empty | Placeholder: "0000 0000 0000 0000" / "MM/YY" / "CVV" / "カード名義" |
| Right sidebar below button | Gap | Add "✅ 安全なオンライン決済" badge + sub-links — never leave blank |

**Instructor photo placeholder:**
```
Circle 72×72, gradient #4C1D95→#6D28D9
Add "T" initial letter centered in white 24px Bold
→ simulates real avatar without actual photo
```

**Event thumbnail overlay text:**
```
Each card gradient should include a subtle category label centered:
Position: centered in image area, white text 13px Medium, opacity 0.35
Example: "投資" centered on the dark gradient
→ makes gradients look intentional, not empty
```

---

## 11. Alignment & Spacing Rules

> All elements must snap to the 8px grid. No arbitrary pixel offsets.

### 11.1 Vertical rhythm

```
Section card gap:    16px
Inner card padding:  24px (top/left/right), 20px (bottom)
Label → content gap: 12px
Row item gap:        8px
```

### 11.2 Text alignment within cards

```
All section headers:  x=20, y=20 (from card top-left)
All body content:     x=20, y=48 (below header)
Right-aligned values: x = cardWidth - 20 - textWidth
```

### 11.3 Left column width

```
Screen 1 content:  sidebar 220px | gap 24px | cards fill remaining
Screen 2 content:  left col 1020px | gap 40px | sidebar 340px
Screen 3 content:  form col 960px  | gap 40px | panel 340px
Total used: 960+40+340 = 1340px (within 1360px content width ✓)
```

### 11.4 Consistent horizontal padding

All top-level sections start at `x=40` from frame left edge.
Right-side sidebars/panels start at `x=1060` (= 40 + 1020 left + 40 gap for S2/S3 with narrower left col start at 40: 40+960+40=1040... use x=1060 to match 1440-340-40=1060).

---

## 12. Figma Flow Connectors

> After building all 4 screens, add connector arrows between frames to show the user navigation flow. Use Figma's built-in connector tool or create arrow frames manually.

### 12.1 Connector specifications

```
Style:     Arrow line with filled arrowhead
Color:     #7C3AED (primary purple)
Stroke:    2px
Arrowhead: filled triangle, size 12px
Label bg:  white pill, border #7C3AED, text #7C3AED 12px Medium
```

### 12.2 Flow connections

| From | Trigger element | To | Label |
|---|---|---|---|
| Screen 1 — Event List | "詳細を見る" button on any card | Screen 2 — Event Detail | `クリック: 詳細を見る` |
| Screen 2 — Event Detail | "今すぐ予約する" (purple CTA button) | Screen 3 — Checkout | `クリック: 今すぐ予約する` |
| Screen 3 — Checkout | "注文を確定する" (confirm button in right panel) | Screen 4 — Success Popup | `クリック: 注文を確定する` |
| Screen 4 — Success Popup | "一覧に戻る" button | Screen 1 — Event List | `クリック: 一覧に戻る` |
| Screen 1 — Hero Banner | CTA button "今すぐ申し込む →" | Screen 2 — Event Detail | `クリック: ヒーローCTA` |

### 12.3 Connector placement

```
Connectors run BETWEEN frames, not inside them.
Position arrows at canvas level (page children), not inside any frame.
Route: bottom or right edge of source frame → top or left edge of target frame
Use diagonal routing if frames are side-by-side.

Canvas layout (left→right):
Screen 1 (x=0) ──→ Screen 2 (x=1540) ──→ Screen 3 (x=3080) ──→ Screen 4 (x=4620)

Primary flow arrow: horizontal, y = midpoint of each frame
Return arrow (Screen 4 → Screen 1): arc above all frames, y = -120 from top
```

### 12.4 Flow label style

Each connector has a floating label pill:
```
bg: #FFFFFF
border: 1px solid #7C3AED
text: #7C3AED, 11px Medium
padding: 4px 10px
radius: 9999px
position: midpoint of connector line, offset y=-16
```

### 12.5 How to add in Figma (manual steps for designer)

After all screens are built:
1. Select the Connector tool (shortcut: `C` in Figma desktop)
2. Click the source element → drag to target frame
3. Style the connector: color `#7C3AED`, stroke 2px, arrowhead filled
4. Add a text label near the connector midpoint
5. Group each connector + label as `Flow / [action name]`

---

## 13. Figma Screen URLs

> **Figma file:** `ES-Kitchen` · File key: `VKAAOyoSPvgoB3H2qdeeV3` · Page: **AI DESIGN (New member)**

| Screen | Node ID | URL |
|---|---|---|
| Screen 1 — Event List | `24012:87271` | https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24012-87271 |
| Screen 2 — Event Detail | `24012:88096` | https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24012-88096 |
| Screen 3 — Checkout | `24012:88302` | https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24012-88302 |
| Screen 4 — Success Popup | `24012:88829` | https://www.figma.com/design/VKAAOyoSPvgoB3H2qdeeV3/ES-Kitchen?node-id=24012-88829 |
