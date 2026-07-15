# DESIGN: Event Booking — vas-user (Tiếng Việt)

---

## 1. Luồng Người Dùng

<div style="display:flex;flex-direction:row;align-items:center;gap:16px;font-family:sans-serif;padding:24px 0;">
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Màn hình 1</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Danh sách sự kiện</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Màn hình 2</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Chi tiết sự kiện</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/events/:id</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #7c3aed;background:#f5f3ff;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Màn hình 3</div>
    <div style="font-size:13px;color:#7c3aed;margin-top:4px">Checkout</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">/checkout</div>
  </div>
  <div style="font-size:20px;color:#7c3aed">→</div>
  <div style="border:2px solid #2da44e;background:#edfdf0;border-radius:12px;padding:16px 20px;min-width:160px;text-align:center;">
    <div style="font-weight:700;font-size:14px;color:#1e1b4b">Màn hình 4</div>
    <div style="font-size:13px;color:#2da44e;margin-top:4px">Popup thành công</div>
    <div style="font-size:11px;color:#6b7280;margin-top:4px">overlay on /checkout</div>
  </div>
</div>

---

## 2. Mô Hình Dữ Liệu

### 2.1 TypeScript Interfaces

```typescript
// lib/mock/events.ts

export interface Instructor {
  name: string       // "田中 太郎"
  title: string      // "CFOコンサルタント / 元上場企業財務部長"
  bio: string        // Tiểu sử (tối đa 3 dòng)
}

export interface CurriculumItem {
  time: string       // "13:00〜"
  title: string      // Tiêu đề session
  desc: string       // Mô tả
}

export interface Event {
  id: string                // "event-001"
  title: string             // Tiêu đề sự kiện
  category: string          // "投資" | "マーケティング" | "リーダーシップ" | "アウトドア" | "写真" | "テクノロジー" | "ビジネス"
  date: string              // "2026-09-15"
  timeStart: string         // "13:00"
  timeEnd: string           // "17:00"
  duration: string          // "4時間"
  venue: string             // "東京ビジネスセンター"
  capacity: number          // 50
  price: number             // 80000
  rating: number            // 1–5
  isGroup: boolean          // Cờ hỗ trợ đăng ký nhóm
  isOnline: boolean         // Cờ sự kiện online
  isFeatured: boolean       // Cờ hiển thị hero banner
  gradientStart: string     // "#1E1B4B"
  gradientEnd: string       // "#312E81"
  instructor: Instructor
  curriculum: CurriculumItem[]  // Mảng rỗng dùng 4 item mặc định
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
  quantity: number                    // Giá trị ban đầu: 1, Phạm vi: 1–50
  registrationType: 'individual' | 'group'
  paymentTiming: 'now' | 'later'
  purchaseType: 'gift' | 'bundle'
  participants: Participant[]         // Ban đầu: [{ name:'', email:'', phone:'', company:'', role:'' }]
  showSuccessPopup: boolean
}
```

### 2.2 Hình Dạng Mock Data

```typescript
// MOCK_EVENTS — 9+ item (cho hiển thị phân trang)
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
  // ... 8+ item bổ sung
]
```

---

## 3. Cây Component

```
app/
├── events/
│   └── page.tsx                    ← Màn hình 1: Trang danh sách sự kiện (route-level)
│       ├── components/event-booking/HeroBanner.tsx       Props: { event: Event }
│       ├── [Tab Navigation — inline]                     State: activeTab (useState)
│       ├── [Left Sidebar — inline]                       State: selectedCategories (useState)
│       ├── components/event-booking/EventCard.tsx × N    Props: { event: Event }
│       └── [Pagination — inline]                         State: currentPage (useState)
│
├── events/[id]/
│   └── page.tsx                    ← Màn hình 2: Trang chi tiết sự kiện
│       ├── [EventHeader — inline]
│       ├── [InstructorSection — inline]
│       ├── [CurriculumTimeline — inline]
│       ├── [NotesAccordion — inline]     State: notesOpen (useState)
│       └── [RightSidebar sticky — inline]
│           └── components/event-booking/QuantitySelector.tsx  Props: { value: number; onChange: (n: number) => void }
│
├── checkout/
│   └── page.tsx                    ← Màn hình 3: Trang checkout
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
├── index.ts                        ← Cấu hình Redux store
└── bookingSlice.ts                 ← Quản lý BookingState (RTK slice)
│
lib/
└── mock/
    └── events.ts                   ← Định nghĩa kiểu Event + mảng MOCK_EVENTS
│
components/event-booking/
├── HeroBanner.tsx                  ← Hero banner
├── EventCard.tsx                   ← Thẻ sự kiện
├── QuantitySelector.tsx            ← Bộ chọn số lượng − / ＋
└── SuccessPopup.tsx                ← Modal thành công
```

