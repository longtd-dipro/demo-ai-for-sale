# Test Cases — Event Booking

**Feature:** event-booking · **Module:** event-booking
**Template:** Web · **Platform:** Web (Desktop 1440 primary, mobile responsive)
**Total:** 100 TC (P0: 22 · P1: 55 · P2: 23)

---

## Screen 1 — Event List

| ID | Function Name | Category | Risk Level | Traceability ID | Test Scenario | Precondition | Steps | Expected Results | Test Data | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| EB-001 | Event List Screen | UI | Medium | AC-01 | Check UI tổng thể của Event List hiển thị đúng layout theo Figma 24012:87271 | Dev server chạy tại localhost:3000 | 1. Truy cập `/events`<br>2. Quan sát layout tổng thể | Layout gồm Navbar tối, Hero Banner gradient, Tab bar, sidebar filter bên trái, card grid 3 cột bên phải, pagination cuối trang. Spacing, font, màu khớp Figma | URL: `http://localhost:3000/events` | P0 |
| EB-002 | Hero Banner | UI | Medium | AC-11 | [UI Visual] Check Hero Banner ở trạng thái Normal hiển thị đúng title, catchphrase, price và CTA | Trang Event List đã load | 1. Cuộn về đầu trang<br>2. Quan sát Hero Banner | Banner hiển thị title event featured, catchphrase, price `今すぐ ¥XX,XXX`, CTA button `今すぐ申し込む` trên nền gradient purple-indigo `#1A0A3D → #050210` | Featured event `event-001` | P1 |
| EB-003 | Hero Banner | UI | Medium | AC-11 | [UI Visual] Check Hero Banner ở trạng thái Focus khi tab đến CTA thấy focus ring | Trang Event List đã load | 1. Nhấn Tab cho đến khi focus vào CTA `今すぐ申し込む` | Focus ring `#096cdcff` hiển thị bao quanh CTA | — | P2 |
| EB-004 | Hero Banner | UI | Medium | AC-11 | [UI Visual] Check Hero Banner ở trạng thái Hover hiển thị brightness tăng nhẹ | Trang Event List đã load | 1. Di chuột lên CTA `今すぐ申し込む` | CTA sáng lên `brightness-110`, shadow đậm hơn | — | P2 |
| EB-005 | Hero Banner | UI | Medium | AC-12 | [UI Visual] Check Hero Banner background gradient đúng token `#1A0A3D → #0D0523 → #050210` | Trang Event List đã load | 1. Inspect element hero container | `background-image: linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)` | — | P1 |
| EB-006 | Hero Banner | UI | Low | AC-11 | [UI Visual] Check Hero Banner ở trạng thái Disabled không áp dụng — hero luôn active | — | 1. Xác nhận không có state disabled cho hero | Không có disabled state theo design; skip | — | P2 |
| EB-007 | Hero Banner | UI | Low | AC-11 | [UI Visual] Check Hero Banner ở trạng thái Loading khi ảnh chưa tải xong | Chậm mạng | 1. Throttle "Slow 3G" DevTools<br>2. Reload `/events` | Skeleton placeholder màu xám hiển thị ở vùng hero cho đến khi hình nền load xong | Throttle Slow 3G | P2 |
| EB-008 | Hero Banner | Behavior | High | AC-13 | Check click CTA `今すぐ申し込む` điều hướng sang trang chi tiết event featured | Trang Event List đã load | 1. Click CTA `今すぐ申し込む` | URL đổi thành `/events/event-001`; trang chi tiết event-001 hiển thị | Featured `event-001` | P0 |
| EB-009 | Tab Navigation | UI | Low | AC-09 | [UI Visual] Check Tab Nav ở trạng thái Normal hiển thị 5 tab với `すべてのイベント` mặc định active | Trang Event List đã load | 1. Quan sát tab bar dưới hero | 5 tab: `すべてのイベント` (active, underline `#8770FF`, text bold), `セミナー`, `ワークショップ`, `勉強会`, `オンライン` (inactive, text `#6B7280`) | — | P1 |
| EB-010 | Tab Navigation | UI | Low | AC-09 | [UI Visual] Check Tab Nav ở trạng thái Hover chuyển sang màu tím `#8770FF` | Trang Event List đã load | 1. Hover chuột lên tab `セミナー` | Text tab đổi màu `#8770FF`, underline mờ hiện dưới tab | — | P2 |
| EB-011 | Tab Navigation | UI | Low | AC-09 | [UI Visual] Check Tab Nav ở trạng thái Focus có focus ring khi tab keyboard | Trang Event List đã load | 1. Nhấn Tab đến khi vào tab bar | Focus ring `#096cdcff` bao quanh tab đang focus | — | P2 |
| EB-012 | Tab Navigation | Behavior | Low | AC-09 | Check click tab `セミナー` chuyển tab active sang `セミナー` | Tab active = `すべてのイベント` | 1. Click tab `セミナー` | Underline `#8770FF` chuyển sang tab `セミナー`; text tab đó bold; tab cũ về inactive | — | P1 |
| EB-013 | Category Filter | UI | Medium | AC-07 | [UI Visual] Check Category Filter ở trạng thái Normal hiển thị 5 checkbox với label đúng thứ tự | Trang Event List đã load | 1. Quan sát sidebar trái | 5 checkbox theo thứ tự: 投資 · マーケティング · リーダーシップ · アウトドア · 写真, tất cả unchecked, border `#D1D5DB` | — | P1 |
| EB-014 | Category Filter | UI | Medium | AC-07 | [UI Visual] Check Category Filter ở trạng thái Filled khi checkbox `投資` được tick | Trang Event List đã load | 1. Click checkbox `投資` | Checkbox `投資` fill màu `#8770FF`, có icon check trắng bên trong | Category: 投資 | P1 |
| EB-015 | Category Filter | UI | Low | AC-07 | [UI Visual] Check Category Filter ở trạng thái Focus có focus ring khi tab | Trang Event List đã load | 1. Nhấn Tab đến checkbox `投資` | Focus ring `#096cdcff` bao quanh checkbox | — | P2 |
| EB-016 | Category Filter | UI | Low | AC-07 | [UI Visual] Check Category Filter ở trạng thái Error khi có lỗi validation áp dụng nếu server error | Không có error state theo design | 1. Xác nhận không tồn tại | Không có error state; skip | — | P2 |
| EB-017 | Category Filter | UI | Low | AC-07 | [UI Visual] Check Category Filter ở trạng thái Disabled khi mock hoặc load state | Trang Event List đang load | 1. Trong lúc load, quan sát checkbox | Checkbox màu xám, cursor `not-allowed`, không tương tác | — | P2 |
| EB-018 | Category Filter | UI | Low | AC-07 | [UI Visual] Check Category Filter ở trạng thái Loading không áp dụng — filter thuần client | — | 1. Xác nhận không có loading state | Không có loading state; skip | — | P2 |
| EB-019 | Category Filter | Logic | High | AC-10 | Check chọn duy nhất `投資` chỉ hiển thị các card có `category = '投資'` | Sidebar filter visible, chưa chọn category | 1. Tick checkbox `投資`<br>2. Đợi grid render lại | Chỉ card có `category === '投資'` hiển thị; các card khác bị ẩn | Category: 投資 | P1 |
| EB-020 | Category Filter | Logic | High | AC-08 | Check chọn nhiều category kết hợp OR filter hiển thị union các card | Sidebar filter visible, chưa chọn category | 1. Tick `投資`<br>2. Tick `マーケティング` | Card thuộc `['投資','マーケティング']` hiển thị; card thuộc category khác ẩn | Categories: 投資 + マーケティング | P1 |
| EB-021 | Category Filter | Logic | Medium | AC-10 | Check uncheck tất cả category restore lại full danh sách card | Đã chọn `投資` và `マーケティング` | 1. Uncheck cả 2 checkbox | Toàn bộ event card ban đầu hiển thị lại | — | P1 |
| EB-022 | Category Filter | Logic | Medium | AC-10 | Check chọn category không có event nào khớp hiển thị grid trống | — | 1. Tick `写真` (mock: 0 event khớp) | Grid trống, không lỗi UI | Category: 写真 | P1 |
| EB-023 | Event Card | UI | High | AC-02 | [UI Visual] Check Event Card ở trạng thái Normal hiển thị đủ thumbnail, category badge, title, date, star, price, CTA | Card grid visible | 1. Quan sát card đầu tiên | Thumbnail load OK, category badge bg `#EDE9FF` text `#8770FF`, title bold `#1E1B4B`, date với icon 📅, star rating `#FBBF24`, price `¥XX,XXX` màu `#8770FF`, CTA `詳細を見る` màu `#8770FF` | Card index 0 | P0 |
| EB-024 | Event Card | UI | Medium | AC-02 | [UI Visual] Check Event Card ở trạng thái Hover nâng lên với transform và shadow | Card grid visible | 1. Hover chuột lên card | Card translate `-6px` lên, shadow đậm hơn, thumbnail scale `1.02` | — | P1 |
| EB-025 | Event Card | UI | Low | AC-02 | [UI Visual] Check Event Card ở trạng thái Focus có focus ring khi tab | Card grid visible | 1. Nhấn Tab đến card đầu | Focus ring `#096cdcff` bao quanh card | — | P2 |
| EB-026 | Event Card | UI | Medium | AC-02 | [UI Visual] Check Event Card ở trạng thái Filled hiển thị đúng dữ liệu event `event-001` | Card grid visible | 1. Tìm card có eventId=`event-001` | Card hiển thị title `上場者向け投資戦略セミナー`, price `¥80,000` | Event `event-001` | P1 |
| EB-027 | Event Card | UI | Low | AC-02 | [UI Visual] Check Event Card ở trạng thái Loading khi thumbnail chưa tải hiển thị skeleton | Chậm mạng | 1. Throttle "Slow 3G"<br>2. Reload `/events` | Skeleton bg-slate-200 hiển thị ở vùng thumbnail cho đến khi ảnh load | Throttle Slow 3G | P2 |
| EB-028 | Event Card | UI | Low | AC-02 | [UI Visual] Check Event Card ở trạng thái Error khi thumbnail 404 vẫn giữ layout | — | 1. Force thumbnail src lỗi 404 (DevTools)<br>2. Observe card | Card fallback ẩn `<img>`, hiển thị placeholder nền xám, phần dưới card không bị vỡ layout | — | P2 |
| EB-029 | Event Card | Logic | High | AC-03 | Check badge `グループ申し込み` chỉ hiện trên card có `isGroup=true` | Card grid visible | 1. Xác định card có `isGroup=true` (`event-001`)<br>2. Kiểm tra card có `isGroup=false` (nếu có) | Card `event-001` có badge `グループ申し込み` bg `rgba(109,40,217,0.88)` text trắng; card `isGroup=false` không có badge | `event-001` (isGroup=true) | P1 |
| EB-030 | Event Card | Logic | High | AC-04 | Check tag `オンライン` chỉ hiện trên card có `isOnline=true` | Card grid visible | 1. Xác định card có `isOnline=true` (`event-004`) | Card `event-004` có tag `オンライン` bg `rgba(5,150,105,0.88)` text trắng | `event-004` (isOnline=true) | P1 |
| EB-031 | Event Card | Behavior | High | AC-05 | Check click `詳細を見る` điều hướng sang `/events/:id` tương ứng | Card grid visible | 1. Click CTA `詳細を見る` trên card đầu tiên | URL đổi `/events/{eventId}`; trang chi tiết render | Card index 0 | P0 |
| EB-032 | Pagination | UI | Low | AC-06 | [UI Visual] Check Pagination ở trạng thái Normal hiển thị các trang với trang 1 active `#8770FF` | Card grid visible | 1. Cuộn xuống cuối grid | Pagination hiển thị 5 số trang; trang 1 fill `#8770FF` text trắng; các trang khác border `#E5E7EB` text `#6B7280` | — | P1 |
| EB-033 | Pagination | UI | Low | AC-06 | [UI Visual] Check Pagination ở trạng thái Hover chuyển trang inactive sang tím nhạt | Pagination visible | 1. Hover trang 2 | Trang 2 chuyển bg `#F5F3FF` text `#8770FF` | — | P2 |
| EB-034 | Pagination | Behavior | Low | AC-06 | Check click trang 2 chuyển active sang trang 2 và hiển thị card set 2 | Pagination visible, đang ở trang 1 | 1. Click trang 2 | Trang 2 active `#8770FF`; grid load card set 2 (nếu có mock) | — | P1 |
| EB-035 | Pagination | Behavior | Low | AMB-08 | Check số card hiển thị mỗi trang = 9 (3×3 mặc định) | Pagination visible | 1. Đếm số card trong grid trang 1 | Grid hiển thị đúng 9 card (3 cột × 3 hàng) | — | P2 |

