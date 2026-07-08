# SPEC — Event Booking Feature

**Feature:** event-booking
**Client:** VAS Japan（株）
**BA:** AI Business Analyst
**Date:** 2026-07-07
**Status:** Draft

---

# 🇯🇵 日本語版

---

## 1. 概要

VAS Japanはビジネスセミナー・ワークショップ・勉強会を定期的に主催している。現在は電話・メールで受付を行っており、運営コストが高く利便性も低い。

**目的:** エンドユーザーがWeb上でイベントの閲覧・詳細確認・申し込みを完結できるオンライン予約プラットフォームを構築する。

**フェーズ1スコープ:**
- ✅ モックデータによるフロントエンドUI
- ✅ 4画面: 一覧 → 詳細 → チェックアウト → 成功ポップアップ
- ❌ バックエンドAPI連携（フェーズ2）
- ❌ 実決済処理（フェーズ2）
- ❌ 管理者画面（フェーズ2）

---

## 2. アクター

| アクター | 説明 | フェーズ1の権限 |
|---|---|---|
| **一般参加者 (End User)** | セミナー・ワークショップに参加したい個人または企業担当者。PC・スマートフォン両対応。 | イベント閲覧・詳細確認・申し込みフロー操作 |
| **管理者 (Admin)** | イベント情報の登録・管理、申込者リスト確認、売上集計を行う運営スタッフ。 | フェーズ1対象外 |

---

## 3. ユーザーストーリー

### US-01 — イベント一覧を閲覧する
> 一般参加者として、イベント一覧ページでセミナーやワークショップを探したい。そうすることで、興味のあるイベントを発見できる。

### US-02 — カテゴリでイベントを絞り込む
> 一般参加者として、カテゴリ（投資・マーケティング・リーダーシップ・アウトドア・写真）でイベントをフィルタリングしたい。そうすることで、自分の関心に合ったイベントを素早く見つけられる。

### US-03 — ヒーローバナーから注目イベントを見る
> 一般参加者として、ページ上部のヒーローバナーで注目イベントを確認したい。そうすることで、最もプッシュされているセミナーにすぐアクセスできる。

### US-04 — イベント詳細を確認する
> 一般参加者として、イベントの詳細情報（説明・カリキュラム・講師・日時・会場・参加費）を確認したい。そうすることで、申し込むかどうかを判断できる。

### US-05 — 申し込み種別を選択する
> 一般参加者として、詳細画面のサイドバーで「個人申し込み」「グループ申し込み」を切り替えたい。そうすることで、適切な申し込み方法を選択できる。

### US-06 — チェックアウトに進む
> 一般参加者として、詳細画面の「今すぐ予約する」ボタンからチェックアウト画面に進みたい。そうすることで、申し込みを完了できる。

### US-07 — 注文サマリーを常に確認する
> 一般参加者として、チェックアウト中も右側に注文サマリーパネル（小計・割引・合計・確定ボタン）を表示してほしい。そうすることで、確定前に常に合計金額を把握できる。

### US-08 — 参加人数を選択する
> 一般参加者として、− / ＋ ボタンで参加人数（最小1名・最大50名）を選択したい。そうすることで、複数名をまとめて申し込める。

### US-09 — 参加者情報を入力する
> 一般参加者として、参加者ごとに氏名・メール・電話番号・会社名・役職を入力したい。そうすることで、主催者が正確な参加者情報を把握できる。

### US-10 — 支払いタイミングを選択する
> 一般参加者として、「今すぐ払う」か「後で払う」を選択したい。そうすることで、支払いのタイミングに柔軟性を持てる。

### US-11 — 割引コードを使用する
> 一般参加者として、チェックアウト画面で割引コードを入力したい。そうすることで、クーポンがあれば料金を割引できる。

### US-12 — 座席を選択する
> 一般参加者として、ホールマップとカレンダー型ピッカーから座席を選びたい。そうすることで、希望の位置に着席できる。

### US-13 — 申し込みを確定して成功ポップアップを確認する
> 一般参加者として、注文を確定して「ご予約が完了しました！」のポップアップを見たい。そうすることで、申し込みが正常に完了したことを確認できる。

---

## 4. 受け入れ条件

### US-01 — イベント一覧を閲覧する
- [ ] イベント一覧ページが読み込まれ、カードのグリッドが表示される
- [ ] 各カードに: サムネイル・カテゴリバッジ・タイトル・開催日・星評価・参加費（¥）が表示される
- [ ] グループ対応イベントのカードに「グループ申し込み」バッジが表示される
- [ ] オンライン開催イベントのカードに「オンライン」タグが表示される
- [ ] 各カードに「詳細を見る」ボタン（パープル）があり、詳細ページへ遷移する
- [ ] 一覧下部にページネーションが表示される

### US-02 — カテゴリでイベントを絞り込む
- [ ] 左サイドバーにカテゴリのチェックボックスが表示される（投資・マーケティング・リーダーシップ・アウトドア・写真）
- [ ] 複数カテゴリを同時に選択できる
- [ ] タブナビゲーションに「すべてのイベント」（デフォルト）＋カテゴリ別タブが表示される
- [ ] カテゴリ選択により表示カードが絞り込まれる（モック動作）

### US-03 — ヒーローバナーから注目イベントを見る
- [ ] 一覧ページ最上部にヒーローバナーが表示される
- [ ] バナーに: 注目イベントのタイトル・キャッチコピー・価格・CTAボタンが表示される
- [ ] 背景はパープル〜インディゴのグラデーション
- [ ] CTAボタンをクリックするとそのイベントの詳細ページへ遷移する

### US-04 — イベント詳細を確認する
- [ ] 「有料」バッジ・イベントタイトル・短い説明文が表示される
- [ ] 開催日 / 時間（開始〜終了・所要時間）/ 会場名 / 定員が表示される
- [ ] 講師セクションに: 写真・氏名・肩書き・経歴が表示される
- [ ] カリキュラムセクションが縦型タイムライン（13:00 / 14:30 / 15:30 / 16:30）で表示される
- [ ] 注意事項セクションがアコーディオン（デフォルト: 閉じた状態）で表示される
- [ ] 左上の「＜ セミナー詳細に戻る」リンクで一覧に戻れる
- [ ] 右上にカートアイコンが表示される