---

## 4. Đặc Tả Từng Màn Hình

### Màn hình 1 — Danh sách sự kiện (`/events`)

**Figma node:** `24012:87271`

**Layout:**
- Chiều rộng canvas: 1440px, max-width nội dung: 1360px (padding: 40px mỗi bên)
- Navbar: cao 64px, bg `#0B0118`
- Hero banner: cao 288px, bg `linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)`
- Tab navigation: cao 52px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Vùng nội dung: `grid-template-columns: 220px 1fr`, gap: 24px, padding: `24px 40px`

**Phần tử Navbar:**
| Phần tử | Thông số |
|---|---|
| Logo tròn | 28×28px, gradient `#EC4899→#7C3AED` (chéo) |
| Text logo "Hapaniss" | 18px Bold, white |
| Nav links | 14px Regular, `#C4B5E6`, gap: 32px |
| Mục nav | セミナー・ワークショップ・勉強会・オンライン |
| Avatar người dùng | 36×36px circle, bg `#7C3AED`, white "U" |

**Phần tử Hero Banner:**
| Phần tử | Thông số |
|---|---|
| Badge "おすすめイベント" | pill, bg `rgba(236,72,153,0.25)`, text `#F9A8D4`, 11px Medium |
| Tiêu đề hero | 36px Black (weight:900), white |
| Phụ đề | 15px Regular, `#C4B5E6` |
| Giá | 15px SemiBold, `#F9A8D4` |
| Nút CTA | bg `#7C3AED`, white 14px Bold, h=44, radius=8, px=28 |
| Trang trí biểu đồ phải | 480×240px, bg `rgba(255,255,255,0.06)`, radius:12px, thanh xanh/đỏ |

**Tab Navigation:**
- Tab active: color `#7C3AED`, 14px SemiBold, 3px purple underline
- Tab mặc định: color `#6B7280`, 14px Regular
- Các tab: すべてのイベント / セミナー / ワークショップ / 勉強会 / オンライン
- Gap giữa tab: 40px

**Sidebar trái (rộng 220px):**
| Phần tử | Thông số |
|---|---|
| Header "カテゴリ" | 14px Bold, `#1E1B4B` |
| Đường kẻ | 1px `#E5E7EB`, mt:8 mb:16 |
| Checkbox | 16×16, radius:4px. Active: bg `#7C3AED` + white ✓ |
| Nhãn danh mục | 13px Regular, `#374151`, ml:10 |
| Số lượng "(24)" | 12px Regular, `#9CA3AF`, căn phải |
| Danh mục | 投資・マーケティング・リーダーシップ・アウトドア・写真・テクノロジー・ビジネス |

**Thẻ sự kiện (lưới 3 cột):**
| Phần tử | Thông số |
|---|---|
| Chiều rộng thẻ | `calc((100% - 40px) / 3)` ≈ 356px |
| Nền | `#FFFFFF`, radius:12px, shadow: `0 4px 16px rgba(0,0,0,0.08)` |
| Thumbnail | h=180px, gradient theo danh mục |
| Badge nhóm | bg `rgba(109,40,217,0.88)`, white, 11px Medium, góc trên trái |
| Badge online | bg `rgba(5,150,105,0.88)`, white, 11px Medium |
| Pill danh mục | bg `#EDE9FF`, text `#7C3AED`, 11px Medium |
| Tiêu đề | 14px SemiBold, `#1E1B4B`, tối đa 2 dòng |
| Ngày | 12px Regular, `#6B7280` |
| Đánh giá sao | `#FBBF24` |
| Giá | 14px Bold, `#7C3AED` |
| Nút "詳細を見る" | full width, h=36, bg `#7C3AED`, white |