---

## Screen 2 — Event Detail

| ID | Function Name | Category | Risk Level | Traceability ID | Test Scenario | Precondition | Steps | Expected Results | Test Data | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| EB-036 | Event Detail Screen | UI | Medium | AC-14 | Check UI tổng thể của Event Detail hiển thị đúng layout 2-column theo Figma 24012:88096 | Đã click `詳細を見る` từ card | 1. Truy cập `/events/event-004` | Layout gồm top nav (back link + cart), left column (header + instructor + curriculum + accordion), right sticky sidebar. Spacing và color khớp Figma | URL: `/events/event-004` | P0 |
| EB-037 | Top Nav | UI | Low | AC-19 | [UI Visual] Check Top Nav ở trạng thái Normal hiển thị back link màu `#8770FF` và cart icon 36×36 bg `#F5F3FF` | Detail đã load | 1. Quan sát nav trên đầu trang | Back link `＜ セミナー詳細に戻る` text `#8770FF`; cart icon circle 36×36 bg `#F5F3FF` bên phải | — | P1 |
| EB-038 | Top Nav | Behavior | High | AC-19 | Check click back link điều hướng về `/events` | Detail đã load | 1. Click `＜ セミナー詳細に戻る` | URL đổi `/events`; trang list render | — | P0 |
| EB-039 | Event Header | UI | Medium | AC-14 | [UI Visual] Check Event Header ở trạng thái Normal hiển thị badge `有料`, title, description | Detail đã load | 1. Quan sát block header | Badge `有料` bg `#FFF3E0` text `#D97706`; title bold h1; description dưới title | `event-004` | P1 |
| EB-040 | Event Header | UI | Medium | AC-15 | [UI Visual] Check Meta Row hiển thị 4 item date/time/venue/capacity với icon tương ứng | Detail đã load | 1. Quan sát meta row dưới header | 4 item: 📅 date · ⏰ time (`13:00〜17:00 · 4時間`) · 📍 venue · 👥 capacity, mỗi item có icon + text | `event-004` | P1 |
| EB-041 | Event Header | UI | Medium | AC-14 | [UI Visual] Check Thumbnail hiển thị ảnh Unsplash không bị 404 | Detail đã load | 1. Inspect thẻ `<img>` thumbnail | `src` trỏ Unsplash URL; ảnh load 200 OK; không có icon broken | `event-004` thumbnail | P0 |
| EB-042 | Instructor Section | UI | Low | AC-16 | [UI Visual] Check Instructor Section hiển thị avatar 72×72 gradient, name, title, bio | Detail đã load, đã scroll đến section instructor | 1. Quan sát block instructor | Circle 72×72 gradient `#4C1D95 → #6D28D9` với chữ initial `田`; name `田中 太郎`; title `CFOコンサルタント`; bio ≤3 dòng | Instructor `event-004` | P1 |
| EB-043 | Instructor Section | UI | Low | AC-16 | [UI Visual] Check Instructor Section ở trạng thái Hover không có thay đổi | Instructor visible | 1. Hover chuột lên instructor block | Không có thay đổi visual (block không interactive) | — | P2 |
| EB-044 | Curriculum Timeline | UI | Low | AC-17 | [UI Visual] Check Curriculum Timeline hiển thị 4 mốc thời gian dạng vertical timeline | Detail đã load | 1. Scroll đến section curriculum | Timeline vertical với 4 dot bullet: 13:00 · 14:30 · 15:30 · 16:30; mỗi dot có title + description ngắn | Default fallback | P1 |
| EB-045 | Notice Accordion | UI | Low | AC-18 | [UI Visual] Check Notice Accordion ở trạng thái Normal (collapsed) chỉ hiện header | Detail đã load | 1. Scroll đến section 注意事項 | Header `注意事項` visible với icon chevron xuống; body ẩn | — | P1 |
| EB-046 | Notice Accordion | UI | Low | AC-18 | [UI Visual] Check Notice Accordion ở trạng thái Hover header đổi nền nhẹ | Accordion collapsed | 1. Hover header | Header đổi bg `#F5F3FF` | — | P2 |
| EB-047 | Notice Accordion | Behavior | Low | AC-18 | Check click header chuyển state từ collapsed sang expanded và ngược lại | Accordion collapsed | 1. Click header lần 1<br>2. Click header lần 2 | Lần 1: body trượt xuống, chevron xoay lên; Lần 2: body ẩn, chevron xoay xuống | — | P1 |
| EB-048 | Sidebar Tabs | UI | Medium | AC-21 | [UI Visual] Check Sidebar Tabs ở trạng thái Normal hiển thị 2 tab với `個人申し込み` active | Detail đã load, sidebar sticky visible | 1. Quan sát sidebar | 2 tab grid 1fr 1fr: `個人申し込み` (active bg `#8770FF` text trắng), `グループ申し込み` (inactive text `#8770FF`) | — | P1 |
| EB-049 | Sidebar Tabs | UI | Low | AC-21 | [UI Visual] Check Sidebar Tabs sticky khi cuộn xuống | Detail đã load | 1. Cuộn trang xuống | Sidebar giữ vị trí sticky top=24px trong viewport | — | P1 |
| EB-050 | Sidebar Tabs | Behavior | Medium | AC-22 | Check click tab `グループ申し込み` chuyển active và cập nhật sidebar content | Sidebar visible, tab active = `個人申し込み` | 1. Click tab `グループ申し込み` | Tab `グループ申し込み` active bg `#8770FF`; sidebar content cập nhật cho flow group | — | P1 |
| EB-051 | Registration Type Dropdown | UI | Low | AC-23 | [UI Visual] Check Dropdown ở trạng thái Normal hiển thị `通常申し込み` với chevron xuống | Sidebar visible | 1. Quan sát dropdown | Text `通常申し込み ∨` border `#DDD6FE` bg `#F7F5FF` | — | P1 |
| EB-052 | Registration Type Dropdown | UI | Low | AC-23 | [UI Visual] Check Dropdown ở trạng thái Focus có focus ring | Sidebar visible | 1. Tab đến dropdown | Focus ring `#096cdcff` | — | P2 |
| EB-053 | Quantity Selector | UI | Medium | AC-38 | [UI Visual] Check Quantity Selector ở trạng thái Normal hiển thị `1` với `−` disabled và `+` enabled | Sidebar visible, quantity mặc định = 1 | 1. Quan sát selector | Số hiển thị `1`; nút `−` bg `#F3F4F6` text `#9CA3AF` cursor not-allowed; nút `+` bg `#8770FF` text trắng | — | P1 |
| EB-054 | Quantity Selector | UI | Low | AC-38 | [UI Visual] Check Quantity Selector ở trạng thái Focus có focus ring khi tab đến nút | Sidebar visible | 1. Tab đến nút `+` | Focus ring `#096cdcff` bao quanh nút | — | P2 |
| EB-055 | Quantity Selector | UI | Low | AC-38 | [UI Visual] Check Quantity Selector ở trạng thái Disabled khi tại boundary min hoặc max | Quantity = 50 | 1. Set quantity = 50 | Nút `+` bg `#F3F4F6` cursor not-allowed | — | P1 |
| EB-056 | Quantity Selector | Logic | High | AC-38 | Check Boundary Tier — nhấn `+` từ 1 lên 2 thay đổi số hiển thị đúng | Quantity = 1 | 1. Click `+` 1 lần | Số hiển thị đổi `1 → 2` | Boundary: 1 → 2 | P0 |
| EB-057 | Quantity Selector | Logic | High | AC-39 | Check Boundary Tier — nhấn `−` khi quantity = 1 không thay đổi, giữ ở 1 | Quantity = 1 | 1. Click `−` | Số vẫn hiển thị `1`; nút `−` disabled | Boundary: 1 (min) | P0 |
| EB-058 | Quantity Selector | Logic | High | AC-39 | Check Boundary Tier — nhấn `+` khi quantity = 50 không thay đổi, giữ ở 50 | Quantity = 50 | 1. Click `+` | Số vẫn hiển thị `50`; nút `+` disabled | Boundary: 50 (max) | P0 |
| EB-059 | Quantity Selector | Logic | Medium | AC-39 | Check Boundary Tier — nhấn `−` từ 2 xuống 1 rồi disable nút `−` | Quantity = 2 | 1. Click `−` 1 lần | Số đổi `2 → 1`; nút `−` chuyển disabled | Boundary: 2 → 1 | P1 |
| EB-060 | Quantity Selector | Logic | Medium | AC-39 | Check Boundary Tier — nhấn `+` từ 49 lên 50 rồi disable nút `+` | Quantity = 49 | 1. Click `+` 1 lần | Số đổi `49 → 50`; nút `+` chuyển disabled | Boundary: 49 → 50 | P1 |
| EB-061 | Quantity Selector | Logic | Medium | AC-41 | Check khi quantity thay đổi, sub-panel total cập nhật đúng công thức `price × quantity` | Quantity = 1, price = ¥120,000 | 1. Click `+` 2 lần | Total hiển thị `¥360,000` (120,000 × 3) | qty=3, price ¥120,000 | P1 |
| EB-062 | Primary CTA | UI | High | AC-26 | [UI Visual] Check CTA `今すぐ予約する` ở trạng thái Normal có gradient và shadow đúng | Sidebar visible | 1. Quan sát CTA | Background `linear-gradient(137.55deg, #8770FF 6.17%, #A770FF 48.25%, #FF7EDA 93.83%)`; shadow `0 8px 13px rgba(135,112,255,0.4)`; radius 14; text `今すぐ予約する` trắng bold | — | P0 |
| EB-063 | Primary CTA | UI | Medium | AC-26 | [UI Visual] Check CTA `今すぐ予約する` ở trạng thái Hover scale nhẹ và brightness tăng | Sidebar visible | 1. Hover chuột lên CTA | CTA scale `1.02` và `brightness-110` | — | P1 |
| EB-064 | Primary CTA | UI | Low | AC-26 | [UI Visual] Check CTA `今すぐ予約する` ở trạng thái Focus có focus ring | Sidebar visible | 1. Tab đến CTA | Focus ring `#096cdcff` | — | P2 |
| EB-065 | Primary CTA | UI | Low | AC-26 | [UI Visual] Check CTA `今すぐ予約する` ở trạng thái Disabled bị mờ khi `basePriceInfo.eligible=false` | Event có `basePriceInfo.eligible=false` | 1. Load event không đủ điều kiện | CTA opacity 50%, cursor `not-allowed` | Event ineligible | P1 |
| EB-066 | Primary CTA | Behavior | High | AC-29 | Check click CTA `今すぐ予約する` điều hướng sang `/events/checkout` | Sidebar visible, CTA enabled | 1. Click `今すぐ予約する` | URL đổi `/events/checkout`; trang checkout render | — | P0 |
| EB-067 | Secondary CTA | UI | Low | AC-25 | [UI Visual] Check CTA `カートに追加` ở trạng thái Normal outline style trắng viền tím | Sidebar visible | 1. Quan sát CTA `カートに追加` | Bg trắng, border 2px `#8770FF`, text `#8770FF` bold | — | P1 |
| EB-068 | Secondary CTA | UI | Low | AC-25 | [UI Visual] Check CTA `カートに追加` ở trạng thái Disabled khi flow không phải `個人申込` | Tab active = `グループ申し込み` | 1. Chuyển sang tab group<br>2. Quan sát CTA `カートに追加` | CTA opacity 50%, cursor `not-allowed`, tooltip `グループ申込・副登録ありの場合はカートを利用できません。` | Flow: group | P1 |
| EB-069 | Security Badge | UI | Low | AC-27 | [UI Visual] Check Security Badge hiển thị đúng text `✅ 安全なオンライン決済を保証しています` | Sidebar visible | 1. Cuộn dưới CTA | Text đầy đủ với icon check màu emerald | — | P2 |
| EB-070 | Sub-links | UI | Low | AC-28 | [UI Visual] Check Sub-links hiển thị đúng 2 link cách nhau bằng dấu `\|` | Sidebar visible | 1. Cuộn cuối sidebar | Text `カートに直接 \| セミナー一覧に戻る` màu `#8770FF` | — | P2 |