### US-05 — 申し込み種別を選択する
- [ ] 右サイドバー（スティッキー）に「個人申し込み」/「グループ申し込み」タブが表示される
- [ ] タブ切り替えでサイドバーの表示が変わる
- [ ] 申し込み種別ドロップダウンに「通常申し込み」がデフォルト表示される
- [ ] 参加費が「¥80,000 / 1名」と表示される
- [ ] 「カートに追加」ボタンが表示される
- [ ] 「今すぐ予約する」ボタン（パープル・メインCTA）が表示される
- [ ] セキュリティバッジ「✅ 安全なオンライン決済を保証しています」が表示される
- [ ] 「カートに直接 / セミナー一覧に戻る」のサブリンクが表示される

### US-06 — チェックアウトに進む
- [ ] 「今すぐ予約する」クリックでチェックアウトページへ遷移する
- [ ] ヘッダー中央に「CHECKOUT」と表示される
- [ ] 左上に戻るボタン、右上にカート・ユーザーアイコンが表示される
- [ ] ステップインジケーター「① ログイン情報 → ② 決済区分 → ③ 座席選択」が表示される

### US-07 — 注文サマリーを常に確認する
- [ ] 右パネルがスクロール時もスティッキーで表示される
- [ ] 小計（¥440,000）・割引額・合計（¥440,000・赤字）が表示される
- [ ] 「注文を確定する」ボタン（パープル）が目立つ位置に表示される
- [ ] 「カートに直接 / セミナー一覧に戻る」リンクがボタン下に表示される
- [ ] ⚠ 返金・キャンセルポリシーの警告文が表示される

### US-08 — 参加人数を選択する
- [ ] − / ＋ ボタンで数量を変更できる
- [ ] 最小1名・最大50名の制限が機能する
- [ ] 「最小1名 / 最大50名 / 残り47名」の案内が表示される
- [ ] 数量変更時にサマリーパネルの合計金額が更新される（モック）

### US-09 — 参加者情報を入力する
- [ ] 参加者ごとに: 氏名・メール・電話番号・会社名・役職のフォームが表示される
- [ ] 「＋ 参加者を追加」ボタンで行を追加できる
- [ ] 「グループ情報」セクションがアコーディオンで折りたたみ可能

### US-10 — 支払いタイミングを選択する
- [ ] ② 決済区分にラジオボタン「今すぐ払う」/「後で払う」が表示される
- [ ] デフォルト選択: 「今すぐ払う」

### US-11 — 割引コードを使用する
- [ ] 合計金額の下に「ディスカウントコードを追加」入力欄が表示される
- [ ] （フェーズ1: モック — バリデーション不要）

### US-12 — 座席を選択する
- [ ] ③ 座席選択セクションに「全てのチケットに関係ある場合のみ選んでください」警告が表示される
- [ ] 販売区分: 一般に販売 / 個別に申し込む / まとめて申し込む が表示される
- [ ] ホール全体マップ（メインホール・グラデーション表示）が表示される
- [ ] カレンダー型シートピッカー（日付×列番号グリッド・空席/予約済の視覚的区別）が表示される

### US-13 — 申し込みを確定して成功ポップアップを確認する
- [ ] 「注文を確定する」クリックで成功ポップアップが表示される
- [ ] ポップアップに「ご予約が完了しました！」メッセージが表示される
- [ ] 確認メール送信の案内が表示される
- [ ] 「一覧に戻る」ボタンでイベント一覧に戻れる

---

## 5. フロー

### 5.1 メインフロー — 個人申し込み

```
[イベント一覧]
  → 「詳細を見る」クリック
[イベント詳細]
  → カリキュラム・講師・参加費を確認
  → 「個人申し込み」タブ選択（デフォルト）
  → 参加人数を設定（デフォルト: 1名）
  → 「今すぐ予約する」クリック
[チェックアウト]
  → ① ログイン情報を確認（氏名 + ✓ 確認済みバッジ）
  → ② 支払いタイミングを選択（今すぐ払う / 後で払う）
  → 参加者情報を入力（氏名・メール・電話番号・会社名・役職）
  → ③ 座席を選択（任意）
  → 割引コードを入力（任意）
  → 支払い方法を選択（クレジットカード / 銀行振込）
  → 「注文を確定する」クリック
[成功ポップアップ]
  → 「ご予約が完了しました！」
  → 確認メール案内
  → 「一覧に戻る」→ イベント一覧へ
```

### 5.2 サブフロー — グループ申し込み

```
[イベント詳細]
  → 「グループ申し込み」タブ選択
  → 参加人数を設定（2〜50名）
  → 申し込みタイプを選択（ギフト / 付帯）
  → 「今すぐ予約する」クリック
[チェックアウト]
  → メインフローと同様
  → グループ情報アコーディオンが展開された状態
  → 参加者フォームが人数分表示
  → 「＋ 参加者を追加」で行を追加
```

### 5.3 サブフロー — ヒーローバナーCTA

```
[イベント一覧 — ヒーローバナー]
  → CTAボタンをクリック
  → 注目イベントの詳細ページへ直接遷移
  → メインフローの「イベント詳細」以降と同じ
```

---

## 6. 画面一覧

### 画面1 — イベント一覧 (`/events`)

| ゾーン | 要素 |
|---|---|
| ヒーローバナー | 注目イベント: タイトル・キャッチコピー・価格・CTAボタン。パープル→インディゴ背景 |
| タブナビゲーション | 「すべてのイベント」（デフォルト）＋ カテゴリ別タブ |
| 左サイドバー | カテゴリフィルタ: 投資 / マーケティング / リーダーシップ / アウトドア / 写真 |
| イベントグリッド | カード: サムネイル・カテゴリバッジ・グループ申し込みバッジ（条件付）・オンラインタグ（条件付）・タイトル・開催日・星評価・参加費・「詳細を見る」ボタン |
| ページネーション | 一覧下部のページコントロール |