**Phân trang:**
- Trang active: bg `#7C3AED`, white, 14px Bold
- Mặc định: bg white, border `#E5E7EB`, text `#6B7280`
- Kích thước: 36×36px, radius:8px, gap:8px

---

### Màn hình 2 — Chi tiết sự kiện (`/events/:id`)

**Figma node:** `24012:88096`

**Layout:**
- bg: `#EEEAF5`
- Nav trên: cao 56px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Layout chính: `grid-template-columns: 1fr 340px`, gap:40px, padding: `32px 40px`

**Phần tử Nav trên:**
| Phần tử | Thông số |
|---|---|
| Link quay lại | "＜ セミナー詳細に戻る" 14px Regular, `#7C3AED` |
| Tiêu đề trang | Tên sự kiện (rút gọn) 13px Regular, `#6B7280`, căn giữa |
| Icon giỏ hàng | 36×36 circle, bg `#F5F3FF` |

**Cột trái — Thẻ header sự kiện:**
```
bg: #FFFFFF, radius:12px, padding:24px
shadow: 0 2px 12px rgba(0,0,0,0.06)
grid-template-columns: 200px 1fr, gap:24px
```
| Phần tử | Thông số |
|---|---|
| Thumbnail | 200×160px, radius:8px, gradient theo danh mục |
| Badge "有料" | bg `#FFF3E0`, text `#D97706`, 11px Bold |
| Tiêu đề (h1) | 24px Bold, `#1E1B4B` |
| Mô tả | 13px Regular, `#6B7280`, tối đa 2 dòng |
| Hàng meta | 12px Regular, `#6B7280`, flex row gap:24px |
| Các mục meta | 📅 ngày · ⏰ giờ (thời lượng) · 📍 địa điểm · 👥 sức chứa |

**Cột trái — Phần giảng viên:**
```
bg: #FFFFFF, radius:12px, padding: 20px 24px, mt:16px
display:flex, gap:16px
```
| Phần tử | Thông số |
|---|---|
| Ảnh (placeholder) | 72×72px circle, gradient `#4C1D95→#6D28D9`, chữ cái đầu white 24px Bold |
| Tên | 15px Bold, `#1E1B4B` |
| Chức danh | 12px Medium, `#7C3AED` |
| Tiểu sử | 12px Regular, `#6B7280`, tối đa 3 dòng |

**Cột trái — Phần chương trình:**
```
bg: #FFFFFF, radius:12px, padding:24px, mt:16px
```
- Header: "カリキュラム／アジェンダ" 16px Bold, `#1E1B4B`
- Timeline item (4 item): `grid-template-columns: 24px 80px 1fr`, gap:12px
  - Chấm tròn: 12×12px circle, `#7C3AED`
  - Đường kết nối: 2px, `#DDD6FE`
  - Giờ: 12px Medium, `#7C3AED`
  - Tiêu đề: 13px SemiBold, `#1E1B4B`
  - Mô tả: 11px Regular, `#6B7280`

**Cột trái — Accordion lưu ý:**
```
bg: #FFFFFF, radius:12px, border: 1px solid #E5E7EB
Mặc định: đóng (h=56px)
```
- Nhãn: "⚠ 受講に関する注意事項" 13px Medium, `#374151`
- Mũi tên: "∨" căn phải, `#9CA3AF`

**Sidebar phải (sticky, rộng 340px):**
```
bg: #FFFFFF, radius:16px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky, top:24px
```
| Phần tử | Thông số |
|---|---|
| Hàng tab | bg `#F5F3FF`, h=48px, grid 1fr 1fr |
| Tab active | bg `#7C3AED`, text white, 13px SemiBold |
| Tab không active | transparent, text `#7C3AED` |
| Dropdown | h=40, bg `#F7F5FF`, border `#DDD6FE`, radius:8px |
| Nhãn "参加人数" | 12px Medium, `#6B7280` |
| Hàng số lượng | − btn (36×36, bg `#EDE9FF`) + số (20px Bold) + ＋ btn (36×36, bg `#7C3AED`) |
| Giá | 28px Bold, `#1E1B4B` |
| "/ 1名" | 13px Regular, `#6B7280` |
| "カートに追加" | full width, h=44, bg white, border `#7C3AED`, text `#7C3AED` (Phase 1: vô hiệu hóa) |
| "今すぐ予約する" | full width, h=48, bg `#7C3AED`, white 15px Bold, radius:8px |
| Badge bảo mật | "✅ 安全なオンライン決済..." 11px Regular, `#059669` |
| Link phụ | 11px Regular, `#7C3AED`, căn giữa |

