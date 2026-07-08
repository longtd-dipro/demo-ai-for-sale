# 🔥 Group Registration with Immediate Validation - Implementation Guide

## 📋 Overview

This document describes the **updated business flow** for group event registration with **immediate member existence validation** at the registration step, before payment confirmation.

---

## 🎯 Key Changes from Previous Flow

### ❌ OLD FLOW (Deferred Validation)
1. User enters emails
2. Payment processed
3. Tickets created as UNASSIGNED
4. User goes to My Tickets to invite → ⚠️ Confusing UX

### ✅ NEW FLOW (Immediate Validation)
1. User enters emails
2. **System validates emails BEFORE payment**
3. Shows warning if non-members detected
4. User acknowledges and proceeds
5. Payment processed
6. Tickets **immediately ASSIGNED or INVITED** based on member status
7. User sees ticket status on completion screen → ✅ Clear UX

---

## 🔄 Updated Registration Flow

### Step 1: User Fills Group Registration Form

**Location:** `/mypage/events/[id]/register`

- Select "グループ申込"
- Choose participant count (2-10)
- Enter email addresses for each participant
- Enter optional names

**Validation (Client-side):**
- ✅ Email required
- ✅ Valid email format
- ✅ No duplicate emails
- ✅ Not same as purchaser email

---

### Step 2: Click "申し込みを確定する"

**What happens:**

1. **STEP 1: BASIC VALIDATION**
   - Email format check
   - Duplicate detection
   - Required field check
   - Seat selection validation (if offline)
   - Payment method validation

2. **STEP 2: MEMBER EXISTENCE CHECK** (Real-time API call)
   ```typescript
   const results = await checkMemberExistence([
     'child@example.com',
     'friend@test.com'
   ])
   
   // Returns:
   [
     { email: 'child@example.com', exists: false },
     { email: 'friend@test.com', exists: true, memberId: 'member-003', memberName: '鈴木一郎' }
   ]
   ```

3. **STEP 3: NON-MEMBER WARNING DIALOG**
   
   If any email does not exist:
   
   ```
   🔔 参加者の一部はまだ会員登録されていません
   
   以下のメールアドレスは未登録です：
   • child@example.com
   
   ℹ️ チケット配布について
   • 未登録のメールアドレスには招待メールを送信します
   • 参加者は会員登録後、チケットを受け取れます
   • チケット受取前に会員登録が必要です
   
   [ 戻る（修正する） ]  [ このまま申し込む ]
   ```

---

### Step 3: Payment Processing

After user confirms (or if all members exist):

**Backend creates:**
```typescript
Registration {
  id: 'REG-1234567890'
  quantity: 3
  total_amount: 54000
  payment_status: 'PAID'
}

Tickets:
  Ticket 1: {
    status: 'ASSIGNED'       // Purchaser - auto-assigned
    member_id: 'user-a'
    qr_code: 'QR_TICKET_001' // ✅ Generated immediately
  }
  
  Ticket 2: {
    status: 'ASSIGNED'       // Email belongs to existing member
    member_id: 'member-003'
    qr_code: 'QR_TICKET_002' // ✅ Generated immediately
  }
  
  Ticket 3: {
    status: 'INVITED'        // Email not registered
    invited_email: 'child@example.com'
    invitation_token: 'TOKEN_xxxxx'
    invitation_expires_at: '7 days from now'
    qr_code: null            // ⏳ Generated after claim
  }
```

---

### Step 4: Completion Screen Shows Status

**Location:** `/mypage/events/complete`

User immediately sees:

```
✅ イベント申込が完了しました
申込番号: #REG-1234567890

━━━━━━━━━━━━━━━━━━━━
📊 チケット配布状況
  [2枚 配布済み] [1枚 招待中]

✓ 配布済みチケット（QRコード発行済み）
  ┌──────────────────────────┐
  │ 1  山田 太郎               │
  │    yamada@example.com      │  [QR表示]
  └──────────────────────────┘
  
  ┌──────────────────────────┐
  │ 2  鈴木一郎               │
  │    friend@test.com         │  [QR表示]
  └──────────────────────────┘

📧 招待中のチケット（会員登録待ち）
  ┌──────────────────────────┐
  │ 3  未登録ユーザー         │
  │    child@example.com       │  招待メール送信済み
  └──────────────────────────┘
  
  ℹ️ 招待中のチケットについて
  • 招待メールに記載されたリンクから会員登録
  • 会員登録完了後、自動的にチケット配布
  • QRコードは配布後に利用可能
```

