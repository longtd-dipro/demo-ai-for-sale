# お客様要件定義書 / Customer Requirements Brief / Yêu cầu từ khách hàng

**プロジェクト名 / Project Name / Tên dự án:** イベント予約プラットフォーム / Event Booking Platform / Nền tảng đặt chỗ sự kiện
**作成日 / Date / Ngày:** 2026-07-07
**依頼者 / Client / Khách hàng:** （株）VAS Japan

---

# 🇯🇵 日本語版

---

## 1. 背景・目的

弊社では、ビジネスセミナー・ワークショップ・勉強会を定期的に主催しています。
現在は電話・メールで参加申し込みを受け付けており、管理コストが高く、申込者の利便性も低い状況です。

**目的:** オンラインで申し込みが完結できる予約プラットフォームを構築し、参加者の利便性向上と運営コストの削減を実現する。

---

## 2. 対象ユーザー

| ユーザー種別 | 説明 |
|---|---|
| **一般参加者 (End User)** | セミナー・ワークショップに参加したい個人または企業担当者。PC・スマートフォンどちらからも利用可能。 |
| **管理者 (Admin)** | イベント情報の登録・管理、申込者リストの確認、売上集計を行う運営スタッフ。 |

---

## 3-1. イベント一覧画面

**ヒーローバナー（ページ最上部）**
- 注目イベントを大きくフィーチャー表示（タイトル、キャッチコピー、価格、「今すぐ」CTAボタン）
- パープル〜インディゴのグラデーション背景

**タブナビゲーション**
- 「すべてのイベント」タブを基本に、カテゴリ別タブを用意

**左サイドバー — フィルタ**
- カテゴリフィルタ（例: 投資、マーケティング、リーダーシップ、アウトドア、写真）
- 複数カテゴリ選択可能

**イベントカード（グリッドレイアウト）**
- サムネイル画像
- カテゴリタグ（バッジ形式）
- 「グループ申し込み」バッジ（グループ対応イベントのみ）
- 「オンライン」タグ（開催形式がオンラインの場合）
- イベントタイトル
- 開催日
- 評価（星マーク）
- 参加費（円表示）
- 「詳細を見る」ボタン（パープル）

**ページネーション**
- 一覧下部にページネーション表示

---

## 3-2. イベント詳細画面

**ナビゲーション**
- 左上: 「＜ セミナー詳細に戻る」の戻るリンク
- 右上: カートアイコン

**イベント基本情報**
- 「有料」バッジ表示
- イベントタイトル（大見出し）
- 短い説明文（1〜2行）
- 開催日 / 時間（開始〜終了・所要時間） / 会場名 / 定員

**講師プロフィール（左サイド）**
- 写真、氏名、肩書き、経歴テキスト

**カリキュラム / アジェンダ（タイムライン形式）**
- 13:00〜 イントロダクションと本コースのゴール
- 14:30〜 基礎理論の徹底解説
- 15:30〜 実践ワークショップ
- 16:30〜 Q&Aセッションと総括

**受講に関する注意事項（折りたたみ式）**
- キャンセルポリシー、持参物、オンライン受講条件など

**申し込みサイドバー（右側・スティッキー）**
- 「個人申し込み」/「グループ申し込み」切り替えタブ
- 申し込み種別ドロップダウン（通常申し込み）
- 参加数セレクター（ − / ＋ ボタン、最小1名）
- 参加費表示（¥80,000 / 1名）
- 「カートに追加」ボタン
- 「今すぐ予約する」ボタン（メインCTA、パープル）
- 「✅ 安全なオンライン決済を保証しています」セキュリティバッジ
- 「カートに直接 / セミナー一覧に戻る」サブリンク

---

## 3-3. 申し込み・チェックアウト画面

**ページ構成**
- ヘッダー中央: 「CHECKOUT」
- 左上: 戻るボタン / 右上: カート・ユーザーアイコン
- ステップインジケーター: ① ログイン情報 → ② 決済区分 → ③ 座席選択

**右側スティッキー注文サマリーパネル**
- 小計（¥440,000）
- 割引額（適用時）
- 合計金額（¥440,000、赤字強調）
- 「注文を確定する」ボタン（パープル、メインCTA）
- 「カートに直接 / セミナー一覧に戻る」リンク
- ⚠ 返金・キャンセルポリシーの警告文

**① ログイン情報**
- ログインユーザーの氏名・「✓ 確認済み」バッジを表示
- 「変更する」リンク

**② 決済区分**
- 「今すぐ払う」/ 「後で払う」の選択（ラジオボタン）

**お申し込み内容サマリー**
- イベント名、開催日、グループ人数

**グループ情報（折りたたみ展開）**

**申し込みタイプ（「どのようにご購入しますか?」）**
- ギフトとして購入（第三者への贈り物）
- 付帯で申し込む（他チケットとバンドル）— 選択時にパープルでハイライト

