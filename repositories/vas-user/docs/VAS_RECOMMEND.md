# VAS 推薦物件 (VAS Recommended Properties)

## 🎯 Mục đích

Trang này hiển thị các **物件テンプレート** (Property Templates) do Admin tạo sẵn để đề xuất cho user. User có thể **転記** (transfer/copy) các template này vào VAS FLOW hoặc VAS FAST của riêng mình để chỉnh sửa và phân tích.

## 🔑 Khác biệt với VAS FLOW

| Đặc điểm | VAS FLOW | VAS 推薦物件 |
|---------|----------|-------------|
| Người tạo | User tự tạo | Admin tạo |
| Quyền edit | Có thể edit trực tiếp | Chỉ có thể転記 (copy) |
| Loại dữ liệu | Dữ liệu cá nhân của user | Template/Mẫu tham khảo |
| Share status | Có | Không |
| Confirm status | Có | Không |
| VAS種別 | Có (FLOW/OZ/FAST) | Không (chỉ là template) |

## 📊 Cấu trúc UI

### 1. Header
- **Title**: "VAS 推薦物件"
- **Badge**: "テンプレート物件" (để phân biệt với VAS FLOW)
- **Link**: "VAS FLOWへ戻る" (quay lại VAS FLOW)

### 2. Info Banner
Banner màu xanh nhạt với thông báo:
> 💡 この物件は管理者が提案した参考物件です。転記後はご自身のシミュレーションとして自由に編集できます。

### 3. Filter Section (Collapsible Card)
Các filter bao gồm:
- **キーワード**: Tìm kiếm theo tên/địa chỉ
- **地域**: Khu vực (関東, 関西, 中部, v.v.)
- **価格帯**: Phạm vi giá
- **利回り**: Tỷ suất lợi nhuận
- **築年数**: Tuổi nhà

### 4. Data Table
Columns:
- **管理番号**: Property ID
- **物件名**: Tên + địa chỉ
- **価格**: Giá
- **利回り**: Yield %
- **想定CF**: Cash Flow dự kiến (hàng năm)
- **更新日**: Ngày cập nhật
- **操作**: Action button

#### Action States:
- **Chưa転記**: Button "転記" (màu xanh)
- **Đã転記**: Badge "転記済み" (màu xanh lá)

### 5. Detail Drawer (Click row)
Khi click vào row, mở drawer bên phải với các thông tin:

#### Section 1: Header
- Tên property
- 管理番号
- Badge "テンプレート物件（Admin作成）"

#### Section 2: 基本情報
Hiển thị đầy đủ thông tin property:
- 物件価格 (Price)
- 想定家賃 (Expected Rent)
- 表面利回り (Yield)
- 想定年間CF (Annual CF)
- 所在地 (Location)
- 構造 (Structure)
- 築年数 (Building Age)
- 地域 (Area)

**Read-only** - User không thể edit trực tiếp.

#### Section 3: 転記アクション
Hai button lớn để chọn loại simulation:

1. **FASTに転記** (màu xanh đậm)
   - Icon: TrendingUp
   - Sub-text: "簡易シミュレーション"

2. **FLOWに転記** (outline)
   - Icon: Building2
   - Sub-text: "詳細シミュレーション"

#### Section 4: Additional Info
Box hướng dẫn flow sau khi転記:
```
転記後の流れ：
1. 物件情報がコピーされます
2. 編集画面が開きます
3. 金利・頭金・融資期間などを調整できます
4. 保存すると、あなたのシミュレーションとして登録されます
```

## 🔄 UX Flow

### Step 1: User chọn転記
Click button "転記" trong table hoặc drawer

### Step 2: Chọn loại (FAST hoặc FLOW)
- **FAST**: Simplified simulation
- **FLOW**: Detailed simulation

### Step 3: Confirmation Dialog
Dialog hiển thị:
```
転記の確認

この物件情報をあなたのVAS {TYPE}に転記しますか？

[Property Summary Card]

※ 転記後はご自身で条件を編集できます
金利、頭金、融資期間などを調整して、最適なシミュレーションを作成してください。

[キャンセル] [転記する]
```

### Step 4: Backend xử lý
1. Clone property data
2. Create new VAS FLOW/FAST record:
   ```typescript
   {
     owner_id: current_user.id,
     source_type: 'recommend',
     source_property_id: admin_property_id,
     // ... other fields
   }
   ```

### Step 5: Redirect
Sau khi thành công:
```
→ /mypage/vas-flow/fast/edit/{newId}?from=recommend&sourceId={propertyId}
```
hoặc
```
→ /mypage/vas-flow/edit/{newId}?from=recommend&sourceId={propertyId}
```

### Step 6: Toast notification
```
VAS FLOW FASTに転記しました。
条件を確認してください。
```

## 🗄️ Database Design (Recommended)

### Table: `vas_flow`
Thêm các fields:
```typescript
{
  source_type: 'manual' | 'recommend',  // Nguồn tạo
  source_property_id: string | null,     // ID của admin property
  is_from_recommend: boolean,            // Flag nhanh
}
```

### Table: `admin_recommend_properties`
```typescript
{
  id: string,
  property_id: string,        // Mã property
  name: string,
  price: number,
  rent: number,
  yield: number,
  cf: number,
  location: string,
  structure: string,
  build_year: number,
  area: string,
  created_by: string,         // Admin ID
  created_at: timestamp,
  updated_at: timestamp,
}
```

### Tracking Table: `property_transfers`
```typescript
{
  id: string,
  user_id: string,
  recommend_property_id: string,
  vas_flow_id: string,
  transfer_type: 'FAST' | 'FLOW',
  transferred_at: timestamp,
}
```

## 📈 Product Analytics

Với cấu trúc này, có thể track:
- Conversion rate: Bao nhiêu % property được転記
- Popular properties: Property nào được転記nhiều nhất
- User behavior: User thích FAST hay FLOW hơn
- Effectiveness: Property nào dẫn đến simulation thành công

## 🎨 UI Style Guidelines

- **Card-based layout**: Giống VAS FLOW
- **Collapsible filters**: Có thể đóng/mở
- **Hover effects**: Row hover với bg-blue-50/50
- **Color scheme**:
  - Primary action: bg-blue-600
  - Success/transferred: bg-emerald-100
  - Info banner: bg-blue-50
  - Template badge: bg-amber-50
- **Typography**: Font-mono cho số liệu, font-medium cho labels
- **Icons**: Lucide icons (MapPin, Calendar, TrendingUp, Building2)

## 🔧 Technical Implementation

### File Location
```
/app/mypage/vas-recommend/page.tsx
```

### Key Components Used
- `Table` from shadcn/ui
- `Sheet` (Drawer) for details
- `Dialog` for confirmation
- `Card` for sections
- `Badge` for status
- `Separator` for visual breaks

### State Management
```typescript
const [selectedProp, setSelectedProp] = useState<RecommendProperty | null>(null)
const [isFilterOpen, setIsFilterOpen] = useState(true)
const [confirmDialog, setConfirmDialog] = useState<{
  open: boolean
  property: RecommendProperty | null
  targetType: 'FAST' | 'FLOW' | null
}>({...})
```

## 🚀 Future Enhancements

1. **Smart Pre-fill**: Auto-fill 金利, 頭金, 融資期間 theo user profile
2. **Favorites**: User có thể bookmark properties
3. **Comparison**: So sánh nhiều properties
4. **History**: Xem lịch sử các properties đã転記
5. **Recommendations**: ML-based property suggestions

## 📝 Access Path

```
MyPage → 売却益シミュレーション → VAS推薦物件
```

Direct URL:
```
/mypage/vas-recommend
```