---

### Màn hình 3 — Checkout (`/checkout`)

**Figma node:** `24012:88302`

**Layout:**
- bg: `#EEEAF5`
- Header: cao 60px, bg `#FFFFFF`, border-bottom `1px solid #E5E7EB`
- Step indicator: bg `#FFFFFF`, border-bottom `1px solid #F3F4F6`
- Layout chính: `grid-template-columns: 1fr 340px`, gap:24px, padding: `24px 40px`

**Phần tử Header:**
| Phần tử | Thông số |
|---|---|
| Nút quay lại | "＜ 戻る" 14px Medium, `#7C3AED` |
| "CHECKOUT" | 18px Bold, `#1E1B4B`, absolute căn giữa |
| Icons | 🛒 👤, bên phải |

**Step Indicator:**
- Active: circle 28×28 bg `#7C3AED` text white + nhãn 13px SemiBold `#7C3AED`
- Không active: circle bg `#E5E7EB` text `#9CA3AF` + nhãn 13px Regular `#9CA3AF`
- Kết nối: 48px, 2px, `#E5E7EB`
- Các bước: ① ログイン情報 · ② 決済区分 · ③ 座席選択

**Pattern card section:**
```
bg: #FFFFFF, radius:12px, padding: 20px 24px
shadow: 0 2px 8px rgba(0,0,0,0.05), mb:12px
```

**Section ① Thông tin đăng nhập:**
- Hàng người dùng: bg `#F7F5FF`, radius:8px, h=44px, padding: 12px 16px
- Nội dung: tên (13px Medium) + "✓ 確認済み" (green pill) + "変更する" link (phải)

**Section ② Thời điểm thanh toán:**
- Radio ngang: "今すぐ払う" (mặc định chọn) / "後で払う"
- Radio: 18×18, border `#7C3AED`, filled `#7C3AED` + white dot

**Tóm tắt đơn hàng:**
- Thumbnail sự kiện (60×60, gradient) + tiêu đề 13px Bold + ngày 12px gray

**Thông tin nhóm (accordion):**
- bg `#F0FDF4`, text `#065F46`, 13px Medium

**Loại đăng ký (2 lựa chọn):**
- Hai nút full-width: h=52, radius:10px
  - Chưa chọn: border `#E5E7EB`, bg white
  - Đã chọn: border 2px `#7C3AED`, bg `#F5F3FF`, text `#7C3AED`

**Số lượng:**
- − button: 40×40, bg `#EDE9FF`, text `#7C3AED`
- Số: 24px Bold, `#1E1B4B`
- ＋ button: 40×40, bg `#7C3AED`, white
- Hướng dẫn: "最小1名 / 最大50名 / 残り47名" 11px Regular, `#9CA3AF`

**Thông tin người tham dự (bảng):**
| Cột | Chiều rộng |
|---|---|
| 参加者名 | 160px |
| メール | 180px |
| 電話番号 | 130px |
| 会社名 | 130px |
| 役職 | 120px |
- Fields: h=36, bg `#F9FAFB`, border `#E5E7EB`, radius:6px, 12px Regular
- "＋ 参加者を追加": 13px Regular, `#7C3AED`

**Section ③ Chọn chỗ ngồi:**
- Cảnh báo: bg `#FFFBEB`, text `#D97706`, 11px, radius:6px, padding: 8px 12px
- Loại bán (3 lựa chọn): h=40, radius:8px. Active: border `#7C3AED`, bg `#F5F3FF`
  - 一般に販売 / 個別に申し込む / まとめて申し込む
- Sơ đồ hội trường: h=140, bg `linear-gradient(135deg, #7C3AED, #4C1D95)`, radius:12px
  - "メインホール" 18px Bold white (căn giữa)
  - "← ステージ →" 12px rgba(255,255,255,0.7)