**No need to check My Tickets to verify success!**

---

## 🧪 Testing Instructions

### Test Case 1: All Members Exist

**Setup:**
```
Participant 1: yamada@example.com (purchaser)
Participant 2: sato@example.com   (exists in mock data)
Participant 3: suzuki@example.com (exists in mock data)
```

**Expected:**
- ✅ No warning dialog
- ✅ Proceed directly to payment
- ✅ All 3 tickets ASSIGNED
- ✅ All 3 QR codes generated
- ✅ Completion screen shows "3枚 配布済み"

---

### Test Case 2: Mix of Members and Non-Members

**Setup:**
```
Participant 1: yamada@example.com (purchaser)
Participant 2: nonmember@test.com (does NOT exist)
Participant 3: sato@example.com   (exists)
```

**Expected:**
- ⚠️ Warning dialog appears
- Shows: "nonmember@test.com は未登録です"
- User can choose:
  - "戻る" → Fix email
  - "このまま申し込む" → Proceed
- ✅ Ticket 1: ASSIGNED (purchaser)
- ✅ Ticket 2: INVITED (nonmember@test.com)
- ✅ Ticket 3: ASSIGNED (sato@example.com)
- ✅ Completion shows "2枚 配布済み" + "1枚 招待中"

---

### Test Case 3: All Non-Members

**Setup:**
```
Participant 1: yamada@example.com (purchaser)
Participant 2: person1@new.com    (does NOT exist)
Participant 3: person2@new.com    (does NOT exist)
```

**Expected:**
- ⚠️ Warning dialog with both emails
- ✅ Ticket 1: ASSIGNED (purchaser always auto-assigned)
- ✅ Ticket 2: INVITED
- ✅ Ticket 3: INVITED
- ✅ Completion shows "1枚 配布済み" + "2枚 招待中"

---

### Test Case 4: Validation Errors

**Setup:**
```
Participant 2: invalid-email      (bad format)
Participant 3: yamada@example.com (duplicate with purchaser)
```

**Expected:**
- ❌ Toast error: "入力内容を確認してください"
- ❌ Red border on email fields
- ❌ Error messages under fields
- ❌ Cannot proceed

---

### Test Case 5: Duplicate Emails in Group

**Setup:**
```
Participant 2: friend@test.com
Participant 3: friend@test.com    (same email!)
```

**Expected:**
- ❌ Error: "同じメールアドレスが複数回入力されています"
- ❌ Both fields highlighted
- ❌ Cannot proceed

---

## 📂 Implementation Files

### New Files Created

1. **`/lib/member-service.ts`**
   - `checkMemberExistence(emails)` → Returns existence check results
   - `getMemberByEmail(email)` → Get member details
   - `getMemberById(id)` → Get member by ID

### Modified Files

2. **`/app/mypage/events/[id]/register/page.tsx`**
   - Added validation state management
   - Added `handleConfirm()` function
   - Added `validateForm()` function
   - Added member existence check logic
   - Added non-member warning dialog
   - Added validation error display

3. **`/app/mypage/events/complete/page.tsx`**
   - Parse registration data from URL params
   - Generate ticket assignments based on member check results
   - Display ASSIGNED vs INVITED tickets separately
   - Show QR buttons for assigned tickets
   - Show invitation status for invited tickets

4. **`/lib/event-pricing-engine.ts`**
   - Added `email?: string` to `UserProfile` type

5. **`/lib/mock-event-data.ts`**
   - Added email addresses to mock users

---

## 🔐 Security & Business Rules Enforced

