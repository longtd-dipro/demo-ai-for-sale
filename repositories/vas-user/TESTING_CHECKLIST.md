# ✅ Testing Checklist - Immediate Validation Flow

## 🚀 Quick Start
```bash
npm run dev
→ http://localhost:3000/mypage/ivp
→ Click "📅 イベント一覧"
→ Select event → "このイベントに申し込み"
```

---

## Test Scenarios

### ✅ Scenario 1: All Members Exist (Happy Path)

**Input:**
```
Participant 2: sato@example.com
Participant 3: suzuki@example.com
```

**Expected:**
- [ ] No warning dialog
- [ ] Direct proceed to payment
- [ ] Completion shows "3枚 配布済み"
- [ ] All 3 tickets show [QR表示] button
- [ ] No INVITED tickets

---

### ⚠️ Scenario 2: Mixed (Some Non-Members)

**Input:**
```
Participant 2: sato@example.com      (exists)
Participant 3: newuser@test.com      (does NOT exist)
```

**Expected:**
- [ ] Warning dialog appears
- [ ] Shows "newuser@test.com は未登録です"
- [ ] Can click "戻る" or "このまま申し込む"
- [ ] After proceed:
  - [ ] Completion shows "2枚 配布済み" + "1枚 招待中"
  - [ ] Tickets 1 & 2 have [QR表示]
  - [ ] Ticket 3 shows "招待メール送信済み"

---

### 📧 Scenario 3: All Non-Members

**Input:**
```
Participant 2: person1@new.com
Participant 3: person2@new.com
```

**Expected:**
- [ ] Warning dialog lists both emails
- [ ] After proceed:
  - [ ] Completion shows "1枚 配布済み" (purchaser only)
  - [ ] "2枚 招待中"
  - [ ] Only ticket 1 has [QR表示]

---

### ❌ Scenario 4: Validation Errors

**Input:**
```
Participant 2: invalid-email      (bad format)
Participant 3: yamada@example.com (duplicate)
```

**Expected:**
- [ ] Red border on fields
- [ ] Error messages appear
- [ ] Toast: "入力内容を確認してください"
- [ ] Cannot proceed

---

### 🔁 Scenario 5: Duplicate Within Group

**Input:**
```
Participant 2: friend@test.com
Participant 3: friend@test.com    (same!)
```

**Expected:**
- [ ] Both fields show error
- [ ] Message: "同じメールアドレスが複数回入力されています"
- [ ] Cannot proceed

---

### 💳 Scenario 6: Payment Validation

**Actions:**
- Select credit card
- Leave fields empty
- Click submit

**Expected:**
- [ ] Validation errors for:
  - [ ] Card number
  - [ ] Expiry
  - [ ] CVV
  - [ ] Cardholder name

---

### 🪑 Scenario 7: Seat Selection (Offline Event)

**Actions:**
- Select group of 3
- Only select 2 seats
- Click submit

**Expected:**
- [ ] Error: "3席を選択してください（現在2席選択済み）"
- [ ] Cannot proceed

---

## Visual Checks

### Registration Page
- [ ] Group member forms appear dynamically
- [ ] Email validation shows real-time
- [ ] Participant count updates correctly
- [ ] Summary panel shows correct total
- [ ] "確認中..." spinner shows during validation

### Warning Dialog
- [ ] Modal appears for non-members
- [ ] Lists all non-member emails
- [ ] Info alert explains invitation process
- [ ] Both buttons work correctly

### Completion Page
- [ ] Registration ID displays
- [ ] Ticket count badges correct
- [ ] ASSIGNED tickets grouped separately
- [ ] INVITED tickets grouped separately
- [ ] QR buttons only for ASSIGNED
- [ ] Status badges color-coded correctly

---

## Edge Cases

### Edge 1: Rapid Clicking
**Actions:**
- Fill form
- Click submit multiple times rapidly

**Expected:**
- [ ] Button disabled during validation
- [ ] Only one API call made
- [ ] No duplicate registrations

---

### Edge 2: Browser Back Button
**Actions:**
- Start registration
- See warning dialog
- Press browser back

**Expected:**
- [ ] Returns to registration form
- [ ] Data still filled
- [ ] No errors

---

### Edge 3: URL Manipulation
**Actions:**
- Go directly to `/mypage/events/complete` without data

**Expected:**
- [ ] No crash
- [ ] Shows basic completion UI
- [ ] No ticket status section

---

## Performance Checks

- [ ] Member check completes in < 500ms
- [ ] Form validation is instant
- [ ] No UI freezing
- [ ] Smooth transitions

---

## Accessibility Checks

- [ ] Tab navigation works
- [ ] Error messages announced
- [ ] Dialog can be closed with ESC
- [ ] Focus management correct

---

## Mock Data Reference

### ✅ Existing Members (will be ASSIGNED)
```
yamada@example.com  → 山田太郎 (member-001)
sato@example.com    → 佐藤花子 (member-002)
suzuki@example.com  → 鈴木一郎 (member-003)
```

### ⏳ Non-Members (will be INVITED)
```
child@example.com
newuser@test.com
friend@example.com
person1@new.com
anyone@notregistered.com
```

---

## Browser Testing

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

---

## Console Checks

Open DevTools and verify:
- [ ] No errors in console
- [ ] No React warnings
- [ ] Network requests successful
- [ ] No memory leaks

---

## Sign-off Criteria

Implementation is ready when:

- [ ] All 7 test scenarios pass
- [ ] All edge cases handled
- [ ] No console errors
- [ ] Performance acceptable
- [ ] UI matches design
- [ ] Mobile responsive
- [ ] Accessibility compliant
- [ ] Documentation complete

---

**QA Sign-off:** ________________  
**Date:** ________________  
**Status:** ⬜ PASS | ⬜ FAIL | ⬜ BLOCKED