### 画面2 — イベント詳細 (`/events/:id`)

| ゾーン | 要素 |
|---|---|
| 上部ナビ | ＜ 戻るリンク（左）・カートアイコン（右） |
| イベントヘッダー | 有料バッジ・タイトル（h1）・説明文・日時/会場/定員 |
| 左カラム | 講師: 写真・氏名・肩書き・経歴 |
| 中央 | カリキュラムタイムライン（13:00 / 14:30 / 15:30 / 16:30） |
| アコーディオン | 注意事項（デフォルト: 閉じた状態） |
| 右サイドバー（スティッキー） | タブ: 個人/グループ・種別ドロップダウン・参加数 − / ＋・参加費 ¥80,000・カートに追加・今すぐ予約する（パープルCTA）・セキュリティバッジ・サブリンク |

### 画面3 — チェックアウト (`/checkout`)

| ゾーン | 要素 |
|---|---|
| ヘッダー | 「CHECKOUT」中央・戻るボタン左・カート+ユーザーアイコン右 |
| ステップインジケーター | ① ログイン情報 → ② 決済区分 → ③ 座席選択 |
| 左カラム | ① ログイン情報（氏名+確認済み+変更リンク）② 決済区分ラジオ・注文サマリー・グループ情報アコーディオン・申し込みタイプ（ギフト/付帯）・参加数 − / ＋（残り47名）・参加者フォーム・③ 座席種別+ホールマップ+カレンダー・合計 ¥400,000・割引コード入力・支払い方法 |
| 右スティッキーパネル | 小計 ¥440,000・割引・合計 ¥440,000（赤）・「注文を確定する」（パープル）・リンク・⚠ キャンセル警告 |

### 画面4 — 成功ポップアップ（チェックアウト上のオーバーレイ）

| 要素 | 内容 |
|---|---|
| メッセージ | 「ご予約が完了しました！」 |
| サブメッセージ | 確認メール送信の案内 |
| CTAボタン | 「一覧に戻る」→ `/events` へ遷移 |

---

## 7. ビジネスルール

| ルール | 内容 |
|---|---|
| **BR-01 参加人数範囲** | 最小1名・最大50名 |
| **BR-02 残席表示** | 残り席数を表示: 「残りXX名」（モック: 47名） |
| **BR-03 料金計算** | 合計 = 単価 × 人数。モック: ¥80,000 × 5 = ¥400,000 |
| **BR-04 個人/グループタブ** | タブ切り替えはサイドバーの表示のみ変更。どちらも同じチェックアウトへ進む |
| **BR-05 支払いタイミング** | 「今すぐ払う」= クレジットカード/銀行振込フォーム表示。「後で払う」= 保留（フェーズ1: モック） |
| **BR-06 決済委託** | カード情報は自社サーバーに保存しない — PCI-DSS準拠決済代行に完全委託（フェーズ2連携） |
| **BR-07 座席選択スコープ** | ⚠ 全チケットに関係する場合のみ選択。それ以外はスキップ可 |
| **BR-08 成功ポップアップ発火** | フェーズ1では「注文を確定する」クリックで必ず成功ポップアップを表示（エラー処理なし） |
| **BR-09 キャンセルポリシー** | ⚠ 警告テキストを注文サマリーパネルに表示 — 文言はクライアント確認待ち |
| **BR-10 参加者フォーム行数** | 参加人数分のフォーム行を表示。「＋ 参加者を追加」で動的に追加 |

---

## 8. 未確定事項 / Q&A

| # | 質問 | ステータス |
|---|---|---|
| Q1 | ⚠ キャンセルポリシーの警告文の正確な内容は？ | **TBD** — フェーズ1はプレースホルダー |
| Q2 | タブナビゲーションの「すべてのイベント」以外のタブ名は？ | **TBD** — サイドバーのカテゴリと同じか確認が必要 |
| Q3 | 「後で払う」選択時に追加フォームは必要か？ | **想定**: フェーズ1はラジオ選択のみ、追加フォームなし |
| Q4 | イベントの最大定員は50名で確定か？ | **想定50名**（briefの「最大50名」より）— クライアント確認要 |
| Q5 | 「カートに追加」ボタンはフェーズ1で機能させるか？ | **想定**: カート機能はNice-to-Have — フェーズ1では無効化 |
| Q6 | 1ページのイベントカード表示数は？ | **TBD** — 9枚（3×3）または12枚（3×4）を推奨 |
| Q7 | 「ギフトとして購入」選択時に受取人情報フォームは必要か？ | **TBD** — Nice-to-Have優先度のためフェーズ2へ保留の可能性 |

---

---

# 🇬🇧 English Version

---

## 1. Overview

VAS Japan regularly hosts business seminars, workshops, and study sessions. Currently, registrations are handled via phone and email — high operational cost, poor user experience.

**Goal:** Build an online booking platform where End Users can browse, view details, and complete registration entirely on the web.

**Phase 1 Scope:**
- ✅ Frontend UI with mock data
- ✅ 4 screens: List → Detail → Checkout → Success Popup
- ❌ Backend API integration (Phase 2)
- ❌ Real payment processing (Phase 2)
- ❌ Admin panel (Phase 2)

---

## 2. Actors

| Actor | Description | Phase 1 Permissions |
|---|---|---|
| **End User** | Individual or corporate representative wanting to attend events. PC and smartphone supported. | Browse events, view detail, proceed through checkout flow |
| **Admin** | Operations staff managing events, registrant lists, and sales reports. | Out of scope for Phase 1 |

---

## 3. User Stories

### US-01 — Browse Event List
> As an End User, I want to browse a list of events on the homepage, so that I can discover seminars and workshops that interest me.

### US-02 — Filter Events by Category
> As an End User, I want to filter events by category (Investment, Marketing, Leadership, Outdoor, Photography), so that I can quickly narrow down events relevant to my interests.