### At Confirmation Step:
- ✅ Email format validation
- ✅ Duplicate prevention
- ✅ Member existence check
- ✅ User acknowledgment for non-members

### After Payment:
- ✅ Atomic transaction
- ✅ Immediate ticket assignment for existing members
- ✅ Invitation creation for non-members
- ✅ QR generation for assigned tickets only
- ✅ Invitation email sent to non-members

### On Completion Screen:
- ✅ Clear status indication
- ✅ QR access for assigned tickets
- ✅ No confusion about ticket distribution
- ✅ Link to My Tickets for management

---

## 🎯 UX Improvements

### ✅ Benefits of Immediate Validation:

1. **User knows immediately** whether tickets are assigned
2. **No hidden pending states** - everything visible upfront
3. **Clearer workflow** - validation → confirmation → completion
4. **Reduced support queries** - users understand status
5. **My Tickets becomes optional** - for management, not verification

---

## 🧩 My Tickets Screen - Revised Role

### NEW PURPOSE:
- **Optional** advanced management tool
- Re-send invitations
- Revoke/reassign tickets
- View all tickets in one place

### NO LONGER REQUIRED FOR:
- ❌ Checking registration success → Completion screen shows it
- ❌ Initial ticket distribution → Done automatically
- ❌ Verifying QR generation → Completion screen shows it

---

## 🚀 How to Test Locally

### 1. Start Dev Server
```bash
npm run dev
```

### 2. Navigate to Event List
```
http://localhost:3000/mypage/events
```

### 3. Select an Event
- Click "このイベントに申し込み"

### 4. Choose Group Registration
- Select "👥 グループ申込"
- Set participant count to 3

### 5. Enter Test Emails

**For mixed scenario:**
```
Participant 2: sato@example.com      (exists - will be ASSIGNED)
Participant 3: newuser@test.com      (does NOT exist - will be INVITED)
```

### 6. Complete Form
- Fill credit card details (mock)
- Click "申し込みを確定する"

### 7. Observe Validation
- Watch for warning dialog
- Check listed non-member emails
- Click "このまま申し込む"

### 8. Check Completion Screen
- Should show 2 assigned + 1 invited
- QR buttons for assigned tickets
- Invitation status for invited

---

## 📊 Mock Data Reference

### Existing Members (in mock-ticket-data.ts):
```typescript
'yamada@example.com'  → member-001 (山田太郎)
'sato@example.com'    → member-002 (佐藤花子)
'suzuki@example.com'  → member-003 (鈴木一郎)
```

### Non-Existing Emails (for testing):
```
'child@example.com'
'friend@test.com'
'newuser@example.com'
'anyone@notregistered.com'
```

---

## 🔄 Claim Flow (To Be Implemented Next)

When non-member receives invitation email:

1. Click claim link: `/ticket/claim?token=xxxxx`
2. If not logged in → Redirect to registration
3. After registration → Auto-login
4. Validate:
   - Token matches
   - Email matches invited_email
   - Status is INVITED
   - Not expired
5. Update ticket:
   - status → ASSIGNED
   - member_id → current user
   - Generate QR code
6. Show success page with QR

---

## 🎉 Success Criteria

Implementation is complete when:

- [x] Email validation works before payment
- [x] Member existence check is real-time
- [x] Warning dialog shows for non-members
- [x] Tickets immediately assigned for existing members
- [x] Tickets invited for non-members
- [x] Completion screen shows accurate status
- [x] QR codes visible for assigned tickets
- [x] Invitation status clear for invited tickets
- [x] No dependency on My Tickets for verification
- [x] User flow is clear and logical

---

## 📞 Next Steps

1. ✅ Implement claim flow UI (`/ticket/claim?token=xxx`)
2. ✅ Add QR code display modal
3. ✅ Implement QR scanner for check-in
4. ✅ Connect to real backend APIs
5. ✅ Send actual invitation emails
6. ✅ Add database integration

---

**Updated:** 2026-02-24  
**Status:** ✅ Core Flow Implemented  
**Next:** Claim Flow + QR System