- Calendar seat picker: bg `#F7F5FF`, radius:10px, padding:16px
  - Lưới 7 cột (T2–CN) × 2 hàng
  - Chỗ trống: bg `#7C3AED`, text white, "A-11" 10px
  - Đã đặt: bg `#EDE9FF`, text `#9CA3AF`, "予約済" 10px

**Hàng tổng + giảm giá:**
- Tổng: 26px Bold, `#1E1B4B`
- "ディスカウントコードを追加 ＋": 12px Regular, `#7C3AED`

**Phương thức thanh toán:**
- Tab: "💳 クレジットカード" / "🏦 銀行振込"
- Active: bg `#F5F3FF`, border-bottom 2px `#7C3AED`, text `#7C3AED`
- Form thẻ tín dụng (khi chọn):
  - Số thẻ (full width): h=44, placeholder "0000 0000 0000 0000"
  - 3 cột: Ngày hết hạn "MM / YY" / CVV / Tên chủ thẻ
  - Fields: bg `#F9FAFB`, border `#E5E7EB`, radius:8px

**Panel sticky phải (rộng 340px):**
```
bg: #FFFFFF, radius:16px, padding:24px
shadow: 0 8px 32px rgba(109,40,217,0.12)
position: sticky, top:24px
```
| Phần tử | Thông số |
|---|---|
| Header "ご注文内容" | 15px Bold, `#1E1B4B` |
| Hàng tạm tính | nhãn 13px `#6B7280` + giá trị 13px Medium `#1E1B4B` |
| Hàng giảm giá | cùng pattern, giá trị "−¥0" |
| Đường kẻ | 1px `#E5E7EB`, my:12 |
| Nhãn "合計金額" | 13px Regular, `#6B7280` |
| Tổng tiền | 24px Bold, `#DC2626` (đỏ) |
| Input mã giảm giá | h=40, bg `#F7F5FF`, border `#DDD6FE`, radius:8px |
| "注文を確定する" | full width, h=52, bg `#7C3AED`, white 15px Bold, radius:10px |
| Link phụ | 11px Regular, `#7C3AED`, căn giữa |
| Cảnh báo | "⚠ 返金・キャンセルポリシー..." 10px `#D97706`, bg `#FFFBEB`, radius:6px |

---

### Màn hình 4 — Popup thành công (overlay trên Checkout)

**Figma node:** `24012:88829`

**Overlay:**
```
position: fixed, inset:0, z-index:100
bg: rgba(30,27,75,0.55)
```

**Modal:**
```
width: 480px
bg: #FFFFFF
radius: 20px
padding: 40px
shadow: 0 24px 64px rgba(30,27,75,0.28)
position: căn giữa (fixed + flexbox)
```
| Phần tử | Thông số |
|---|---|
| Dải gradient trên | h=6px, bg `linear-gradient(to right, #EC4899, #7C3AED)` |
| Vòng tròn check | 80×80px, bg `linear-gradient(135deg, #EC4899, #7C3AED)`, white "✓" 36px Bold |
| Thông báo chính | "ご予約が完了しました！" 22px Bold, `#1E1B4B`, căn giữa, mt:20 |
| Thông báo phụ | 13px Regular, `#6B7280`, căn giữa, mt:8 |
| Tag sự kiện | bg `#F5F3FF`, radius:10px, h=44, padding: 0 16px, 12px Medium `#4C1D95` |
| Nút "一覧に戻る" | full width, h=52, bg `linear-gradient(to right, #7C3AED, #4C1D95)`, white 16px Bold, radius:12px |
| Nút đóng "×" | 28×28 circle, bg `#F3F4F6`, text `#9CA3AF`, absolute góc trên phải |

---

## 5. Design Tokens

### Màu sắc
| Token | HEX | Dùng cho |
|---|---|---|
| `purple-400` | `#7C3AED` | CTA chính, trạng thái active, giá |
| `purple-900` | `#1E1B4B` | Tiêu đề trang, text tối |
| `purple-50` | `#F5F3FF` | Hover thẻ, accent nhạt |
| `purple-100` | `#EDE9FF` | Nền badge danh mục |
| `pink-400` | `#EC4899` | Accent logo, gradient |
| `bg-page` | `#EEEAF5` | Nền trang |
| `bg-navbar` | `#0B0118` | Nền navbar |
| `red-price` | `#DC2626` | Tổng tiền checkout |
| `text-secondary` | `#6B7280` | Meta info, mô tả |
| `border-light` | `#E5E7EB` | Đường kẻ, border input |
| `green-success` | `#059669` | Badge bảo mật, trạng thái thành công |
| `orange-warning` | `#D97706` | Cảnh báo, badge 有料 |
| `star-yellow` | `#FBBF24` | Đánh giá sao |