### US-03 — View Featured Event via Hero Banner
> As an End User, I want to see a featured event highlighted at the top of the page, so that I can quickly access the most promoted seminar.

### US-04 — View Event Detail
> As an End User, I want to view the full detail of an event (description, curriculum, instructor, date/time/venue, fee), so that I can decide whether to register.

### US-05 — Select Registration Type on Detail Screen
> As an End User, I want to switch between "Individual Registration" and "Group Registration" on the detail sidebar, so that I can choose the appropriate booking mode.

### US-06 — Proceed to Checkout
> As an End User, I want to click "Book Now" on the event detail page and go to checkout, so that I can complete my registration.

### US-07 — Review Order Summary at Checkout
> As an End User, I want to see a sticky order summary panel (subtotal, discount, total, confirm button) while filling in checkout details, so that I always know my total before confirming.

### US-08 — Select Quantity of Participants
> As an End User, I want to select the number of participants using − / ＋ buttons (min 1, max 50), so that I can register multiple attendees at once.

### US-09 — Enter Participant Information
> As an End User, I want to fill in details (name, email, phone, company, job title) for each participant, so that the organizer has accurate registrant information.

### US-10 — Select Payment Timing
> As an End User, I want to choose between "Pay Now" and "Pay Later", so that I have flexibility on when to complete payment.

### US-11 — Apply Discount Code
> As an End User, I want to enter a discount code at checkout, so that I can receive a price reduction if I have a valid coupon.

### US-12 — Select Seat
> As an End User, I want to select a seat from a hall map and calendar-style picker, so that I can choose my preferred position at the venue.

### US-13 — Confirm Booking and See Success Popup
> As an End User, I want to confirm my order and see a "Reservation Complete!" popup, so that I know my registration was successfully completed.

---

## 4. Acceptance Criteria

### US-01 — Browse Event List
- [ ] Event list page loads and displays a grid of event cards
- [ ] Each card shows: thumbnail, category badge, title, date, star rating, fee (¥)
- [ ] Group-eligible event cards show "グループ申し込み" badge
- [ ] Online events show "オンライン" tag
- [ ] Each card has a "詳細を見る" button (purple) that navigates to event detail
- [ ] Pagination controls appear at the bottom of the list

### US-02 — Filter Events by Category
- [ ] Left sidebar displays category checkboxes (Investment, Marketing, Leadership, Outdoor, Photography)
- [ ] User can select multiple categories simultaneously
- [ ] Tab navigation shows "すべてのイベント" (default) + category tabs
- [ ] Selecting a category filters displayed cards (mock behavior)

### US-03 — View Featured Event via Hero Banner
- [ ] Hero banner appears at the very top of the list page
- [ ] Banner displays: featured event title, tagline, price, CTA button
- [ ] Background uses purple-to-indigo gradient
- [ ] CTA button navigates to the featured event's detail page

### US-04 — View Event Detail
- [ ] "有料" badge, event title (h1), short description are displayed
- [ ] Date / time (start–end, duration) / venue / capacity row is displayed
- [ ] Instructor section shows: photo, name, title, bio
- [ ] Curriculum renders as vertical timeline (13:00 / 14:30 / 15:30 / 16:30)
- [ ] Notes/precautions section is an accordion (collapsed by default)
- [ ] "＜ Back" link in top-left navigates to list
- [ ] Cart icon is visible in top-right

### US-05 — Select Registration Type on Detail Screen
- [ ] Right sticky sidebar has two tabs: "個人申し込み" / "グループ申し込み"
- [ ] Tab switching updates sidebar content
- [ ] Registration type dropdown shows "通常申し込み" as default
- [ ] Fee displays as ¥80,000 / person
- [ ] "カートに追加" button is present
- [ ] "今すぐ予約する" button (purple, main CTA) is present
- [ ] Security badge "✅ 安全なオンライン決済を保証しています" is shown
- [ ] Sub-links "カートに直接 / セミナー一覧に戻る" are shown below badge

### US-06 — Proceed to Checkout
- [ ] Clicking "今すぐ予約する" navigates to checkout page
- [ ] Checkout header shows "CHECKOUT" centered
- [ ] Back button top-left, cart + user icons top-right
- [ ] Step indicator: ① ログイン情報 → ② 決済区分 → ③ 座席選択

### US-07 — Review Order Summary at Checkout
- [ ] Right panel is sticky (stays visible while scrolling)
- [ ] Shows: subtotal (¥440,000), discount, total (¥440,000 in red)
- [ ] "注文を確定する" button (purple) is prominently placed
- [ ] "カートに直接 / セミナー一覧に戻る" links below button
- [ ] ⚠ Cancellation policy warning is shown

### US-08 — Select Quantity of Participants
- [ ] − / ＋ buttons change quantity
- [ ] Minimum 1, maximum 50 enforced
- [ ] Guidance shown: "最小1名 / 最大50名 / 残り47名"
- [ ] Summary panel total updates on quantity change (mock)

### US-09 — Enter Participant Information
- [ ] Form renders one row per participant: name, email, phone, company, job title
- [ ] "＋ 参加者を追加" button adds a new participant row
- [ ] "グループ情報" section is collapsible via accordion

### US-10 — Select Payment Timing
- [ ] Section ② shows radio: "今すぐ払う" / "後で払う"
- [ ] Default selection: "今すぐ払う"

### US-11 — Apply Discount Code
- [ ] "ディスカウントコードを追加" input field appears below total
- [ ] (Phase 1: mock — no real validation required)

### US-12 — Select Seat
- [ ] Section ③ shows warning: "全てのチケットに関係ある場合のみ選んでください"
- [ ] Sales type options: 一般に販売 / 個別に申し込む / まとめて申し込む
- [ ] Hall map displayed (Main Hall, gradient style)
- [ ] Calendar-style seat picker: date × row grid, available vs. reserved visually distinct