**購入数**
- − / ＋ ボタンで数量選択（例: 5名）
- 「最小1名 / 最大50名 / 残り47名」案内表示

**参加者情報フォーム**
- 参加者ごとに: 氏名、メール、電話番号、会社名、役職
- 「＋ 参加者を追加」ボタン

**③ 座席区分・座席選択**
- ⚠ 「全てのチケットに関係ある場合のみ選んでください」注意文
- 販売区分: 一般に販売 / 個別に申し込む / まとめて申し込む
- 座席選択UI: ホール全体マップ（例: メインホール、グラデーション表示）＋ カレンダー型シートピッカー（日付×列番号グリッド、空席/予約済を視覚的に区別）

**合計金額・割引**
- ¥400,000（大きく表示）
- 「ディスカウントコードを追加」入力欄

**支払い方法**
- クレジットカード（カード番号・有効期限・CVV・カード名義の入力フォーム）
- 銀行振込

**申し込み完了後: 成功ポップアップ**
- 「ご予約が完了しました！」メッセージ
- 確認メール送信の案内
- 「一覧に戻る」ボタン

---

## 4. 優先順位

| 機能 | 優先度 |
|---|---|
| ヒーローバナー付きイベント一覧 | 🔴 Must Have |
| カテゴリフィルタ・タブ | 🔴 Must Have |
| イベント詳細（カリキュラム・講師） | 🔴 Must Have |
| 個人申し込みチェックアウト | 🔴 Must Have |
| 右側スティッキー注文サマリー | 🔴 Must Have |
| 申し込み完了ポップアップ | 🔴 Must Have |
| グループ申し込み・購入数セレクター | 🟡 Should Have |
| 座席選択（ホールマップ＋カレンダー） | 🟡 Should Have |
| 割引コード入力 | 🟡 Should Have |
| ギフト購入・付帯申し込み | 🟢 Nice to Have |
| カート機能 | 🟢 Nice to Have |

---

# 🇬🇧 English Version

---

## 1. Background & Purpose

Our company regularly organizes business seminars, workshops, and study sessions.
Currently, registrations are handled by phone and email, resulting in high management costs and poor user experience.

**Objective:** Build an online booking platform where attendees can complete their registration entirely on the web, improving user experience and reducing operational costs.

---

## 2. Target Users

| User Type | Description |
|---|---|
| **End User** | Individuals or corporate representatives who want to attend seminars or workshops. Accessible from both PC and smartphone. |
| **Admin** | Operations staff who register and manage event information, review registrant lists, and compile sales reports. |

---

## 3-1. Event List Screen

**Hero Banner (top of page)**
- Featured event displayed prominently (title, tagline, price, "Register Now" CTA button)
- Purple-to-indigo gradient background

**Tab Navigation**
- Default tab: "All Events"; additional category-based tabs

**Left Sidebar — Filters**
- Category filter (e.g. Investment, Marketing, Leadership, Outdoor, Photography)
- Multiple category selection supported

**Event Cards (grid layout)**
- Thumbnail image
- Category tag (badge style)
- "Group Registration" badge (for group-eligible events only)
- "Online" tag (for online events)
- Event title
- Event date
- Star rating
- Participation fee (in Yen)
- "View Details" button (purple)

**Pagination**
- Pagination controls at the bottom of the list

---

## 3-2. Event Detail Screen

**Navigation**
- Top left: "＜ Back to Seminar List" link
- Top right: Cart icon

**Event Basic Information**
- "Paid" badge
- Event title (large heading)
- Short description (1–2 lines)
- Date / Time (start–end, duration) / Venue / Capacity

**Instructor Profile (left side)**
- Photo, name, title, bio text

**Curriculum / Agenda (timeline format)**
- 13:00– Introduction and course goals
- 14:30– In-depth theory session
- 15:30– Hands-on workshop
- 16:30– Q&A and wrap-up

**Notes / Precautions (accordion)**
- Cancellation policy, items to bring, online attendance requirements, etc.

**Booking Sidebar (right, sticky)**
- Toggle tabs: "Individual Registration" / "Group Registration"
- Registration type dropdown (Normal Registration)
- Participant count selector (− / ＋ buttons, minimum 1)
- Fee display (¥80,000 / person)
- "Add to Cart" button
- "Book Now" button (main CTA, purple)
- "✅ Secure online payment guaranteed" security badge
- Sub-links: "Go to Cart / Back to List"

---

## 3-3. Checkout Screen

**Page Layout**
- Header center: "CHECKOUT"
- Top left: Back button / Top right: Cart & user icons
- Step indicator: ① Login Info → ② Payment Type → ③ Seat Selection