### Typography
| Style | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| Hero title | Noto Sans JP | 900 | 36px | 44px |
| Tiêu đề trang | Noto Sans JP | 700 | 24px | 32px |
| Tiêu đề section | Noto Sans JP | 700 | 18px | 28px |
| Tiêu đề thẻ | Noto Sans JP | 600 | 14px | 22px |
| Body mặc định | Noto Sans JP | 400 | 14px | 22px |
| Nhãn | Noto Sans JP | 500 | 13px | 20px |
| Giá (lớn) | Noto Sans JP | 700 | 28px | 36px |
| Badge | Noto Sans JP | 500 | 11px | — |

### Border Radius
| Phần tử | Bán kính |
|---|---|
| Thẻ | 12px |
| Nút chính | 8px |
| Badge / pill | 9999px |
| Input field | 8px |
| Modal popup | 20px |
| Panel sidebar | 16px |

---

## 6. Quy Tắc Nghiệp Vụ

| Quy tắc | Cách triển khai |
|---|---|
| **BR-01** Phạm vi số lượng | min=1, max=50. Clamp trong bookingSlice.setQuantity() |
| **BR-02** Hiển thị chỗ còn lại | Cố định "残り47名" (Phase 1 mock) |
| **BR-03** Tính phí | `total = event.price * quantity` (tính trong bookingSlice) |
| **BR-04** Tab cá nhân/nhóm | Chỉ thay đổi UI. Cả hai đều dẫn đến /checkout |
| **BR-05** Thời điểm thanh toán | "Ngay" = hiện form thẻ. "Sau" = Phase 1 mock |
| **BR-06** Ủy thác thanh toán | Phase 1: form thẻ chỉ là UI, không submit |
| **BR-07** Phạm vi chọn chỗ | ⚠ Chỉ hiển thị cảnh báo. Chọn chỗ là UI mock |
| **BR-08** Trigger popup thành công | "注文を確定する" → bookingSlice.confirmOrder() → showSuccessPopup=true |
| **BR-09** Chính sách hủy | Text placeholder (TBD) |
| **BR-10** Hàng form người tham dự | 1 hàng/người. addParticipant() thêm hàng |

---

## 7. Danh Mục API

> **Phạm vi Phase 1**: Toàn bộ dữ liệu là mock. Không có API call thật.

| # | Endpoint | Method | Phase | Ghi chú |
|---|---|---|---|---|
| 1 | — | — | Phase 2 | Danh sách sự kiện `GET /api/events` |
| 2 | — | — | Phase 2 | Chi tiết sự kiện `GET /api/events/:id` |
| 3 | — | — | Phase 2 | Xác nhận đặt chỗ `POST /api/bookings` |
| 4 | — | — | Phase 2 | Xác thực mã giảm giá `POST /api/discounts/validate` |

**Thay thế Phase 1:**
- `lib/mock/events.ts` → `MOCK_EVENTS: Event[]`
- Redux bookingSlice → quản lý state phía client
- `confirmOrder()` → `showSuccessPopup = true` (không xử lý lỗi)

---

## 8. Rủi Ro Không Hồi Quy

| Tính năng hiện có | File | Rủi ro |
|---|---|---|
| State hiện tại của bookingSlice | `store/bookingSlice.ts` | Thêm field mới có thể phá vỡ reducer hiện tại |
| EventCard dispatch | `components/event-booking/EventCard.tsx` | Phụ thuộc vào action `setSelectedEvent` |
| useEffect của EventDetailPage | `app/events/[id]/page.tsx` | Side effect khi thay đổi tham số `id` |
| Tính toán total của CheckoutPage | `app/checkout/page.tsx` | Rủi ro chia cho 0 khi event hoặc quantity là null |
| onClose của SuccessPopup | `components/event-booking/SuccessPopup.tsx` | `resetBooking()` xóa toàn bộ state kể cả participants |