### US-13 — Confirm Booking and See Success Popup
- [ ] Clicking "注文を確定する" shows success popup
- [ ] Popup shows "ご予約が完了しました！" message
- [ ] Confirmation email notice shown in popup
- [ ] "一覧に戻る" button navigates back to event list

---

## 5. Flows

### 5.1 Main Flow — Individual Booking

```
[Event List]
  → Click "詳細を見る" on an event card
[Event Detail]
  → Review curriculum, instructor, fee
  → Select "個人申し込み" tab (default)
  → Set quantity (default: 1)
  → Click "今すぐ予約する"
[Checkout]
  → Step ①: Verify login info (name + ✓ verified badge)
  → Step ②: Select payment timing (Pay Now / Pay Later)
  → Enter participant info (name, email, phone, company, title)
  → Step ③: (Optional) Select seat from hall map + calendar picker
  → (Optional) Enter discount code
  → Select payment method (credit card / bank transfer)
  → Click "注文を確定する"
[Success Popup]
  → "ご予約が完了しました！" message
  → Confirmation email notice
  → Click "一覧に戻る" → return to Event List
```

### 5.2 Alternative Flow — Group Booking

```
[Event Detail]
  → Select "グループ申し込み" tab
  → Set quantity (2–50)
  → Select registration type: Gift / Bundle
  → Click "今すぐ予約する"
[Checkout]
  → Same as main flow
  → Group info accordion expanded
  → Participant form renders rows per quantity
  → "＋ 参加者を追加" adds more rows
```

### 5.3 Alternative Flow — Hero Banner CTA

```
[Event List — Hero Banner]
  → Click CTA button
  → Navigate directly to featured event detail page
  → Continue from [Event Detail] step in main flow
```

---

## 6. Screens

### Screen 1 — Event List (`/events`)

| Zone | Elements |
|---|---|
| Hero Banner | Featured event: title, tagline, price, CTA button. Purple→indigo gradient background. |
| Tab Navigation | "すべてのイベント" (default) + category tabs |
| Left Sidebar | Category filter checkboxes: 投資 / マーケティング / リーダーシップ / アウトドア / 写真 |
| Event Grid | Cards: thumbnail, category badge, グループ申し込み badge (conditional), オンライン tag (conditional), title, date, star rating, fee (¥), "詳細を見る" button (purple) |
| Pagination | Page controls at bottom |

### Screen 2 — Event Detail (`/events/:id`)

| Zone | Elements |
|---|---|
| Top Nav | ＜ Back link (left), Cart icon (right) |
| Event Header | 有料 badge, title (h1), short description, date/time/venue/capacity row |
| Left Column | Instructor: photo, name, title, bio |
| Center | Curriculum timeline (13:00 / 14:30 / 15:30 / 16:30) |
| Accordion | Notes & precautions (collapsed by default) |
| Right Sidebar (sticky) | Tabs: 個人/グループ; Registration type dropdown; Quantity − / ＋; Fee ¥80,000/person; "カートに追加"; "今すぐ予約する" (purple CTA); Security badge; Sub-links |

### Screen 3 — Checkout (`/checkout`)

| Zone | Elements |
|---|---|
| Header | "CHECKOUT" centered; back button left; cart + user icons right |
| Step Indicator | ① ログイン情報 → ② 決済区分 → ③ 座席選択 |
| Left Column | ① Login info (name + ✓ verified + change link); ② Payment timing radio; Order summary; Group info accordion; Registration type (Gift / Bundle); Quantity − / ＋ (残り47名); Participant form (×N); ③ Seat type + hall map + calendar picker; Total ¥400,000; Discount code; Payment method |
| Right Sticky Panel | Subtotal ¥440,000; Discount; Total ¥440,000 (red); "注文を確定する" (purple); Links; ⚠ cancellation warning |

### Screen 4 — Success Popup (overlay on Checkout)

| Element | Content |
|---|---|
| Message | "ご予約が完了しました！" |
| Sub-message | Confirmation email sent notice |
| CTA Button | "一覧に戻る" → navigate to `/events` |

---

## 7. Business Rules

| Rule | Detail |
|---|---|
| **BR-01 Quantity range** | Min 1 participant, max 50 participants per booking |
| **BR-02 Remaining capacity** | Display remaining spots: "残りXX名" (mock: 47) |
| **BR-03 Fee calculation** | Total = unit price × quantity. Mock: ¥80,000 × 5 = ¥400,000 |
| **BR-04 Individual vs Group tab** | Tab switch changes sidebar display only; both lead to same checkout |
| **BR-05 Payment timing** | "Pay Now" = show credit card / bank transfer form. "Pay Later" = deferred (Phase 1: mock) |
| **BR-06 Payment delegation** | Card data NOT stored on own servers — delegated to PCI-DSS compliant gateway (Phase 2) |
| **BR-07 Seat selection scope** | ⚠ Select only when applicable to ALL tickets in the order |
| **BR-08 Success popup trigger** | Phase 1: "注文を確定する" always shows success popup (no error handling) |
| **BR-09 Cancellation policy** | ⚠ Warning text shown in order summary panel — content TBD by client |
| **BR-10 Participant form rows** | Render one row per quantity unit; "＋ 参加者を追加" adds rows dynamically |

---

## 8. Ambiguities / Q&A

| # | Question | Status |
|---|---|---|
| Q1 | What is the exact cancellation policy warning text? | **TBD** — placeholder for Phase 1 |
| Q2 | What are the category tab names beyond "すべてのイベント"? | **TBD** — confirm if same as sidebar category list |
| Q3 | Does "Pay Later" require additional form fields or is it fully deferred? | **Assumed Phase 1**: radio selectable, no extra fields |
| Q4 | Is max 50 participants per event confirmed? | **Assumed 50** from brief — confirm with client |
| Q5 | Is "カートに追加" functional in Phase 1? | **Assumed**: cart is Nice-to-Have — button disabled in Phase 1 |
| Q6 | How many event cards per page? | **TBD** — recommend 9 (3×3) or 12 (3×4) |
| Q7 | Does "Purchase as Gift" require a separate recipient form? | **TBD** — Nice-to-Have, likely deferred to Phase 2 |