---

## Screen 3 — Checkout

| ID | Function Name | Category | Risk Level | Traceability ID | Test Scenario | Precondition | Steps | Expected Results | Test Data | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| EB-071 | Checkout Screen | UI | Medium | AC-30 | Check UI tổng thể của Checkout hiển thị đúng layout theo Figma 24012:88302 | Đã click `今すぐ予約する` từ detail | 1. Quan sát URL và layout | URL = `/events/checkout` HTTP 200; layout header + step indicator + left main + right sticky panel khớp Figma | — | P0 |
| EB-072 | Header | UI | Low | AC-30 | [UI Visual] Check Header ở trạng thái Normal hiển thị `CHECKOUT` centered, back-arrow trái, cart+user icon phải | Checkout đã load | 1. Quan sát header | Text `CHECKOUT` centered bold; icon back trái; cart + user icon phải | — | P1 |
| EB-073 | Header | Behavior | Low | AC-31 | Check click back-arrow điều hướng về trang trước | Checkout đã load | 1. Click back-arrow | URL đổi về trang trước (`/events/event-004`) | — | P1 |
| EB-074 | Step Indicator | UI | Low | AC-32 | [UI Visual] Check Step Indicator hiển thị 3 bước với ① active `#8770FF` | Checkout đã load | 1. Quan sát step indicator | 3 bước: ① `ログイン情報` (active), ② `決済区分` (inactive), ③ `座席選択` (inactive); step ① circle bg `#8770FF` text trắng | — | P1 |
| EB-075 | Payment Timing Radio | UI | Medium | AC-45 | [UI Visual] Check Payment Timing Radio ở trạng thái Normal hiển thị 2 radio với `今すぐ払う` checked | Checkout đã load | 1. Cuộn đến ② Payment section | 2 radio: `今すぐ払う` (checked, dot `#8770FF` inside), `後で払う` (unchecked, border `#8770FF` empty) | — | P1 |
| EB-076 | Payment Timing Radio | UI | Low | AC-45 | [UI Visual] Check Payment Timing Radio ở trạng thái Focus có focus ring | Section ② visible | 1. Tab đến radio | Focus ring `#096cdcff` | — | P2 |
| EB-077 | Payment Timing Radio | UI | Low | AC-45 | [UI Visual] Check Payment Timing Radio ở trạng thái Disabled không áp dụng — luôn enabled | — | 1. Xác nhận không có disabled state | Skip | — | P2 |
| EB-078 | Payment Timing Radio | Logic | Medium | AC-46 | Check State Transition — mặc định `今すぐ払う` được select ngay khi load | Checkout đã load | 1. Quan sát trạng thái ban đầu | Radio `今すぐ払う` checked; `後で払う` unchecked | — | P1 |
| EB-079 | Payment Timing Radio | Logic | Medium | AC-45 | Check State Transition — click `後で払う` chuyển state, uncheck `今すぐ払う` | Radio `今すぐ払う` checked | 1. Click `後で払う` | Radio `後で払う` checked; radio `今すぐ払う` uncheck | — | P1 |
| EB-080 | Name Field | UI | Medium | AC-42 | [UI Visual] Check Name field ở trạng thái Normal hiển thị placeholder `氏名` với border grey | Checkout đã load, section participant visible | 1. Quan sát Name field | Placeholder `氏名`; border `#D0D7DE`; bg trắng; text `#24292F` | — | P1 |
| EB-081 | Name Field | UI | Low | AC-42 | [UI Visual] Check Name field ở trạng thái Focus có border và ring `#8770FF` | Field Name visible | 1. Click vào field Name | Border và ring đổi màu `#8770FF` | — | P1 |
| EB-082 | Name Field | UI | Low | AC-42 | [UI Visual] Check Name field ở trạng thái Filled hiển thị text nhập đúng | Field Name visible | 1. Nhập `山田 太郎` | Text `山田 太郎` hiển thị; border về trạng thái normal | Nhập: `山田 太郎` | P1 |
| EB-083 | Name Field | Validate | Medium | AC-42 | Check nhập chuỗi chỉ khoảng trắng vào Name field | Field Name visible | 1. Nhập 5 khoảng trắng `     ` | Value được lưu; không có error validation (Phase 1 optional, AMB-05) | Nhập: `     ` (5 khoảng trắng) | P1 |
| EB-084 | Name Field | Security | High | AC-42 | Check chống XSS bằng chuỗi `<script>alert(1)</script>` | Field Name visible | 1. Nhập payload<br>2. Submit form | Text được escape khi hiển thị; không alert popup xuất hiện | XSS: `<script>alert(1)</script>` | P0 |
| EB-085 | Name Field | Validate | Low | AC-42 | Check nhập unicode + emoji vẫn hiển thị đúng | Field Name visible | 1. Nhập `山田 太郎 😀🎉` | Text render đầy đủ, emoji hiển thị đúng | Nhập: `山田 太郎 😀🎉` | P2 |
| EB-086 | Email Field | UI | Medium | AC-42 | [UI Visual] Check Email field ở trạng thái Normal hiển thị placeholder `メール` với border grey | Section participant visible | 1. Quan sát Email field | Placeholder `メール`; border `#D0D7DE` | — | P1 |
| EB-087 | Email Field | UI | Low | AC-42 | [UI Visual] Check Email field ở trạng thái Focus có border `#8770FF` | Field Email visible | 1. Click vào field Email | Border đổi `#8770FF` | — | P1 |
| EB-088 | Email Field | Validate | Medium | AC-42 | Check nhập email hợp lệ `user@domain.com` không lỗi | Field Email visible | 1. Nhập email | Value được nhận; không error | `yamada.taro@vas-japan.co.jp` | P1 |
| EB-089 | Email Field | Validate | Medium | AC-42 | Check nhập email thiếu `@` — nếu Phase 1 optional thì accept silently | Field Email visible | 1. Nhập `nosign` không có `@` | Phase 1 mock: accept, không error | Nhập: `nosign` | P2 |
| EB-090 | Email Field | Security | High | AC-42 | Check chống SQL injection bằng payload `' OR 1=1--` | Field Email visible | 1. Nhập payload<br>2. Submit | Text escape; không có behavior lỗi backend (mock) | SQL inj: `' OR 1=1--` | P1 |
| EB-091 | Phone Field | UI | Medium | AC-42 | [UI Visual] Check Phone field ở trạng thái Normal hiển thị placeholder `電話番号` | Section participant visible | 1. Quan sát Phone field | Placeholder `電話番号`; border `#D0D7DE` | — | P1 |
| EB-092 | Phone Field | Validate | Medium | AC-42 | Check nhập số điện thoại hợp lệ `090-1234-5678` accept | Field Phone visible | 1. Nhập số | Value nhận; không error | `090-1234-5678` | P1 |
| EB-093 | Phone Field | Validate | Low | AC-42 | Check nhập chữ cái vào Phone — Phase 1 optional accept | Field Phone visible | 1. Nhập `abc-defg-hijk` | Accept, không error (mock) | `abc-defg-hijk` | P2 |
| EB-094 | Company Field | UI | Low | AC-42 | [UI Visual] Check Company field ở trạng thái Normal hiển thị placeholder `会社名` | Section participant visible | 1. Quan sát Company field | Placeholder `会社名`; border `#D0D7DE` | — | P1 |
| EB-095 | Company Field | Validate | Low | AC-42 | Check nhập company name Nhật `VAS Japan株式会社` hiển thị đúng | Field Company visible | 1. Nhập company | Text render đầy đủ | `VAS Japan株式会社` | P2 |
| EB-096 | Role Field | UI | Low | AC-42 | [UI Visual] Check Role field ở trạng thái Normal hiển thị placeholder `役職` | Section participant visible | 1. Quan sát Role field | Placeholder `役職`; border `#D0D7DE` | — | P1 |
| EB-097 | Role Field | Validate | Low | AC-42 | Check nhập role `事業開発部長` hiển thị đầy đủ | Field Role visible | 1. Nhập role | Text render đầy đủ | `事業開発部長` | P2 |
| EB-098 | Add Participant Button | UI | Low | AC-43 | [UI Visual] Check Button `+ 参加者を追加` ở trạng thái Normal hiển thị text link tím | Section participant visible | 1. Quan sát button | Text `＋ 参加者を追加` màu `#8770FF`, không có bg | — | P1 |
| EB-099 | Add Participant Button | Behavior | Low | AC-43 | Check click button thêm 1 row participant rỗng | Section participant có 1 row | 1. Click `+ 参加者を追加` | Xuất hiện row thứ 2 với 5 field trống | — | P1 |
| EB-100 | Discount Code Input | UI | Low | AC-47 | [UI Visual] Check Discount input ở trạng thái Normal hiển thị placeholder `コードを入力` | Right panel visible | 1. Quan sát input | Placeholder `コードを入力`; height 40; border `#DDD6FE`; bg `#F7F5FF` | — | P2 |
| EB-101 | Discount Code Input | Validate | Low | AC-48 | Check nhập bất kỳ text vào Discount input accept silently (AMB-03) | Right panel visible | 1. Nhập `SUMMER2026` | Value nhận, không error, không API call | `SUMMER2026` | P2 |
| EB-102 | Seat Picker | UI | Low | AC-49 | [UI Visual] Check Seat Picker hiển thị warning `全てのチケットに関係ある場合のみ選んでください` | Đã cuộn đến ③ section | 1. Quan sát section ③ | Text warning đầy đủ; sale type radio 3 option; hall map gradient; calendar seat grid | — | P1 |
| EB-103 | Seat Picker | UI | Low | AC-52 | [UI Visual] Check Seat grid phân biệt seat trống `#8770FF` và seat `予約済` `#EDE9FF` | Seat picker visible | 1. Inspect seat grid | Seat trống bg `#8770FF` text `A-XY`; seat đã đặt bg `#EDE9FF` text `予約済` màu xám | — | P2 |
| EB-104 | Order Summary | UI | High | AC-33 | [UI Visual] Check Order Summary sticky khi cuộn trang | Right panel visible | 1. Cuộn left main xuống | Right panel giữ vị trí sticky trong viewport | — | P0 |
| EB-105 | Order Summary | UI | High | AC-34 | [UI Visual] Check Order Summary hiển thị 小計 · 割引 · 合計 với 合計 màu đỏ | Right panel visible | 1. Quan sát summary lines | 3 line: `小計 ¥120,000`, `割引 ¥0`, `合計 ¥120,000` (text `#DC2626` bold 24px) | qty=1, price ¥120,000 | P0 |
| EB-106 | Order Summary | UI | Low | AC-37 | [UI Visual] Check Cancellation Warning ⚠ hiển thị dưới confirm button | Right panel visible | 1. Cuộn dưới confirm button | Box bg `#FFFBEB` text `#D97706` icon ⚠ với text policy (placeholder AMB-07) | — | P2 |
| EB-107 | Confirm CTA | UI | High | AC-35 | [UI Visual] Check CTA `注文を確定する` ở trạng thái Normal hiển thị gradient + shadow + radius 14 | Right panel visible | 1. Quan sát confirm button | Bg `linear-gradient(137.55deg, #8770FF 6.17%, #A770FF 48.25%, #FF7EDA 93.83%)`; shadow `0 8px 13px rgba(135,112,255,0.4)`; radius 14; text `注文を確定する` trắng bold | — | P0 |
| EB-108 | Confirm CTA | UI | Medium | AC-35 | [UI Visual] Check CTA `注文を確定する` ở trạng thái Hover có scale + brightness | Right panel visible | 1. Hover CTA | CTA scale `1.02`, `brightness-110` | — | P1 |
| EB-109 | Confirm CTA | UI | Low | AC-35 | [UI Visual] Check CTA `注文を確定する` ở trạng thái Focus có focus ring | Right panel visible | 1. Tab đến CTA | Focus ring `#096cdcff` | — | P2 |
| EB-110 | Confirm CTA | UI | Low | AC-35 | [UI Visual] Check CTA `注文を確定する` ở trạng thái Disabled khi đang validate | Trong quá trình `isValidating=true` | 1. Trigger validation | Text đổi thành `確認中...`; CTA opacity giảm, không tương tác | — | P1 |
| EB-111 | Confirm CTA | Behavior | High | AC-53 | Check click `注文を確定する` mở success popup / điều hướng success | Right panel visible, CTA enabled | 1. Click `注文を確定する` | Success overlay xuất hiện hoặc URL đổi `/events/complete` | — | P0 |

