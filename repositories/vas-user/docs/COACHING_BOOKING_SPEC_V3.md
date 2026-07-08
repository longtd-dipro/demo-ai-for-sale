# コーチング予約 システム仕様書 v3.0

**作成日**: 2026-03-02  
**役割**: Senior Business Analyst & System Designer  
**対象**: Role/Portal/Booking Logic/Chat/Data Model 更新

---

## 目次

1. [Role & Permission Design](#1-role--permission-design)
2. [Portal Structure](#2-portal-structure)
3. [Mypage Advisory – 自分が担当するセッション一覧](#3-mypage-advisory--自分が担当するセッション一覧)
4. [Chat Integration](#4-chat-integration)
5. [Booking Logic Update](#5-booking-logic-update)
6. [Detail Screen Enhancement](#6-detail-screen-enhancement)
7. [Data Model Update](#7-data-model-update)
8. [Permission Logic](#8-permission-logic)
9. [UX Consistency](#9-ux-consistency)
10. [Deliverables](#10-deliverables)

---

## 1. Role & Permission Design

### 1.1 概念モデル

| 概念 | 役割 | 説明 |
|------|------|------|
| **IVP会員** | クライアント（患者） | コーチングを**予約する**側。アドバイザーを選び、セッションを申し込む。 |
| **IVPアドバイザリー** | アドバイザー（医師） | コーチングを**提供する**側。セッションを受け持ち、チャットで対応。 |

### 1.2 識別方法

- **Role**: `IVP会員`（通常ユーザー）
- **Badge**: `IVPアドバイザリー`（Admin が付与）

ユーザーが **role = IVP会員** かつ **badge = IVPアドバイザリー** の場合:

- **予約者として**: 他アドバイザーへの予約が可能（IVP会員と同様）
- **被予約者として**: 自分が担当するセッション一覧の表示・チャット対応が可能（アドバイザーとして）

### 1.3 マトリクス

| 操作 | IVP会員のみ | IVP会員 + IVPアドバイザリー |
|------|-------------|-----------------------------|
| 自分が予約したセッション一覧 | ✅ | ✅ |
| 新規予約（他アドバイザーへ） | ✅ | ✅ |
| 自分が担当するセッション一覧 | ❌ | ✅ |
| 担当セッションへのチャット返信 | ❌ | ✅ |
| 担当セッションの詳細 | ❌ | ✅ |

---

## 2. Portal Structure

### 2.1 現状

| 対象 | ポータル | パス |
|------|----------|------|
| IVP会員 | マイページ（IVP） | `/mypage/ivp` |

### 2.2 変更後

| 対象 | ポータル | パス | 備考 |
|------|----------|------|------|
| IVP会員 | マイページ（IVP） | `/mypage/ivp` | 従来どおり |
| IVPアドバイザリー | アドバイザー用マイページ | `/mypage/advisory` | **新規** |

### 2.3 ポータル設計方針

- **UI**: `/mypage/advisory` は `/mypage/ivp` に近いレイアウト・デザイン
- **差分**: コンサル面談エリアに **「自分が担当するセッション一覧」** を追加（後述）

### 2.4 ナビゲーション

```
/mypage/ivp          … IVP会員向け（予約者）
/mypage/advisory      … IVPアドバイザリー向け（予約者 + 担当セッション）
```

- ログイン後、role + badge に応じて「IVP」または「アドバイザー」の入口を出し分け可能（要件外の場合は同一ユーザーが手動で切り替え）。

---

## 3. Mypage Advisory – 自分が担当するセッション一覧

### 3.1 配置

- **画面**: `/mypage/advisory`
- **ブロック**: コンサル面談セクション内の新セクション

### 3.2 セクション見出し

**【自分が担当するセッション一覧】**

### 3.3 表示項目

| 項目 | 説明 | 備考 |
|------|------|------|
| IVP会員名 | 予約者（クライアント）の氏名 | client_user の表示名 |
| カテゴリ | 相談カテゴリ | 資産形成相談 / 不動産投資相談 等 |
| 回数 | 第1回 / 第2回 / 第3回 … | session_number |
| 時間 | 所要時間（分） | 確定している場合のみ表示 |
| 日時 | 予定日時 | 確定している場合のみ表示 |
| ステータス | 予約済み / 日程未確定 / 完了 / キャンセル | 後述ステータス定義 |
| 操作 | チャット / 詳細 | ボタン |

### 3.4 表示ロジック

| 条件 | 表示例 |
|------|--------|
| 日時あり（scheduled_at 設定済み） | 通常の予約一覧と同様（日時・時間・方法を表示） |
| 日時なし（optional session） | 日時・時間は非表示または「—」。ステータスは **「日程未確定」** を表示 |

---

## 4. Chat Integration

### 4.1 現状

- IVP会員が「予約済みのセッション」一覧で **チャット** を利用
- 相手は IVPアドバイザリー（担当アドバイザー）

### 4.2 追加要件

#### 4.2.1 アドバイザーポータル

- 「自分が担当するセッション一覧」の**各行に「チャット」ボタン**を配置
- アドバイザーが IVP会員とのスレッドを**閲覧・返信**可能

#### 4.2.2 日程未確定セッションでの利用

- セッションに **日時が未設定（日程未確定）** の場合:
  1. IVP会員が **チャット** で日時の希望や調整を送信
  2. アドバイザーがチャットで返信し、日時を調整
  3. 合意後、IVP会員が **「詳細」** から **「日程を登録する」** で日時・方法を登録

→ **チャットは「日程未確定」セッションの日程調整の場**として位置づける。

### 4.3 チャットの役割まとめ

| ユースケース | 役割 |
|--------------|------|
| 通常の質問・連絡 | 予約済みセッションの事前やりとり |
| 日程調整 | 第2回目以降の「日程未確定」セッションで日時・方法を相談し、合意後に詳細画面で登録 |

---

## 5. Booking Logic Update

### 5.1 Step 3: 回数・時間

| 回 | 扱い | 内容 |
|----|------|------|
| 第1回 | **必須** | 必ず回数に含め、duration を選択する |
| 第2回以降 | **任意（Optional）** | duration の選択は**不要**（未選択のまま可） |

- 例: 4回選択 → 第1回は 60分選択必須、第2・3・4回は「回数」のみで duration は未設定可。

### 5.2 Step 4: 日時・方法

| 回 | 日時 | 方法 | 備考 |
|----|------|------|------|
| 第1回 | **必須** | **必須** | 予約確定に必須 |
| 第2回以降 | **任意** | **任意** | 空欄で登録可（後から「詳細」で登録） |

- カレンダー・日時選択は **第1回のみ必須**。第2回以降はスキップまたは「後で登録」とする。

### 5.3 Record Creation Logic（例: 4回予約）

登録完了時に **booking テーブルに 4 件**作成（1 booking_group あたり 4 sessions とする場合のイメージ）。

| Session | 回数 | duration | 日時 | ステータス |
|---------|------|----------|------|------------|
| 1 | 1 | 必須で選択（例: 60） | 必須で選択 | 予約済み |
| 2 | 2 | optional（null可） | null | 日程未確定 |
| 3 | 3 | optional（null可） | null | 日程未確定 |
| 4 | 4 | optional（null可） | null | 日程未確定 |

- 第1回: `scheduled_at`, `method` を設定し、`status = 予約済み`
- 第2回以降: `scheduled_at`, `method` は null 許容、`status = 日程未確定`

---

## 6. Detail Screen Enhancement

### 6.1 対象

- IVP会員が「予約済みのセッション」または「過去のセッション」で **「詳細」** をクリックした画面
- **日時未設定（日程未確定）** のセッションの場合に追加 UI を表示

### 6.2 追加要素

- **ボタン**: **「日程を登録する」**
  - クリックで「日時」「方法（Zoom / 電話 等）」を入力するモーダルまたはサブ画面を表示
- 登録後:
  - 該当 booking レコードの `scheduled_at`, `method` を更新
  - `status` を **予約済み** に更新

### 6.3 既存との関係

- 既存の「詳細」表示（カテゴリ・アドバイザー・日時・方法・ステータス等）は維持
- 日程未確定のときだけ「日程を登録する」を追加し、既存フローを壊さない

---

## 7. Data Model Update

### 7.1 Booking Table（案）

| カラム | 型 | 必須 | 説明 |
|--------|------|------|------|
| id | PK | - | 一意ID |
| booking_group_id | FK | ○ | 同一申込グループ（1回の申込で複数 session を持つ場合の親） |
| advisor_user_id | FK | ○ | 担当アドバイザー（IVPアドバイザリーの user_id） |
| client_user_id | FK | ○ | 予約者（IVP会員の user_id） |
| session_number | int | ○ | 第何回目か（1, 2, 3 …） |
| category | string | ○ | 相談カテゴリ |
| duration | int | - | 所要時間（分）。第1回は必須、第2回以降は null 可 |
| scheduled_at | datetime | - | 予定日時。未確定は null |
| method | string | - | Zoom / 電話 等。未確定は null |
| status | enum | ○ | 予約済み / 日程未確定 / 完了 / キャンセル |
| price | decimal | - | 料金（該当する場合） |
| created_at | datetime | ○ | 作成日時 |
| updated_at | datetime | ○ | 更新日時 |

**status 候補**: `予約済み` | `日程未確定` | `完了` | `キャンセル`

### 7.2 Chat Table（案）

| カラム | 型 | 必須 | 説明 |
|--------|------|------|------|
| id | PK | - | 一意ID |
| booking_id | FK | ○ | どの予約（セッション）のチャットか |
| sender_user_id | FK | ○ | 送信者 user_id |
| sender_role | enum | ○ | `IVP会員` / `IVPアドバイザリー`（表示・権限判定用） |
| message_text | text | ○ | 本文 |
| read_status | boolean | ○ | 既読フラグ（受信者側） |
| created_at | datetime | ○ | 送信日時 |

- 1 booking_id に対して複数メッセージ（1:N）。
- 権限・一覧フィルタでは `advisor_user_id` / `client_user_id` と `sender_role` を組み合わせて利用。

---

## 8. Permission Logic

### 8.1 IVP会員

- **表示対象**: `client_user_id = 自分の user_id` の booking のみ
- **操作**: 自分の予約の詳細・チャット・「日程を登録する」（対象 session のみ）

### 8.2 IVPアドバイザリー（badge 保有者）

- **表示対象**:
  1. **自分が予約したもの**: `client_user_id = 自分の user_id`
  2. **自分が担当するもの**: `advisor_user_id = 自分の user_id`
- **操作**:
  - 自分が予約したもの: IVP会員と同様（詳細・チャット・日程登録）
  - 自分が担当するもの: 詳細の閲覧・チャットの返信のみ（日程登録はクライアント側で実施する想定）

### 8.3 判定ロジック（擬似コード）

```
IF 自分.id == booking.client_user_id THEN 表示 & 予約者として操作可能
IF 自分.id == booking.advisor_user_id THEN 表示 & アドバイザーとして操作可能（チャット返信・詳細閲覧）
```

---

## 9. UX Consistency

- **リストUI**: 既存のコーチング一覧（予約済み・過去）のレイアウト・表項目を維持
- **チャットUI**: 既存のチャット（Drawer・バブル・既読・送信）をそのまま利用
- **変更点**: 表示対象の切り替え（IVP会員用 vs アドバイザー用）、「日程未確定」表示、「日程を登録する」ボタン、第2回以降の optional 入力のみ追加

---

## 10. Deliverables

### 10.1 Updated Flow Diagram

#### 10.1.1 予約フロー（IVP会員）

```mermaid
flowchart LR
    subgraph Entry
        A[IVP会員<br/>/mypage/ivp]
    end
    subgraph BookingFlow
        B[アドバイザー選択]
        C[相談テーマ]
        D[回数・時間<br/>第1回必須/第2回以降Optional]
        E[日時・方法<br/>第1回のみ必須]
        F[アンケート]
        G[確認・決済]
    end
    subgraph Result
        H[4件のBooking作成<br/>Session1:予約済み<br/>Session2-4:日程未確定]
    end
    A --> B --> C --> D --> E --> F --> G --> H
```

#### 10.1.2 ポータル・閲覧フロー

```mermaid
flowchart TB
    subgraph Roles
        R1[IVP会員]
        R2[IVP会員+<br/>IVPアドバイザリー]
    end
    subgraph Portals
        P1["/mypage/ivp<br/>自分の予約一覧"]
        P2["/mypage/advisory<br/>自分の予約 + 担当セッション一覧"]
    end
    subgraph Actions
        A1[チャット]
        A2[詳細]
        A3[日程を登録する<br/>日程未確定時のみ]
    end
    R1 --> P1
    R2 --> P1
    R2 --> P2
    P1 --> A1 & A2 & A3
    P2 --> A1 & A2
```

#### 10.1.3 日程未確定セッションの確定フロー

```mermaid
sequenceDiagram
    participant C as IVP会員
    participant Chat as チャット
    participant A as IVPアドバイザリー
    participant Detail as 詳細画面

    C->>Chat: チャットで日時希望を送信
    A->>Chat: 返信で日時調整
    C->>Chat: 合意
    C->>Detail: 詳細 → 日程を登録する
    C->>Detail: 日時・方法を入力して登録
    Detail->>Detail: status → 予約済み
```

---

### 10.2 Updated Screen List

| # | 画面名 | パス | 対象 | 備考 |
|---|--------|------|------|------|
| 1 | マイページ（IVP） | /mypage/ivp | IVP会員 | 従来どおり |
| 2 | アドバイザー用マイページ | /mypage/advisory | IVPアドバイザリー | 新規。IVPに近いUI＋担当セッション一覧 |
| 3 | コーチング一覧（予約者） | /mypage/consultation/coaching | IVP会員 | 自分の予約。チャット・詳細 |
| 4 | 自分が担当するセッション一覧 | /mypage/advisory 内セクション | IVPアドバイザリー | 新規。チャット・詳細 |
| 5 | 予約詳細 | （モーダルまたは /coaching/booking/[id] 等） | 両方 | 日程未確定時は「日程を登録する」を表示 |
| 6 | 日程登録 | 詳細内モーダル/サブ画面 | IVP会員 | 日時・方法入力。登録で status=予約済み |
| 7 | チャット Drawer | 一覧から開く | 両方 | 既存UI維持。session 単位で 1 スレッド |
| 8 | 新規予約フロー | advisor→new→session-plan→calendar→survey→confirmation | IVP会員 | Step3: 第1回必須/第2回以降Optional。Step4: 第1回のみ日時必須 |

---

### 10.3 DB Schema Proposal

#### 10.3.1 booking（コーチング予約セッション）

```sql
CREATE TABLE booking (
    id                BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_group_id  BIGINT NOT NULL,          -- 同一申込グループ
    advisor_user_id   BIGINT NOT NULL,          -- 担当アドバイザー
    client_user_id    BIGINT NOT NULL,          -- 予約者（IVP会員）
    session_number    INT NOT NULL,             -- 1, 2, 3 ...
    category          VARCHAR(100) NOT NULL,    -- 相談カテゴリ
    duration          INT NULL,                 -- 分。第1回必須、以降 optional
    scheduled_at      DATETIME NULL,            -- 予定日時
    method            VARCHAR(50) NULL,        -- Zoom / 電話 等
    status            VARCHAR(20) NOT NULL,     -- 予約済み/日程未確定/完了/キャンセル
    price             DECIMAL(10,2) NULL,
    created_at        DATETIME NOT NULL,
    updated_at        DATETIME NOT NULL,
    INDEX idx_advisor (advisor_user_id),
    INDEX idx_client (client_user_id),
    INDEX idx_status (status),
    INDEX idx_booking_group (booking_group_id)
);
```

#### 10.3.2 chat_message

```sql
CREATE TABLE chat_message (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_id      BIGINT NOT NULL,
    sender_user_id  BIGINT NOT NULL,
    sender_role     VARCHAR(30) NOT NULL,       -- IVP会員 / IVPアドバイザリー
    message_text    TEXT NOT NULL,
    read_status     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      DATETIME NOT NULL,
    INDEX idx_booking (booking_id),
    INDEX idx_sender (sender_user_id)
);
```

#### 10.3.3 booking_group（任意・1回の申込単位）

```sql
CREATE TABLE booking_group (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    client_user_id BIGINT NOT NULL,
    created_at  DATETIME NOT NULL,
    updated_at  DATETIME NOT NULL
);
```

---

### 10.4 API Impact List

| API | 種別 | 変更内容 |
|-----|------|----------|
| 予約一覧取得 | 既存/新規 | クエリに `client_user_id` または `advisor_user_id` でフィルタ。アドバイザー用は「自分が担当」一覧用に新規またはパラメータ追加 |
| 予約詳細取得 | 既存 | 権限チェック: client または advisor 本人のみ。レスポンスに `scheduled_at` null 時の表示用フラグや status を含める |
| 予約作成（新規予約） | 変更 | 第1回は duration/scheduled_at/method 必須。第2回以降は複数レコード作成し、duration/scheduled_at/method は null 許容、status=日程未確定 |
| 日程登録（更新） | 新規 | 指定 booking の `scheduled_at`, `method` を更新し、`status` を 予約済み に更新。client_user_id 本人のみ許可 |
| チャット一覧・送信・既読 | 既存/拡張 | `booking_id` でスレッド取得。送信時に `sender_role` を保存。アドバイザーは `advisor_user_id = 自分` の booking のみ送信可 |
| ユーザー role/badge 取得 | 既存 | アドバイザーポータル表示判定に利用。必要に応じて `/mypage/advisory` 用のメニュー取得 API を追加 |

---

### 10.5 State Transition Diagram（Booking status）

```mermaid
stateDiagram-v2
    [*] --> 日程未確定 : 第2回以降で作成
    [*] --> 予約済み : 第1回で日時登録済みで作成

    日程未確定 --> 予約済み : IVP会員が「日程を登録する」で日時・方法登録
    予約済み --> 完了 : セッション実施済み等
    予約済み --> キャンセル : キャンセル操作
    日程未確定 --> キャンセル : キャンセル操作

    完了 --> [*]
    キャンセル --> [*]
```

---

## 改訂履歴

| 版 | 日付 | 内容 |
|----|------|------|
| 3.0 | 2026-03-02 | Role/Permission、/mypage/advisory、担当セッション一覧、Chat 役割、Booking 第1回必須/第2回以降 Optional、日程登録、Data Model、API、State 図を追加・更新 |