---

---

# 🇻🇳 Phiên bản Tiếng Việt

---

## 1. Tổng quan

VAS Japan thường xuyên tổ chức seminar kinh doanh, workshop và buổi học nhóm. Hiện tại đăng ký qua điện thoại và email — chi phí vận hành cao, trải nghiệm kém.

**Mục tiêu:** Xây dựng nền tảng đặt chỗ trực tuyến để End User có thể duyệt, xem chi tiết và hoàn tất đăng ký hoàn toàn trên web.

**Phạm vi Phase 1:**
- ✅ Frontend UI với mock data
- ✅ 4 màn hình: Danh sách → Chi tiết → Checkout → Popup thành công
- ❌ Tích hợp backend API (Phase 2)
- ❌ Xử lý thanh toán thật (Phase 2)
- ❌ Màn hình Admin (Phase 2)

---

## 2. Vai trò (Actors)

| Vai trò | Mô tả | Quyền hạn (Phase 1) |
|---|---|---|
| **Người dùng cuối (End User)** | Cá nhân hoặc đại diện doanh nghiệp muốn tham dự sự kiện. Hỗ trợ cả PC và smartphone. | Duyệt sự kiện, xem chi tiết, thực hiện luồng đặt chỗ |
| **Quản trị viên (Admin)** | Nhân viên vận hành — quản lý sự kiện, danh sách đăng ký, tổng hợp doanh thu. | Ngoài phạm vi Phase 1 |

---

## 3. User Stories

### US-01 — Duyệt danh sách sự kiện
> Là người dùng cuối, tôi muốn duyệt danh sách sự kiện trên trang chủ, để tôi có thể khám phá các seminar và workshop phù hợp với mình.

### US-02 — Lọc sự kiện theo danh mục
> Là người dùng cuối, tôi muốn lọc sự kiện theo danh mục (Đầu tư, Marketing, Leadership, Outdoor, Nhiếp ảnh), để tôi có thể nhanh chóng tìm sự kiện phù hợp.

### US-03 — Xem sự kiện nổi bật qua Hero Banner
> Là người dùng cuối, tôi muốn thấy sự kiện được đề xuất nổi bật ở đầu trang, để tôi có thể truy cập nhanh vào seminar được quảng bá nhiều nhất.

### US-04 — Xem chi tiết sự kiện
> Là người dùng cuối, tôi muốn xem đầy đủ thông tin sự kiện (mô tả, chương trình, giảng viên, ngày/giờ/địa điểm, học phí), để tôi có thể quyết định có đăng ký không.

### US-05 — Chọn loại đăng ký tại màn hình chi tiết
> Là người dùng cuối, tôi muốn chuyển đổi giữa "Đăng ký cá nhân" và "Đăng ký nhóm" trên sidebar chi tiết, để tôi có thể chọn hình thức phù hợp.

### US-06 — Tiến đến Checkout
> Là người dùng cuối, tôi muốn nhấn "Đặt chỗ ngay" trên trang chi tiết để đến màn hình checkout, để tôi có thể hoàn tất đăng ký.

### US-07 — Xem tóm tắt đơn hàng trong khi checkout
> Là người dùng cuối, tôi muốn thấy panel tóm tắt đơn hàng (tạm tính, giảm giá, tổng, nút xác nhận) trong suốt quá trình điền thông tin checkout, để tôi luôn biết tổng tiền trước khi xác nhận.

### US-08 — Chọn số lượng người tham dự
> Là người dùng cuối, tôi muốn chọn số người bằng nút − / ＋ (tối thiểu 1, tối đa 50), để tôi có thể đăng ký nhiều người cùng lúc.

### US-09 — Nhập thông tin người tham dự
> Là người dùng cuối, tôi muốn điền thông tin cho từng người tham dự (họ tên, email, SĐT, công ty, chức vụ), để ban tổ chức có thông tin chính xác.

### US-10 — Chọn thời điểm thanh toán
> Là người dùng cuối, tôi muốn chọn "Thanh toán ngay" hoặc "Thanh toán sau", để tôi có sự linh hoạt về thời điểm hoàn tất thanh toán.

### US-11 — Áp dụng mã giảm giá
> Là người dùng cuối, tôi muốn nhập mã giảm giá tại checkout, để tôi được giảm giá nếu có coupon hợp lệ.

### US-12 — Chọn chỗ ngồi
> Là người dùng cuối, tôi muốn chọn chỗ từ sơ đồ hội trường và calendar-style picker, để tôi có thể chọn vị trí mong muốn.

### US-13 — Xác nhận đặt chỗ và xem popup thành công
> Là người dùng cuối, tôi muốn xác nhận đơn hàng và thấy popup "Đặt chỗ thành công!", để tôi biết đăng ký đã hoàn tất.

---

## 4. Tiêu chí chấp nhận (Acceptance Criteria)

### US-01 — Duyệt danh sách sự kiện
- [ ] Trang danh sách tải và hiển thị grid các thẻ sự kiện
- [ ] Mỗi thẻ có: ảnh thumbnail, badge danh mục, tiêu đề, ngày, đánh giá sao, học phí (¥)
- [ ] Thẻ sự kiện hỗ trợ nhóm có badge "グループ申し込み"
- [ ] Sự kiện online có tag "オンライン"
- [ ] Mỗi thẻ có nút "詳細を見る" (màu tím) điều hướng đến trang chi tiết
- [ ] Phân trang hiển thị ở cuối danh sách

### US-02 — Lọc sự kiện theo danh mục
- [ ] Sidebar trái hiển thị checkbox danh mục (Đầu tư, Marketing, Leadership, Outdoor, Nhiếp ảnh)
- [ ] Có thể chọn nhiều danh mục cùng lúc
- [ ] Tab navigation có "すべてのイベント" (mặc định) + tab theo danh mục
- [ ] Chọn danh mục lọc thẻ hiển thị (mock behavior)

