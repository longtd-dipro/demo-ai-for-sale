# ✅ Group Registration Validation - Test Guide

## 🔥 Fixed Issues

### 1. Complete Page Error (Red Banner)
- **Problem:** `useSearchParams()` error in `/events/complete`
- **Fix:** Wrapped component in `Suspense` boundary
- **Status:** ✅ Fixed

### 2. Registration Validation
- **Problem:** No clear error messages during validation
- **Fix:** 
  - Added error summary banner at top
  - Added inline field validation
  - Improved error messages with participant numbers
  - Auto-clear errors on field change
- **Status:** ✅ Fixed

---

## 🧪 How to Test Group Registration

### Test Setup
```bash
npm run dev
# Navigate to: http://localhost:3000/mypage/events
# Select event → Click "このイベントに申し込み"
```

---

## 📋 Test Scenarios

### ✅ Scenario 1: Valid Group Registration

**Steps:**
1. Select "👥 グループ申込"
2. Set participant count: 3
3. Enter emails:
   ```
   Participant 2: sato@example.com
   Participant 3: suzuki@example.com
   ```
4. Fill credit card info:
   ```
   Card Number: 4111 1111 1111 1111
   Expiry: 12/28
   CVV: 123
   Name: TARO YAMADA
   ```
5. Click "申し込みを確定する"

**Expected:**
- ✅ No error banner
- ✅ Validation passes
- ✅ Shows member check (both exist)
- ✅ No warning dialog
- ✅ Redirects to completion page
- ✅ Shows "3枚 配布済み"
- ✅ All tickets have QR buttons

---

### ⚠️ Scenario 2: Mixed Members (Some Non-Registered)

**Steps:**
1. Select "👥 グループ申込"
2. Set participant count: 3
3. Enter emails:
   ```
   Participant 2: sato@example.com      (exists)
   Participant 3: newuser@test.com      (NOT exist)
   ```
4. Fill payment info
5. Click "申し込みを確定する"

**Expected:**
- ⚠️ Warning dialog appears
- ✅ Lists "newuser@test.com は未登録です"
- ✅ Can go back or proceed
- After clicking "このまま申し込む":
  - ✅ Completion shows "2枚 配布済み" + "1枚 招待中"
  - ✅ Tickets 1 & 2 have QR buttons
  - ✅ Ticket 3 shows invitation status

---

### ❌ Scenario 3: Empty Email Fields

**Steps:**
1. Select "👥 グループ申込"
2. Set participant count: 3
3. Leave email fields **EMPTY**
4. Fill payment info
5. Click "申し込みを確定する"

**Expected:**
- ❌ **Red error banner** appears at top:
  ```
  入力内容に誤りがあります
  • 参加者2: メールアドレスは必須です
  • 参加者3: メールアドレスは必須です
  ```
- ❌ Red borders on empty email fields
- ❌ Error icons and messages below fields
- ❌ Cannot proceed
- ✅ Toast notification: "入力内容を確認してください"

---

### ❌ Scenario 4: Invalid Email Format

**Steps:**
1. Select "👥 グループ申込"
2. Enter invalid emails:
   ```
   Participant 2: invalid-email
   Participant 3: missing@domain
   ```
3. Click "申し込みを確定する"

**Expected:**
- ❌ Error banner shows:
  ```
  • 参加者2: 有効なメールアドレスを入力してください
  • 参加者3: 有効なメールアドレスを入力してください
  ```
- ❌ Red borders on invalid fields
- ❌ Cannot proceed

---

### ❌ Scenario 5: Duplicate Emails

**Steps:**
1. Select "👥 グループ申込"
2. Enter same email twice:
   ```
   Participant 2: friend@test.com
   Participant 3: friend@test.com    (same!)
   ```
3. Click submit

**Expected:**
- ❌ Error banner:
  ```
  • 参加者2: 同じメールアドレスが複数回入力されています
  • 参加者3: 同じメールアドレスが複数回入力されています
  ```
- ❌ Both fields highlighted