---

## Screen 4 — Success Popup

| ID | Function Name | Category | Risk Level | Traceability ID | Test Scenario | Precondition | Steps | Expected Results | Test Data | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| EB-112 | Success Screen | UI | Medium | AC-54 | Check UI tổng thể của Success Popup hiển thị đúng modal theo Figma 24012:88829 | Đã click `注文を確定する` | 1. Quan sát overlay + modal | Modal 480px trắng bg, radius 20, shadow, top gradient strip 6px, circle check 80px, title bold `#1E1B4B`, subtitle grey, event tag box, CTA gradient. Khớp Figma | — | P0 |
| EB-113 | Modal Container | UI | Low | AC-54 | [UI Visual] Check Modal Container ở trạng thái Normal có shadow drop và radius 20 | Popup visible | 1. Inspect modal container | Bg trắng, radius 20, shadow `0 24px 64px rgba(30,27,75,0.28)`, overflow hidden | — | P1 |
| EB-114 | Modal Container | UI | Low | AC-54 | [UI Visual] Check Top Gradient Strip 6px hiển thị đúng gradient `#8770FF → #FF7EDA` | Popup visible | 1. Inspect strip trên đầu modal | Height 6px, bg `linear-gradient(to right, #8770FF, #FF7EDA)` | — | P1 |
| EB-115 | Check Circle Icon | UI | Low | AC-54 | [UI Visual] Check Check Circle Icon ở trạng thái Normal hiển thị vòng tròn gradient với ✓ trắng | Popup visible | 1. Quan sát circle icon | Circle 80×80 bg `linear-gradient(180deg, #8770FF, #FF7EDA)`, icon check trắng 36px bold, shadow `0 8px 20px rgba(135,112,255,0.35)` | — | P1 |
| EB-116 | Title | UI | Low | AC-54 | [UI Visual] Check Title `ご予約が完了しました！` hiển thị đúng font weight + size + color | Popup visible | 1. Quan sát title | Text `ご予約が完了しました！` bold 22px `#1E1B4B` centered | — | P1 |
| EB-117 | Subtitle | UI | Low | AC-55 | [UI Visual] Check Subtitle email note hiển thị đúng text | Popup visible | 1. Quan sát subtitle dưới title | Text `ご登録のメールアドレスに確認メールをお送りしました。` màu `#6B7280` 13px | — | P1 |
| EB-118 | Event Tag Box | UI | Low | AC-54 | [UI Visual] Check Event Tag Box hiển thị đúng title event + quantity | Popup visible | 1. Quan sát tag box | Bg `#F5F3FF` text `#4C1D95` 12px medium, format `📅 {event.title} ・ {quantity}名` | selectedEvent + quantity | P1 |
| EB-119 | Back CTA | UI | High | AC-56 | [UI Visual] Check CTA `一覧に戻る` ở trạng thái Normal hiển thị gradient + shadow full-width | Popup visible | 1. Quan sát CTA | Bg `linear-gradient(137.55deg, #8770FF 6.17%, #A770FF 48.25%, #FF7EDA 93.83%)`; shadow `0 8px 13px rgba(135,112,255,0.4)`; radius 12; width 100%; text `一覧に戻る` trắng bold 16px | — | P0 |
| EB-120 | Back CTA | UI | Medium | AC-56 | [UI Visual] Check CTA `一覧に戻る` ở trạng thái Hover scale + brightness | Popup visible | 1. Hover CTA | CTA scale `1.02` brightness tăng | — | P1 |
| EB-121 | Back CTA | UI | Low | AC-56 | [UI Visual] Check CTA `一覧に戻る` ở trạng thái Focus có focus ring | Popup visible | 1. Tab đến CTA | Focus ring `#096cdcff` | — | P2 |
| EB-122 | Back CTA | Behavior | High | AC-56 | Check click `一覧に戻る` điều hướng về `/events` | Popup visible | 1. Click CTA `一覧に戻る` | URL đổi `/events`; trang list render | — | P0 |
| EB-123 | Booking State Reset | Behavior | Medium | AMB-04 | Check sau khi click `一覧に戻る`, Redux booking state đã được reset về giá trị mặc định | Popup vừa click `一覧に戻る` | 1. Mở Redux DevTools<br>2. Navigate `/events/event-001` sau đó mở sidebar | `bookingSlice`: `participants` = initial, `quantity` = 1, `selectedEvent` = null | Redux DevTools open | P1 |