### US-03 — Xem sự kiện nổi bật qua Hero Banner
- [ ] Hero banner xuất hiện ở đầu trang danh sách
- [ ] Hiển thị: tiêu đề, tagline, giá, nút CTA
- [ ] Nền gradient tím → indigo
- [ ] Nút CTA điều hướng đến trang chi tiết sự kiện được đề xuất

### US-04 — Xem chi tiết sự kiện
- [ ] Badge "有料", tiêu đề (h1), mô tả ngắn được hiển thị
- [ ] Ngày / giờ (bắt đầu–kết thúc, tổng thời lượng) / địa điểm / sức chứa được hiển thị
- [ ] Phần giảng viên: ảnh, tên, chức danh, tiểu sử
- [ ] Chương trình timeline dọc (13:00 / 14:30 / 15:30 / 16:30)
- [ ] Lưu ý là accordion (mặc định đóng)
- [ ] Link "＜ Quay lại" góc trái trên về danh sách
- [ ] Icon giỏ hàng góc phải trên

### US-05 — Chọn loại đăng ký tại màn hình chi tiết
- [ ] Sidebar phải (sticky) có 2 tab: "個人申し込み" / "グループ申し込み"
- [ ] Chuyển tab thay đổi nội dung sidebar
- [ ] Dropdown loại đăng ký mặc định "通常申し込み"
- [ ] Học phí hiển thị ¥80,000 / người
- [ ] Nút "カートに追加" hiển thị
- [ ] Nút "今すぐ予約する" (màu tím, CTA chính) hiển thị
- [ ] Badge bảo mật "✅ 安全なオンライン決済を保証しています" hiển thị
- [ ] Link phụ "カートに直接 / セミナー一覧に戻る" hiển thị bên dưới

### US-06 — Tiến đến Checkout
- [ ] Nhấn "今すぐ予約する" điều hướng đến trang checkout
- [ ] Header hiển thị "CHECKOUT" ở giữa
- [ ] Nút quay lại góc trái, icon giỏ hàng + user góc phải
- [ ] Step indicator: ① ログイン情報 → ② 決済区分 → ③ 座席選択

### US-07 — Xem tóm tắt đơn hàng trong khi checkout
- [ ] Panel phải sticky khi cuộn trang
- [ ] Hiển thị: tạm tính (¥440,000), giảm giá, tổng (¥440,000 màu đỏ)
- [ ] Nút "注文を確定する" (màu tím) nổi bật
- [ ] Link "カートに直接 / セミナー一覧に戻る" bên dưới nút
- [ ] ⚠ Cảnh báo chính sách hủy/hoàn tiền

### US-08 — Chọn số lượng người tham dự
- [ ] Nút − / ＋ thay đổi số lượng
- [ ] Tối thiểu 1, tối đa 50 được áp dụng
- [ ] Hiển thị: "最小1名 / 最大50名 / 残り47名"
- [ ] Tổng tiền trong panel cập nhật khi đổi số lượng (mock)

### US-09 — Nhập thông tin người tham dự
- [ ] Form render 1 hàng/người: họ tên, email, SĐT, công ty, chức vụ
- [ ] Nút "＋ 参加者を追加" thêm hàng mới
- [ ] Section "グループ情報" có thể thu gọn bằng accordion

### US-10 — Chọn thời điểm thanh toán
- [ ] Mục ② có radio: "今すぐ払う" / "後で払う"
- [ ] Mặc định: "今すぐ払う"

### US-11 — Áp dụng mã giảm giá
- [ ] Ô nhập "ディスカウントコードを追加" hiển thị dưới tổng tiền
- [ ] (Phase 1: mock — không cần validation thật)

### US-12 — Chọn chỗ ngồi
- [ ] Mục ③ có cảnh báo: "全てのチケットに関係ある場合のみ選んでください"
- [ ] Loại bán: 一般に販売 / 個別に申し込む / まとめて申し込む
- [ ] Sơ đồ hội trường (gradient) hiển thị
- [ ] Calendar-style seat picker: grid ngày × ghế, phân biệt trống/đã đặt

### US-13 — Xác nhận đặt chỗ và xem popup thành công
- [ ] Nhấn "注文を確定する" hiện popup thành công
- [ ] Popup hiển thị "ご予約が完了しました！"
- [ ] Thông báo email xác nhận đã được gửi
- [ ] Nút "一覧に戻る" về danh sách sự kiện

---

## 5. Luồng (Flows)

### 5.1 Luồng chính — Đăng ký cá nhân

```
[Danh sách sự kiện]
  → Nhấn "詳細を見る" trên thẻ sự kiện
[Chi tiết sự kiện]
  → Xem chương trình, giảng viên, học phí
  → Chọn tab "個人申し込み" (mặc định)
  → Đặt số lượng (mặc định: 1)
  → Nhấn "今すぐ予約する"
[Checkout]
  → Bước ①: Xác nhận thông tin đăng nhập (tên + ✓ badge)
  → Bước ②: Chọn thời điểm thanh toán (ngay / sau)
  → Nhập thông tin người tham dự (tên/email/SĐT/công ty/chức vụ)
  → Bước ③: Chọn chỗ ngồi (tùy chọn)
  → Nhập mã giảm giá (tùy chọn)
  → Chọn phương thức thanh toán (thẻ tín dụng / chuyển khoản)
  → Nhấn "注文を確定する"
[Popup thành công]
  → Hiện "ご予約が完了しました！"
  → Thông báo email xác nhận
  → Nhấn "一覧に戻る" → về danh sách
```

### 5.2 Luồng phụ — Đăng ký nhóm

```
[Chi tiết sự kiện]
  → Chọn tab "グループ申し込み"
  → Đặt số lượng (2–50)
  → Chọn loại đăng ký (Quà tặng / Bundle)
  → Nhấn "今すぐ予約する"
[Checkout]
  → Tương tự luồng chính
  → Accordion thông tin nhóm mở sẵn
  → Form người tham dự hiển thị theo số lượng
  → "＋ 参加者を追加" thêm hàng
```