**Right Sticky Order Summary Panel**
- Subtotal (¥440,000)
- Discount (if applied)
- Total (¥440,000, highlighted in red)
- "Confirm Order" button (purple, main CTA)
- Links: "Go to Cart / Back to List"
- ⚠ Refund & cancellation policy warning

**① Login Information**
- Display logged-in user's name with "✓ Verified" badge
- "Change" link

**② Payment Timing**
- Radio selection: "Pay Now" / "Pay Later"

**Order Summary**
- Event name, date, group size

**Group Information (expandable accordion)**

**Registration Type ("How would you like to purchase?")**
- Purchase as a gift (for a third party)
- Bundle registration (with another ticket) — highlighted in purple when selected

**Quantity**
- − / ＋ buttons to select number of participants (e.g. 5)
- Display: "Min 1 / Max 50 / 47 spots remaining"

**Participant Information Form**
- Per participant: name, email, phone number, company, job title
- "＋ Add Participant" button

**③ Seat Classification & Selection**
- ⚠ Notice: "Select only if applicable to all tickets"
- Sales type: General / Individual / Collective
- Seat selection UI: Full hall map (e.g. Main Hall, gradient display) + Calendar-style seat picker (date × row grid, visually distinguishing available / reserved seats)

**Total & Discount**
- ¥400,000 (displayed prominently)
- Discount code input field

**Payment Method**
- Credit card (card number, expiry date, CVV, cardholder name form)
- Bank transfer

**Post-completion: Success Popup**
- Message: "Your reservation is complete!"
- Notification that a confirmation email has been sent
- "Back to List" button

---

## 4. Priority

| Feature | Priority |
|---|---|
| Event list with hero banner | 🔴 Must Have |
| Category filter & tabs | 🔴 Must Have |
| Event detail (curriculum & instructor) | 🔴 Must Have |
| Individual checkout flow | 🔴 Must Have |
| Right sticky order summary panel | 🔴 Must Have |
| Booking success popup | 🔴 Must Have |
| Group registration & quantity selector | 🟡 Should Have |
| Seat selection (hall map + calendar) | 🟡 Should Have |
| Discount code input | 🟡 Should Have |
| Gift purchase & bundle registration | 🟢 Nice to Have |
| Cart feature | 🟢 Nice to Have |

---

# 🇻🇳 Phiên bản Tiếng Việt

---

## 1. Bối cảnh & Mục tiêu

Công ty chúng tôi thường xuyên tổ chức các seminar kinh doanh, workshop và buổi học nhóm.
Hiện tại việc đăng ký tham dự được thực hiện qua điện thoại và email, dẫn đến chi phí quản lý cao và trải nghiệm người dùng kém.

**Mục tiêu:** Xây dựng nền tảng đặt chỗ trực tuyến để người tham dự có thể đăng ký hoàn toàn trên web, giúp nâng cao trải nghiệm và giảm chi phí vận hành.

---

## 2. Đối tượng người dùng

| Loại người dùng | Mô tả |
|---|---|
| **Người dùng cuối (End User)** | Cá nhân hoặc đại diện doanh nghiệp muốn tham dự seminar/workshop. Sử dụng được cả PC và smartphone. |
| **Quản trị viên (Admin)** | Nhân viên vận hành — đăng ký/quản lý thông tin sự kiện, xem danh sách đăng ký, tổng hợp doanh thu. |

---

## 3-1. Màn hình danh sách sự kiện

**Hero Banner (đầu trang)**
- Hiển thị nổi bật 1 sự kiện được đề xuất (tiêu đề, tagline, giá, nút CTA "Đăng ký ngay")
- Nền gradient tím — indigo

**Tab navigation**
- Tab mặc định: "Tất cả sự kiện"; thêm tab theo từng danh mục

**Sidebar trái — Bộ lọc**
- Lọc theo danh mục (đầu tư, marketing, leadership, outdoor, nhiếp ảnh)
- Có thể chọn nhiều danh mục cùng lúc

**Thẻ sự kiện (grid layout)**
- Ảnh thumbnail
- Tag danh mục (dạng badge)
- Badge "グループ申し込み" (nếu sự kiện hỗ trợ đăng ký nhóm)
- Tag "オンライン" (nếu hình thức tổ chức là online)
- Tiêu đề sự kiện
- Ngày tổ chức
- Đánh giá sao
- Học phí (đơn vị Yen)
- Nút "Xem chi tiết" (màu tím)

**Phân trang**
- Hiển thị phân trang ở cuối danh sách

---

## 3-2. Màn hình chi tiết sự kiện

**Điều hướng**
- Góc trái trên: link "＜ Quay lại danh sách"
- Góc phải trên: icon giỏ hàng

**Thông tin cơ bản sự kiện**
- Badge "有料" (Có phí)
- Tiêu đề sự kiện (heading lớn)
- Mô tả ngắn (1–2 dòng)
- Ngày / Giờ (bắt đầu–kết thúc, tổng thời lượng) / Địa điểm / Sức chứa

