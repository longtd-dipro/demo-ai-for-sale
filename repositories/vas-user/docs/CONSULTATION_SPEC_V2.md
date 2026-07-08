# 【個別相談】機能仕様書 (Updated Spec v2.0)

**作成日**: 2026-02-23  
**作成者**: Business Analyst  
**バージョン**: 2.0  
**更新内容**: Routing変更、事前アンケート提出の統合、回数・時間選択の追加

---

## 📋 目次

1. [変更概要](#1-変更概要)
2. [Routing / Navigation](#2-routing--navigation)
3. [画面構成・Flow](#3-画面構成flow)
4. [画面詳細仕様](#4-画面詳細仕様)
5. [データ構造](#5-データ構造)
6. [API仕様](#6-api仕様)
7. [削除・変更対象](#7-削除変更対象)
8. [実装チェックリスト](#8-実装チェックリスト)

---

## 1. 変更概要

### 1.1 主要な変更点

#### 🔄 Routing変更
- **旧**: `mypage/ivp` → `mypage/consultation` → 各サービス選択
- **新**: `mypage/ivp` → `mypage/consultation/coaching` (直接遷移)
- `mypage/consultation` ページは**完全削除**

#### 📝 事前アンケート提出
- 新規予約の**最初のステップ**として独立した画面を配置
- 既提出ユーザーには「修正提出」の選択肢を表示
- 旧flow内のアンケートステップは削除

#### ⏱️ 回数・時間選択の追加
- 複数回の予約を1度に登録可能
- 各回ごとに時間(30/60/90分)を選択
- Max回数、pricing mappingを明確化

---

## 2. Routing / Navigation

### 2.1 変更前 (旧仕様)

```
mypage/ivp
  └── mypage/consultation (サービス選択)
        ├── mypage/consultation/school
        ├── mypage/consultation/coaching
        └── mypage/consultation/products
```

### 2.2 変更後 (新仕様)

```
mypage/ivp
  ├── mypage/consultation/school
  ├── mypage/consultation/coaching  ← Entry Point (個別相談)
  └── mypage/consultation/products
```

#### Navigation詳細

| From | To | Trigger | Note |
|------|----|---------|----|
| `mypage/ivp` | `mypage/consultation/coaching` | 「個別相談」カードクリック | **直接遷移** |
| `mypage/consultation/coaching` | `mypage/consultation/coaching/survey-submit` | 「新規予約」ボタン | 事前アンケート提出画面 |

### 2.3 削除対象

- ❌ **Route**: `/mypage/consultation`
- ❌ **Component**: `app/mypage/consultation/page.tsx`
- ❌ **Navigation**: IVP画面の「個別相談」→「consultation」へのリンク

---

## 3. 画面構成・Flow

### 3.1 全体Flow図

```mermaid
graph TD
    A[mypage/ivp] -->|個別相談クリック| B[mypage/consultation/coaching]
    
    B -->|新規予約| C[Step 1: 事前アンケート提出]
    C -->|Submit成功| D[Step 2: アドバイザリー選択]
    D -->|選択| E[Step 3: 相談内容選択]
    E -->|選択| F[Step 4: 回数・時間選択]
    F -->|選択| G[Step 5: 日時選択]
    G -->|確定| H[確認画面]
    H -->|予約確定| I[完了画面]
    
    style C fill:#e3f2fd
    style F fill:#fff3e0
```

### 3.2 画面一覧

| No | Screen ID | 画面名 | Route | Status |
|----|-----------|--------|-------|--------|
| 1 | IVP001 | IVPマイページ | `/mypage/ivp` | **変更** |
| ~~2~~ | ~~CONS001~~ | ~~個別相談トップ~~ | ~~`/mypage/consultation`~~ | **❌削除** |
| 3 | COACH001 | コーチングトップ | `/mypage/consultation/coaching` | **既存** |
| 4 | COACH002 | **事前アンケート提出** | `/mypage/consultation/coaching/survey-submit` | **🆕新規** |
| 5 | COACH003 | アドバイザリー選択 | `/mypage/consultation/coaching/advisor` | **既存** |
| 6 | COACH004 | 相談内容選択 | `/mypage/consultation/coaching/new` | **既存** |
| 7 | COACH005 | **回数・時間選択** | `/mypage/consultation/coaching/session-plan` | **🆕新規** |
| 8 | COACH006 | 日時選択 | `/mypage/consultation/coaching/calendar` | **既存** |
| 9 | COACH007 | 確認画面 | `/mypage/consultation/coaching/confirmation` | **既存** |
| 10 | COACH008 | 完了画面 | `/mypage/consultation/coaching/complete` | **既存** |

---

## 4. 画面詳細仕様

### 4.1 IVP001: IVPマイページ (変更)

**Route**: `/mypage/ivp`

#### 変更内容

```tsx
// 旧実装
{
  icon: '🤝',
  title: '個別相談',
  description: 'スクール・コーチング・物販',
  href: '/mypage/consultation',  // ← 変更前
}

// 新実装
{
  icon: '🤝',
  title: '個別相談',
  description: 'スクール・コーチング・物販',
  href: '/mypage/consultation/coaching',  // ← 変更後 (直接遷移)
}
```

#### 表示内容
- タイトル: `個別相談`
- 説明: `専門アドバイザーとの1対1相談サービス`
- アイコン: `🤝` または `💬`

---

### 4.2 COACH002: 事前アンケート提出 (新規)

**Route**: `/mypage/consultation/coaching/survey-submit`  
**Trigger**: `mypage/consultation/coaching` の「新規予約」ボタン

#### UI構成

##### Header
```
┌─────────────────────────────────────┐
│ ← 戻る                               │
│ 事前アンケート提出                   │
│ コーチング予約をスムーズに進めるため │
└─────────────────────────────────────┘
```

##### Alert (既提出ユーザーの場合)

```tsx
<Alert variant="info">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>既に提出済みです</AlertTitle>
  <AlertDescription>
    以前のアンケート内容を使用して予約を進めます。
    内容を変更する場合は、下記フォームから修正してください。
  </AlertDescription>
</Alert>
```

##### Instruction Text

```
以下の質問にご回答ください。
より的確なアドバイスを提供するために活用します。

※アンケート内容は担当アドバイザーに共有されます。
※提出後も修正が可能です。
```

##### Form Items

1. **担当アドバイザーを選択した理由**
   - Type: `Textarea`
   - Rows: 3
   - Required: Yes
   - Placeholder: `例：不動産投資の経験が豊富で、具体的なアドバイスをいただけそうだから`

2. **アドバイザーとお話したい内容（最大3つ）**
   - Type: `Textarea`
   - Rows: 5
   - Required: Yes
   - Placeholder: 
     ```
     例：
     1. 初めての不動産投資の進め方
     2. 融資戦略の立て方
     3. 収益物件の選定基準
     ```

3. **アドバイザー制度終了後にどんな結果を得たいか（GOAL）**
   - Type: `Textarea`
   - Rows: 4
   - Required: Yes
   - Placeholder: `例：年間キャッシュフロー300万円を達成したい`

##### Action Buttons

```tsx
<div className="flex justify-center gap-4">
  <Button variant="outline" onClick={goBack}>
    キャンセル
  </Button>
  
  <Button 
    onClick={handleSubmit}
    disabled={!isFormValid || isSubmitting}
  >
    {isAlreadySubmitted ? '修正提出（提出済みの内容を上書き）する' : '提出する'}
  </Button>
</div>
```

#### Behavior

1. **初回ユーザー**
   - Alert非表示
   - 空フォーム表示
   - ボタンテキスト: `提出する`

2. **既提出ユーザー**
   - Alert表示
   - 既存回答をフォームにpre-fill
   - ボタンテキスト: `修正提出（提出済みの内容を上書き）する`

3. **Validation**
   - 全項目必須
   - 各項目10文字以上
   - Submit失敗時はエラーメッセージ表示

4. **Submit成功後**
   - Toast通知: `✓ アンケートを提出しました`
   - 自動遷移: `Step 2: アドバイザリー選択`

#### API Call

```typescript
POST /api/consultation/survey
{
  userId: string
  advisorReason: string
  discussionTopics: string
  goalAfterProgram: string
  submittedAt: string
}

Response:
{
  success: boolean
  surveyId: string
  isUpdate: boolean  // true if overwriting existing survey
}
```

---

### 4.3 COACH003: アドバイザリー選択 (既存)

**Route**: `/mypage/consultation/coaching/advisor`

#### 変更点
- **なし** (UI/UX/Logic維持)
- 前画面から遷移: `survey-submit` → `advisor`

---

### 4.4 COACH004: 相談内容選択 (既存)

**Route**: `/mypage/consultation/coaching/new`

#### 現在のUI
```
どのような相談をご希望ですか？

[資産形成相談]  [不動産投資相談]
[キャッシュフロー相談]  [ライフプラン相談]
```

#### 変更点
- **なし** (既存のまま維持)

---

### 4.5 COACH005: 回数・時間選択 (新規)

**Route**: `/mypage/consultation/coaching/session-plan`

#### UI構成

##### Header
```
┌─────────────────────────────────────┐
│ ← 戻る                               │
│ コーチング予約                       │
│ Step 4: 回数・時間を選択             │
└─────────────────────────────────────┘
```

##### Progress Indicator
```
[✓] アンケート → [✓] アドバイザー → [✓] 相談内容 → [●] 回数・時間 → [ ] 日時
```

##### 回数選択

```tsx
<Label>何回のセッションをご希望ですか？</Label>

<RadioGroup value={sessionCount}>
  <RadioGroupItem value="1">1回</RadioGroupItem>
  <RadioGroupItem value="2">2回</RadioGroupItem>
  <RadioGroupItem value="3">3回</RadioGroupItem>
  <RadioGroupItem value="4">4回 (最大)</RadioGroupItem>
</RadioGroup>
```

##### 時間選択 (各回ごと)

```tsx
{Array.from({ length: sessionCount }).map((_, index) => (
  <Card key={index}>
    <CardHeader>
      <CardTitle>第{index + 1}回目のセッション</CardTitle>
    </CardHeader>
    <CardContent>
      <Label>時間を選択</Label>
      <RadioGroup value={sessionDurations[index]}>
        <RadioGroupItem value="30">
          30分 - ¥10,000
          <Badge>クイック相談</Badge>
        </RadioGroupItem>
        <RadioGroupItem value="60">
          60分 - ¥18,000
          <Badge variant="success">おすすめ</Badge>
        </RadioGroupItem>
        <RadioGroupItem value="90">
          90分 - ¥25,000
          <Badge>じっくり相談</Badge>
        </RadioGroupItem>
      </RadioGroup>
    </CardContent>
  </Card>
))}
```

##### Summary Box

```tsx
<Card className="bg-blue-50">
  <CardContent>
    <h3>選択内容</h3>
    <div>
      <p>セッション回数: {sessionCount}回</p>
      <div>
        {sessionDurations.map((duration, idx) => (
          <div key={idx}>
            第{idx + 1}回: {duration}分 - ¥{getPriceByDuration(duration).toLocaleString()}
          </div>
        ))}
      </div>
      <Separator />
      <p className="font-bold">
        合計金額: ¥{totalPrice.toLocaleString()} (税込)
      </p>
    </div>
  </CardContent>
</Card>
```

##### Action Buttons

```tsx
<div className="flex justify-center gap-4">
  <Button variant="outline" onClick={goBack}>戻る</Button>
  <Button onClick={handleNext} disabled={!isValid}>
    次へ進む
  </Button>
</div>
```

#### Business Rules

##### Max回数
- **最大4回まで** 予約可能
- 5回以上は別途お問い合わせ

##### Pricing
| 時間 | 価格 (税込) | 説明 |
|-----|------------|------|
| 30分 | ¥10,000 | クイック相談 |
| 60分 | ¥18,000 | 標準相談 (おすすめ) |
| 90分 | ¥25,000 | 詳細相談 |

##### 複数回割引 (Option)
- 2回以上予約で5%割引
- 3回以上予約で10%割引
- 4回予約で15%割引

※割引適用は要件次第で実装

#### Data Structure

```typescript
interface SessionPlan {
  sessionCount: number  // 1-4
  sessions: {
    sessionNumber: number  // 1, 2, 3, 4
    duration: 30 | 60 | 90  // minutes
    price: number
    scheduledDate?: string  // YYYY-MM-DD (後で設定)
    scheduledTime?: string  // HH:mm (後で設定)
  }[]
  totalPrice: number
  discountApplied?: {
    type: 'multi_session'
    rate: number  // 0.05, 0.10, 0.15
    amount: number
  }
}
```

#### Validation
- 必須: `sessionCount` 選択済み
- 必須: 全セッションの`duration`が選択済み
- エラー: 回数が1未満または4超過

---

### 4.6 COACH006: 日時選択 (既存)

**Route**: `/mypage/consultation/coaching/calendar`

#### 変更点

##### 複数回予約の場合
- **各セッションごとに日時を選択**
- カレンダーを繰り返し表示

```tsx
{sessionPlan.sessions.map((session, index) => (
  <Card key={index}>
    <CardHeader>
      <CardTitle>第{session.sessionNumber}回目の日時選択</CardTitle>
      <CardDescription>
        時間: {session.duration}分 / 料金: ¥{session.price.toLocaleString()}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Calendar
        selectedDate={session.scheduledDate}
        selectedTime={session.scheduledTime}
        onDateChange={(date) => updateSession(index, { scheduledDate: date })}
        onTimeChange={(time) => updateSession(index, { scheduledTime: time })}
      />
    </CardContent>
  </Card>
))}
```

##### Validation
- 全セッションの日時が選択済み
- 日時の重複チェック
- 過去日時の選択不可

---

### 4.7 COACH007: 確認画面 (既存)

**Route**: `/mypage/consultation/coaching/confirmation`

#### 表示内容 (複数回予約対応)

```tsx
<Card>
  <CardHeader>
    <CardTitle>予約内容の確認</CardTitle>
  </CardHeader>
  <CardContent>
    {/* 基本情報 */}
    <div>
      <Label>相談カテゴリ</Label>
      <p>{categoryName}</p>
    </div>
    
    <div>
      <Label>担当アドバイザー</Label>
      <p>{advisorName}</p>
    </div>
    
    <Separator />
    
    {/* セッション詳細 */}
    <Label>セッション詳細</Label>
    {sessionPlan.sessions.map((session, idx) => (
      <Card key={idx} className="mb-2">
        <CardContent>
          <h4>第{session.sessionNumber}回目</h4>
          <div>日時: {session.scheduledDate} {session.scheduledTime}</div>
          <div>時間: {session.duration}分</div>
          <div>料金: ¥{session.price.toLocaleString()}</div>
        </CardContent>
      </Card>
    ))}
    
    <Separator />
    
    {/* 料金サマリー */}
    <div>
      <Label>料金合計</Label>
      {sessionPlan.discountApplied && (
        <div className="text-green-600">
          割引: -{sessionPlan.discountApplied.rate * 100}%
          (-¥{sessionPlan.discountApplied.amount.toLocaleString()})
        </div>
      )}
      <p className="text-2xl font-bold">
        ¥{sessionPlan.totalPrice.toLocaleString()} (税込)
      </p>
    </div>
  </CardContent>
</Card>

<div className="flex gap-4">
  <Button variant="outline" onClick={goBack}>戻る</Button>
  <Button onClick={handleConfirm}>予約を確定する</Button>
</div>
```

---

### 4.8 ~~COACH009: 事前アンケート (旧)~~ (削除)

**Route**: ~~`/mypage/consultation/coaching/survey`~~

#### 削除理由
- 新規予約の**Step 1**として`survey-submit`に統合
- Flow内で重複表示を回避

---

## 5. データ構造

### 5.1 Survey (事前アンケート)

```typescript
interface CoachingSurvey {
  id: string
  userId: string
  advisorReason: string  // 担当アドバイザーを選択した理由
  discussionTopics: string  // お話したい内容（最大3つ）
  goalAfterProgram: string  // 終了後の目標 (GOAL)
  submittedAt: string  // ISO 8601
  updatedAt?: string  // ISO 8601 (修正提出時)
  isModified: boolean  // 修正提出かどうか
}
```

### 5.2 SessionPlan (回数・時間選択)

```typescript
interface SessionPlan {
  sessionCount: number  // 1-4
  sessions: Session[]
  totalPrice: number
  discountApplied?: Discount
}

interface Session {
  sessionNumber: number  // 1, 2, 3, 4
  duration: 30 | 60 | 90  // minutes
  price: number
  scheduledDate?: string  // YYYY-MM-DD
  scheduledTime?: string  // HH:mm
  method: 'zoom' | 'phone'
}

interface Discount {
  type: 'multi_session'
  rate: number  // 0.05, 0.10, 0.15
  amount: number
}
```

### 5.3 Booking (予約)

```typescript
interface CoachingBooking {
  id: string
  userId: string
  advisorId: string
  categoryId: string
  surveyId: string  // 事前アンケートID
  sessionPlan: SessionPlan
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}
```

---

## 6. API仕様

### 6.1 事前アンケート提出

#### `POST /api/consultation/survey`

##### Request
```json
{
  "userId": "user123",
  "advisorReason": "不動産投資の経験が豊富で...",
  "discussionTopics": "1. 初めての不動産投資の進め方\n2. 融資戦略...",
  "goalAfterProgram": "年間キャッシュフロー300万円を達成したい"
}
```

##### Response (201 Created)
```json
{
  "success": true,
  "surveyId": "survey_abc123",
  "isUpdate": false,
  "message": "アンケートを提出しました"
}
```

##### Response (200 OK - 修正提出)
```json
{
  "success": true,
  "surveyId": "survey_abc123",
  "isUpdate": true,
  "message": "アンケートを修正しました"
}
```

##### Error (400 Bad Request)
```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "全ての項目を入力してください"
}
```

---

### 6.2 既存アンケート取得

#### `GET /api/consultation/survey?userId={userId}`

##### Response (200 OK)
```json
{
  "success": true,
  "survey": {
    "id": "survey_abc123",
    "userId": "user123",
    "advisorReason": "...",
    "discussionTopics": "...",
    "goalAfterProgram": "...",
    "submittedAt": "2026-02-23T10:30:00Z",
    "isModified": false
  }
}
```

##### Response (404 Not Found)
```json
{
  "success": false,
  "error": "NOT_FOUND",
  "message": "アンケートが見つかりません"
}
```

---

### 6.3 複数回予約作成

#### `POST /api/consultation/booking`

##### Request
```json
{
  "userId": "user123",
  "advisorId": "advisor_tanaka",
  "categoryId": "asset-formation",
  "surveyId": "survey_abc123",
  "sessionPlan": {
    "sessionCount": 3,
    "sessions": [
      {
        "sessionNumber": 1,
        "duration": 60,
        "price": 18000,
        "scheduledDate": "2026-03-10",
        "scheduledTime": "14:00",
        "method": "zoom"
      },
      {
        "sessionNumber": 2,
        "duration": 90,
        "price": 25000,
        "scheduledDate": "2026-03-17",
        "scheduledTime": "15:00",
        "method": "zoom"
      },
      {
        "sessionNumber": 3,
        "duration": 60,
        "price": 18000,
        "scheduledDate": "2026-03-24",
        "scheduledTime": "14:00",
        "method": "phone"
      }
    ],
    "totalPrice": 58050,
    "discountApplied": {
      "type": "multi_session",
      "rate": 0.05,
      "amount": 3050
    }
  }
}
```

##### Response (201 Created)
```json
{
  "success": true,
  "bookingId": "booking_xyz789",
  "sessions": [
    {
      "sessionId": "session_001",
      "sessionNumber": 1,
      "scheduledDate": "2026-03-10",
      "scheduledTime": "14:00"
    },
    {
      "sessionId": "session_002",
      "sessionNumber": 2,
      "scheduledDate": "2026-03-17",
      "scheduledTime": "15:00"
    },
    {
      "sessionId": "session_003",
      "sessionNumber": 3,
      "scheduledDate": "2026-03-24",
      "scheduledTime": "14:00"
    }
  ],
  "message": "予約が確定しました"
}
```

---

## 7. 削除・変更対象

### 7.1 削除対象ファイル

| File Path | 削除理由 |
|-----------|---------|
| `app/mypage/consultation/page.tsx` | サービス選択画面を削除 |
| `app/mypage/consultation/coaching/survey/page.tsx` | 新しい`survey-submit`に統合 |

### 7.2 変更対象ファイル

| File Path | 変更内容 |
|-----------|---------|
| `app/mypage/ivp/page.tsx` | 「個別相談」のhrefを`/mypage/consultation/coaching`に変更 |
| `app/mypage/consultation/coaching/page.tsx` | 「新規予約」ボタンのhrefを`/coaching/survey-submit`に変更 |
| `app/mypage/consultation/coaching/new/page.tsx` | 前ステップを`survey-submit` → `advisor` → `new`に変更 |
| `app/mypage/consultation/coaching/advisor/page.tsx` | 既存のまま (変更なし) |
| `app/mypage/consultation/coaching/duration/page.tsx` | **削除** → `session-plan`に統合 |

### 7.3 新規作成ファイル

| File Path | 目的 |
|-----------|------|
| `app/mypage/consultation/coaching/survey-submit/page.tsx` | 事前アンケート提出画面 |
| `app/mypage/consultation/coaching/session-plan/page.tsx` | 回数・時間選択画面 |

---

## 8. 実装チェックリスト

### Phase 1: Routing変更

- [ ] IVP画面の「個別相談」リンクを`/mypage/consultation/coaching`に変更
- [ ] `mypage/consultation/page.tsx`を削除
- [ ] Navigationテスト (IVP → Coaching直接遷移)

### Phase 2: 事前アンケート提出

- [ ] `survey-submit/page.tsx`を作成
- [ ] UI実装 (Alert, Form, Buttons)
- [ ] API実装 (`POST /api/consultation/survey`)
- [ ] 既存アンケート取得 (`GET /api/consultation/survey`)
- [ ] Validation実装
- [ ] Submit後の遷移 (→ アドバイザリー選択)

### Phase 3: 回数・時間選択

- [ ] `session-plan/page.tsx`を作成
- [ ] 回数選択UI (1-4回)
- [ ] 時間選択UI (各回ごと)
- [ ] 料金計算ロジック
- [ ] 割引計算ロジック (Option)
- [ ] Summary Box表示
- [ ] Validation実装

### Phase 4: 日時選択対応

- [ ] Calendar画面を複数回対応に変更
- [ ] 各セッションごとに日時選択
- [ ] 日時重複チェック
- [ ] 全セッション選択完了の判定

### Phase 5: 確認画面対応

- [ ] 複数セッション表示
- [ ] 料金サマリー表示
- [ ] 割引表示 (適用時)
- [ ] 予約確定API実装

### Phase 6: 旧コンポーネント削除

- [ ] `consultation/page.tsx`削除
- [ ] `coaching/survey/page.tsx`削除
- [ ] `coaching/duration/page.tsx`削除または統合

### Phase 7: Testing

- [ ] E2E Test: IVP → Coaching全Flow
- [ ] 事前アンケート提出 (初回)
- [ ] 事前アンケート修正提出
- [ ] 複数回予約 (2, 3, 4回)
- [ ] 単回予約 (1回)
- [ ] 料金計算 (割引あり/なし)
- [ ] Validation Error処理
- [ ] API Error処理

---

## 9. Flow Diagram (詳細)

### 9.1 事前アンケート提出の条件分岐

```mermaid
graph TD
    A[新規予約ボタンクリック] --> B{アンケート提出済み?}
    
    B -->|未提出| C[空フォーム表示]
    B -->|提出済み| D[既存回答をpre-fill]
    
    C --> E[フォーム入力]
    D --> F[Alert表示: 既に提出済みです]
    
    F --> G[修正または既存内容で続行]
    G --> E
    
    E --> H{Validation}
    H -->|NG| I[エラー表示]
    H -->|OK| J[Submit API Call]
    
    I --> E
    J --> K{API Success?}
    
    K -->|OK| L[Toast: 提出完了]
    K -->|NG| M[エラー通知]
    
    L --> N[Step 2: アドバイザー選択へ]
    M --> E
```

### 9.2 回数・時間選択の処理Flow

```mermaid
graph TD
    A[回数・時間選択画面] --> B[回数選択: 1-4回]
    
    B --> C{各セッションの時間選択}
    C --> D[Session 1: 30/60/90分]
    C --> E[Session 2: 30/60/90分]
    C --> F[Session 3: 30/60/90分]
    C --> G[Session 4: 30/60/90分]
    
    D & E & F & G --> H[料金計算]
    H --> I{割引適用判定}
    
    I -->|2回以上| J[5% OFF計算]
    I -->|3回以上| K[10% OFF計算]
    I -->|4回| L[15% OFF計算]
    I -->|1回のみ| M[割引なし]
    
    J & K & L & M --> N[合計金額表示]
    N --> O{全選択完了?}
    
    O -->|OK| P[次へ進む可能]
    O -->|NG| Q[ボタン無効化]
    
    P --> R[Step 5: 日時選択へ]
```

---

## 10. UI/UX Notes

### 10.1 事前アンケート提出

#### 既提出ユーザーへの配慮
- 明確なAlert表示で既提出を通知
- ボタンテキストで「修正提出」であることを明示
- 既存回答をpre-fillして編集の手間を削減

#### Validation Feedback
- リアルタイムバリデーション (文字数カウント)
- エラー箇所を赤枠でハイライト
- Submit失敗時は具体的なエラーメッセージ

### 10.2 回数・時間選択

#### 視覚的フィードバック
- 選択中のSessionをハイライト
- 料金をリアルタイム更新
- 割引額を緑色で強調表示

#### おすすめの誘導
- 60分プランに`おすすめ`バッジ
- 3回プランに「お得」バッジ (10% OFF)

### 10.3 日時選択 (複数回対応)

#### Session単位の管理
- 各Sessionをカード形式で区切って表示
- 選択済みのSessionは折りたたみ可能
- 未選択のSessionは展開して強調

#### 日時の重複防止
- 同じ日時が選択されたら警告
- 自動的に次の空き枠を提案

---

## 11. Error Handling

### 11.1 API Error Scenarios

| Error Code | Scenario | User Message | Action |
|-----------|----------|--------------|--------|
| 400 | Validation Error | 入力内容を確認してください | フォームに戻る |
| 401 | Unauthorized | セッションが切れました。再ログインしてください | Login画面へ |
| 404 | Survey Not Found | アンケートが見つかりません | 新規作成を促す |
| 409 | Time Slot Conflict | 選択した日時は既に予約済みです | 別の日時を選択 |
| 500 | Server Error | システムエラーが発生しました。しばらくしてから再度お試しください | Retry可能 |

### 11.2 Client-side Validation

```typescript
// 事前アンケート
const validateSurvey = (data: SurveyFormData) => {
  const errors: ValidationError[] = []
  
  if (data.advisorReason.length < 10) {
    errors.push({ field: 'advisorReason', message: '10文字以上入力してください' })
  }
  
  if (data.discussionTopics.length < 20) {
    errors.push({ field: 'discussionTopics', message: '20文字以上入力してください' })
  }
  
  if (data.goalAfterProgram.length < 10) {
    errors.push({ field: 'goalAfterProgram', message: '10文字以上入力してください' })
  }
  
  return errors
}

// セッションプラン
const validateSessionPlan = (plan: SessionPlan) => {
  const errors: ValidationError[] = []
  
  if (plan.sessionCount < 1 || plan.sessionCount > 4) {
    errors.push({ field: 'sessionCount', message: '1-4回の範囲で選択してください' })
  }
  
  plan.sessions.forEach((session, idx) => {
    if (!session.duration) {
      errors.push({ 
        field: `session${idx}`, 
        message: `第${idx + 1}回の時間を選択してください` 
      })
    }
  })
  
  return errors
}
```

---

## 12. 付録

### 12.1 用語集

| 用語 | 説明 |
|------|------|
| 事前アンケート | コーチング開始前にユーザーが提出する質問票 |
| 修正提出 | 既に提出済みのアンケート内容を上書き更新すること |
| セッション | コーチングの1回分の相談時間 (30/60/90分) |
| セッションプラン | 複数回のセッションをまとめた予約計画 |
| 複数回割引 | 2回以上予約時に適用される割引率 |

### 12.2 参考リンク

- [Next.js App Router](https://nextjs.org/docs/app)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [React Hook Form](https://react-hook-form.com/)

---

## 変更履歴

| Date | Version | Author | Changes |
|------|---------|--------|---------|
| 2026-02-23 | 2.0 | BA Team | 初版作成: Routing変更、事前アンケート統合、回数・時間選択追加 |

---

**End of Document**