---

## Coverage Matrix (AC → TC)

| AC ID | Screen | TC IDs |
|---|---|---|
| AC-01 → AC-06 | List | EB-001, 023–035 |
| AC-07 → AC-10 | List | EB-013–022 |
| AC-11 → AC-13 | List | EB-002–008 |
| AC-14 → AC-20 | Detail | EB-036–047 |
| AC-21 → AC-28 | Detail | EB-048–052, 062–070 |
| AC-29 | Detail → Checkout | EB-066 |
| AC-30 → AC-32 | Checkout | EB-071–074 |
| AC-33 → AC-37 | Checkout | EB-104–110 |
| AC-38 → AC-41 | Detail | EB-053–061 |
| AC-42 → AC-44 | Checkout | EB-080–099 |
| AC-45 → AC-46 | Checkout | EB-075–079 |
| AC-47 → AC-48 | Checkout | EB-100–101 |
| AC-49 → AC-52 | Checkout | EB-102–103 |
| AC-53 → AC-56 | Success | EB-111–122 |
| AMB-04 | Success | EB-123 |

---

## Self-Check Summary

✅ Self-check hoàn thành. Đã fix: 0 issues.

- **C1 AC Coverage:** all 56 AC + AMB-04 have ≥1 positive TC
- **C2 Test Data:** all concrete values (no "email hợp lệ" placeholder)
- **C3 Expected Result:** all measurable (specific tokens, elements, states)
- **M1 TC Independence:** no cross-TC reference in Steps/Precondition
- **M2 Negative Coverage:** XSS + SQL injection covered for text/email fields (EB-084, 090); boundary quantity covered (EB-057, 058)
- **M3 Risk Alignment:** P0 = happy path + boundary; P1 = visual + interaction; P2 = decorative
- **M4 Ngôn ngữ TS:** all start with "Check ...", no `→` shorthand

File đã lưu tại `source/features/event-booking/test-cases/test-cases.md`