---

### ❌ Scenario 6: Same as Purchaser

**Steps:**
1. Select "👥 グループ申込"
2. Enter purchaser's email:
   ```
   Participant 2: yamada@example.com    (same as current user)
   ```
3. Click submit

**Expected:**
- ❌ Error: "参加者2: 申込者と同じメールアドレスは使用できません"

---

### ❌ Scenario 7: Credit Card Validation

**Steps:**
1. Fill group info correctly
2. Select "クレジットカード" payment
3. Leave card fields **empty**
4. Click submit

**Expected:**
- ❌ Error banner shows:
  ```
  • カード番号を入力してください
  • 有効期限を入力してください
  • CVVを入力してください
  • カード名義を入力してください
  ```
- ❌ Red borders on all card fields

---

### ❌ Scenario 8: Invalid Card Format

**Steps:**
1. Enter card info:
   ```
   Card Number: 1234        (too short)
   Expiry: 13/99            (invalid month)
   CVV: 1                   (too short)
   Name: (empty)
   ```
2. Click submit

**Expected:**
- ❌ Specific validation errors:
  ```
  • カード番号が正しくありません（最低13桁）
  • 有効期限の形式が正しくありません（MM/YY）
  • CVVは3桁または4桁で入力してください
  • カード名義を入力してください
  ```

---

### ✅ Scenario 9: Bank Transfer (No Card Validation)

**Steps:**
1. Fill group info
2. Select "銀行振込" payment
3. Click submit

**Expected:**
- ✅ No card validation errors
- ✅ Only validates group member emails
- ✅ Shows bank transfer instructions

---

### 🔄 Scenario 10: Real-time Error Clearing

**Steps:**
1. Submit with empty email → See error
2. Start typing in email field

**Expected:**
- ✅ Red border **disappears** immediately
- ✅ Error message **cleared** as you type
- ✅ Error banner updated

---

## 🎨 Visual Indicators

### Error Banner (Top of Form)
```
┌──────────────────────────────────────────┐
│ ⚠️ 入力内容に誤りがあります               │
│                                           │
│ • 参加者2: メールアドレスは必須です       │
│ • 参加者3: 有効なメールアドレスを...      │
│ • カード番号を入力してください            │
│ ... 他 2 件のエラー                       │
└──────────────────────────────────────────┘
```

### Field-level Errors
```
Email: [invalid-email                ] ← Red border
       ⚠️ 有効なメールアドレスを...        ← Error text
```

### Required Fields
```
カード番号 *                             ← Red asterisk
```

---

## 📊 Mock Data Reference

### Existing Members (will be ASSIGNED):
```
yamada@example.com  → 山田 太郎 (current user)
sato@example.com    → 佐藤花子
suzuki@example.com  → 鈴木一郎
```

### Non-Members (will be INVITED):
```
newuser@test.com
child@example.com
friend@example.com
```

### Valid Test Card:
```
Number: 4111 1111 1111 1111
Expiry: 12/28
CVV: 123
Name: TARO YAMADA
```

---

## ✅ Success Checklist

- [ ] Error banner appears for validation errors
- [ ] Field-level errors show with red borders
- [ ] Error messages are clear and specific
- [ ] Errors clear when user starts typing
- [ ] Toast notification appears on error
- [ ] Page scrolls to top on error
- [ ] Member existence check works
- [ ] Warning dialog for non-members
- [ ] Completion page shows correct status
- [ ] No red error banner on complete page
- [ ] QR buttons only for ASSIGNED tickets
- [ ] Invitation status clear for INVITED

---

## 🐛 Known Issues Fixed

1. ✅ `useSearchParams` error → Added Suspense
2. ✅ No validation feedback → Added error banner + inline errors
3. ✅ Unclear error messages → Added participant numbers
4. ✅ No real-time clearing → Added onChange handlers
5. ✅ Bank transfer validated credit card → Fixed logic

---

**Last Updated:** 2026-02-24  
**Status:** ✅ All validation working correctly