**Hồ sơ giảng viên (bên trái)**
- Ảnh, tên, chức danh, tiểu sử

**Chương trình / Lịch trình (dạng timeline)**
- 13:00〜 Giới thiệu và mục tiêu khóa học
- 14:30〜 Lý thuyết chuyên sâu
- 15:30〜 Thực hành workshop
- 16:30〜 Q&A và tổng kết

**Lưu ý khi tham dự (dạng accordion)**
- Chính sách hủy, đồ cần mang theo, điều kiện tham dự online...

**Sidebar đặt chỗ (phải, sticky)**
- Tab chuyển đổi "Đăng ký cá nhân" / "Đăng ký nhóm"
- Dropdown loại đăng ký (Đăng ký thông thường)
- Bộ chọn số người (nút − / ＋, tối thiểu 1)
- Hiển thị học phí (¥80,000 / người)
- Nút "Thêm vào giỏ"
- Nút "Đặt chỗ ngay" (CTA chính, màu tím)
- Badge bảo mật "✅ Thanh toán trực tuyến an toàn được đảm bảo"
- Link phụ: "Vào giỏ hàng / Quay về danh sách"

---

## 3-3. Màn hình Checkout

**Cấu trúc trang**
- Header trung tâm: "CHECKOUT"
- Góc trái trên: nút quay lại / Góc phải trên: icon giỏ hàng + user
- Step indicator: ① Thông tin đăng nhập → ② Phân loại thanh toán → ③ Chọn chỗ ngồi

**Panel tóm tắt đơn hàng (phải, sticky)**
- Tạm tính (¥440,000)
- Giảm giá (nếu có)
- Tổng cộng (¥440,000, in đỏ, nổi bật)
- Nút "Xác nhận đặt chỗ" (màu tím, CTA chính)
- Link "Vào giỏ / Quay về danh sách"
- ⚠ Cảnh báo chính sách hủy/hoàn tiền

**① Thông tin đăng nhập**
- Hiển thị tên user và badge "✓ Đã xác nhận"
- Link "Thay đổi"

**② Phân loại thanh toán**
- Radio: "Thanh toán ngay" / "Thanh toán sau"

**Tóm tắt đơn đăng ký**
- Tên sự kiện, ngày, số người nhóm

**Thông tin nhóm (accordion mở rộng)**

**Loại đăng ký ("Bạn muốn mua như thế nào?")**
- Mua làm quà tặng (cho người khác)
- Đăng ký kèm/bundle — khi chọn thì highlight màu tím

**Số lượng**
- Nút − / ＋ chọn số người (ví dụ: 5)
- Hiển thị: "Tối thiểu 1 / Tối đa 50 / Còn lại 47 chỗ"

**Form thông tin người tham dự**
- Mỗi người: họ tên, email, SĐT, công ty, chức vụ
- Nút "＋ Thêm người tham dự"

**③ Phân loại & chọn chỗ ngồi**
- ⚠ Ghi chú: "Chỉ chọn khi liên quan đến tất cả vé"
- Loại bán: Bán đại trà / Đăng ký riêng lẻ / Đăng ký gộp
- UI chọn chỗ: Sơ đồ hội trường (gradient) + Calendar-style seat picker (grid ngày × ghế, phân biệt trống / đã đặt)

**Tổng tiền & Giảm giá**
- ¥400,000 (hiển thị lớn)
- Ô nhập mã giảm giá

**Phương thức thanh toán**
- Thẻ tín dụng (số thẻ, ngày hết hạn, CVV, tên chủ thẻ)
- Chuyển khoản ngân hàng

**Sau khi hoàn tất — Popup thành công**
- Thông báo: "ご予約が完了しました！ / Đặt chỗ thành công!"
- Thông báo email xác nhận đã được gửi
- Nút "Quay về danh sách"

---

## 4. Mức độ ưu tiên

| Tính năng | Ưu tiên |
|---|---|
| Danh sách sự kiện + hero banner | 🔴 Must Have |
| Bộ lọc danh mục + tab | 🔴 Must Have |
| Chi tiết sự kiện (chương trình + giảng viên) | 🔴 Must Have |
| Checkout đăng ký cá nhân | 🔴 Must Have |
| Panel tóm tắt đơn hàng sticky | 🔴 Must Have |
| Popup thành công sau đặt chỗ | 🔴 Must Have |
| Đăng ký nhóm + bộ chọn số lượng | 🟡 Should Have |
| Chọn chỗ ngồi (hall map + calendar) | 🟡 Should Have |
| Nhập mã giảm giá | 🟡 Should Have |
| Mua làm quà + đăng ký bundle | 🟢 Nice to Have |
| Giỏ hàng | 🟢 Nice to Have |