### 5.3 Luồng phụ — Hero Banner CTA

```
[Danh sách — Hero Banner]
  → Nhấn nút CTA
  → Điều hướng thẳng đến trang chi tiết sự kiện được đề xuất
  → Tiếp tục từ bước [Chi tiết sự kiện] trong luồng chính
```

---

## 6. Danh sách màn hình

### Màn hình 1 — Danh sách sự kiện (`/events`)

| Vùng | Các phần tử |
|---|---|
| Hero Banner | Sự kiện nổi bật: tiêu đề, tagline, giá, nút CTA. Nền gradient tím → indigo |
| Tab Navigation | "すべてのイベント" (mặc định) + tab theo danh mục |
| Sidebar trái | Checkbox danh mục: 投資 / マーケティング / リーダーシップ / アウトドア / 写真 |
| Grid sự kiện | Thẻ: thumbnail, badge danh mục, badge グループ申し込み (điều kiện), tag オンライン (điều kiện), tiêu đề, ngày, đánh giá sao, học phí (¥), nút "詳細を見る" (tím) |
| Phân trang | Điều hướng trang ở cuối |

### Màn hình 2 — Chi tiết sự kiện (`/events/:id`)

| Vùng | Các phần tử |
|---|---|
| Nav trên | Link ＜ quay lại (trái), icon giỏ hàng (phải) |
| Header sự kiện | Badge 有料, tiêu đề (h1), mô tả ngắn, hàng ngày/giờ/địa điểm/sức chứa |
| Cột trái | Giảng viên: ảnh, tên, chức danh, tiểu sử |
| Trung tâm | Timeline chương trình (13:00 / 14:30 / 15:30 / 16:30) |
| Accordion | Lưu ý (mặc định đóng) |
| Sidebar phải (sticky) | Tab 個人/グループ; dropdown loại đăng ký; số người − / ＋; học phí ¥80,000; "カートに追加"; "今すぐ予約する" (tím); badge bảo mật; link phụ |

### Màn hình 3 — Checkout (`/checkout`)

| Vùng | Các phần tử |
|---|---|
| Header | "CHECKOUT" giữa; nút quay lại trái; icon giỏ + user phải |
| Step Indicator | ① ログイン情報 → ② 決済区分 → ③ 座席選択 |
| Cột trái | ① Thông tin đăng nhập (tên + ✓ + link thay đổi); ② Radio thanh toán; tóm tắt đơn; accordion nhóm; loại đăng ký (quà/bundle); số người − / ＋ (残り47名); form người tham dự (×N); ③ loại chỗ + sơ đồ + calendar picker; tổng ¥400,000; mã giảm giá; phương thức thanh toán |
| Panel sticky phải | Tạm tính ¥440,000; giảm giá; tổng ¥440,000 (đỏ); "注文を確定する" (tím); link; ⚠ cảnh báo hủy |

### Màn hình 4 — Popup thành công (overlay trên Checkout)

| Phần tử | Nội dung |
|---|---|
| Thông báo chính | "ご予約が完了しました！" |
| Thông báo phụ | Email xác nhận đã được gửi |
| Nút CTA | "一覧に戻る" → điều hướng về `/events` |

---

## 7. Quy tắc nghiệp vụ

| Quy tắc | Chi tiết |
|---|---|
| **BR-01 Giới hạn số lượng** | Tối thiểu 1, tối đa 50 người/lần đặt |
| **BR-02 Hiển thị chỗ còn lại** | Hiển thị "残りXX名" (mock: 47) |
| **BR-03 Tính phí** | Tổng = đơn giá × số lượng. Mock: ¥80,000 × 5 = ¥400,000 |
| **BR-04 Tab cá nhân/nhóm** | Chuyển tab chỉ thay đổi hiển thị sidebar; cả hai đều dẫn đến cùng checkout |
| **BR-05 Thời điểm thanh toán** | "Thanh toán ngay" = hiện form thẻ/chuyển khoản. "Thanh toán sau" = hoãn (Phase 1: mock) |
| **BR-06 Ủy thác thanh toán** | Không lưu thông tin thẻ trên server — ủy thác hoàn toàn cho cổng PCI-DSS (Phase 2) |
| **BR-07 Phạm vi chọn chỗ** | ⚠ Chỉ chọn khi liên quan đến TẤT CẢ vé trong đơn |
| **BR-08 Trigger popup thành công** | Phase 1: "注文を確定する" luôn hiện popup thành công (không xử lý lỗi) |
| **BR-09 Chính sách hủy** | ⚠ Văn bản cảnh báo hiển thị trong panel — nội dung chờ xác nhận từ khách hàng |
| **BR-10 Hàng form người tham dự** | Render 1 hàng/người; "＋ 参加者を追加" thêm hàng động |

---

## 8. Điểm chưa rõ / Q&A

| # | Câu hỏi | Trạng thái |
|---|---|---|
| Q1 | Nội dung chính xác của cảnh báo ⚠ chính sách hủy là gì? | **TBD** — placeholder cho Phase 1 |
| Q2 | Tên các tab danh mục ngoài "すべてのイベント" là gì? | **TBD** — xác nhận có trùng với danh mục sidebar không |
| Q3 | "Thanh toán sau" có cần form bổ sung không? | **Giả định Phase 1**: chỉ chọn radio, không có form thêm |
| Q4 | Sức chứa tối đa 50 người/sự kiện có chắc chắn không? | **Giả định 50** (từ brief) — cần xác nhận với khách hàng |
| Q5 | Nút "カートに追加" có hoạt động ở Phase 1 không? | **Giả định**: giỏ hàng là Nice-to-Have — vô hiệu hóa ở Phase 1 |
| Q6 | Mỗi trang hiển thị bao nhiêu thẻ sự kiện? | **TBD** — đề xuất 9 (3×3) hoặc 12 (3×4) |
| Q7 | "Mua làm quà tặng" có cần form người nhận riêng không? | **TBD** — Nice-to-Have, có thể chuyển sang Phase 2 |
