# 🎫 Group Registration & Ticket Distribution System - Testing Guide

## 📍 Navigation

### Access Points:
1. **IVP Mypage** → `🎫 マイチケット` card
2. Direct URL: `http://localhost:3000/mypage/tickets`

---

## 🧪 How to Test

### Step 1: View My Tickets Dashboard
```
URL: /mypage/tickets
```

**What you'll see:**
- 📊 Summary cards showing:
  - Total tickets
  - Assigned tickets
  - 🔴 Red indicator if unassigned tickets exist
- 📋 Ticket lists grouped by event
- Color-coded ticket cards by status:
  - 🔴 Red = UNASSIGNED
  - 🟡 Amber = INVITED
  - 🟢 Green = ASSIGNED
  - 🔵 Blue = CHECKED_IN

---

## 🎭 Mock Data Available

### Current User: 山田太郎 (member-001)

### Event 1: 不動産投資セミナー 2026春
- **Registration ID:** reg-001
- **Total Tickets:** 3
- **Breakdown:**
  - Ticket #1: ASSIGNED to 山田太郎 (自分)
  - Ticket #2: INVITED to child@example.com
  - Ticket #3: UNASSIGNED ← Test this!

### Event 2: VASマスタークラス
- **Registration ID:** reg-002
- **Total Tickets:** 2
- **Breakdown:**
  - Ticket #4: CHECKED_IN by 山田太郎
  - Ticket #5: ASSIGNED to 佐藤花子

---

## ✅ Test Scenarios

### Scenario 1: Invite Someone (UNASSIGNED → INVITED)
1. Go to `/mypage/tickets`
2. Find Event 1 (不動産投資セミナー)
3. Look for Ticket #3 (UNASSIGNED - red card)
4. Click **「招待を送る」** button
5. Enter email: `friend@example.com`
6. Click **「招待メールを送信」**

**Expected Result:**
- Toast notification: "✓ 招待を送信しました"
- Ticket status changes to INVITED (amber)
- Shows invited email address
- Shows expiration date (7 days from now)

---

### Scenario 2: Revoke Invitation (INVITED → UNASSIGNED)
1. Find Ticket #2 (INVITED to child@example.com)
2. Click **「招待を取り消す」** button

**Expected Result:**
- Toast: "✓ 招待を取り消しました"
- Ticket reverts to UNASSIGNED (red)
- Email and token cleared

---

### Scenario 3: Unassign Ticket (ASSIGNED → UNASSIGNED)
1. Find Event 2 (VASマスタークラス)
2. Look for Ticket #5 (ASSIGNED to 佐藤花子)
3. Click **「割当解除」** button

**Expected Result:**
- Toast: "✓ 割当を解除しました"
- Ticket becomes UNASSIGNED
- Member removed

**Note:** ⚠️ Cannot unassign Ticket #4 because it's CHECKED_IN (terminal state)

---

### Scenario 4: View QR Code (ASSIGNED status)
1. Find any ASSIGNED ticket
2. Click **「QRコード表示」** button

**Expected:** QR code modal (to be implemented)

---

## 🔒 Security Validations to Test

### 1. Ownership Check
- ✅ Only purchaser can invite/revoke/unassign
- ✅ Error if trying to modify someone else's ticket

### 2. State Machine Validation
- ✅ Cannot invite INVITED/ASSIGNED ticket
- ✅ Cannot unassign CHECKED_IN ticket
- ✅ Cannot revoke UNASSIGNED ticket

### 3. Email Validation
- ✅ Must be valid email format
- ✅ Cannot be empty

---

## 🎨 UI Features to Check

### Visual Indicators
- 🔴 **Red summary card** - Unassigned tickets warning
- 📧 **Mail icon** - Invited status
- ✅ **Check icon** - Checked-in status
- 👤 **User icon** - Assigned status

### Status Badges
- UNASSIGNED: Grey badge
- INVITED: Amber badge
- ASSIGNED: Green badge
- CHECKED_IN: Blue badge
- CANCELLED: Red badge

### Action Buttons
| Status | Available Actions |
|--------|------------------|
| UNASSIGNED | 「招待を送る」 |
| INVITED | 「招待を取り消す」 |
| ASSIGNED | 「QRコード表示」「割当解除」* |
| CHECKED_IN | View only (terminal) |

*Cannot unassign self

---

## 📂 File Structure

```
lib/
  ├── ticket-system-types.ts      # All types & interfaces
  ├── mock-ticket-data.ts         # Sample data
  └── ticket-service.ts           # Business logic

app/mypage/tickets/
  └── page.tsx                    # My Tickets Dashboard
```

---

## 🔄 Full User Flow (To Be Implemented)

### Purchase Flow
1. Event List → Select Event
2. Click 「このイベントに申し込み」
3. Choose Group Registration (quantity > 1)
4. Complete payment
5. Redirects to My Tickets page

### Invitation Flow
1. My Tickets → Find UNASSIGNED ticket
2. Click 「招待を送る」
3. Enter recipient email
4. System sends email with claim link
5. Recipient clicks link → Claim page
6. Recipient logs in/registers
7. System validates email match
8. Ticket → ASSIGNED, QR generated

### Check-in Flow
1. At event venue
2. Scan QR code
3. System validates:
   - Ticket exists
   - Status = ASSIGNED
   - Event match
   - Not already checked in
4. Status → CHECKED_IN
5. Display success

---

## 🧩 Next Implementation Steps

1. ✅ Domain model & types
2. ✅ Mock data
3. ✅ Business logic service
4. ✅ My Tickets Dashboard
5. ⏳ Claim Ticket page (`/ticket/claim?token=xxx`)
6. ⏳ QR Code generator/viewer
7. ⏳ Check-in scanner interface
8. ⏳ Email templates
9. ⏳ API routes
10. ⏳ Database integration

---

## 💡 Tips for Testing

### Quick Access
```bash
# Start dev server
npm run dev

# Open browser
http://localhost:3000/mypage/ivp

# Click 🎫 マイチケット card
```

### Inspect Mock Data
```typescript
// Check current state
import { mockTickets, getTicketSummary } from '@/lib/mock-ticket-data'

console.log(mockTickets)
console.log(getTicketSummary('member-001'))
```

### Test Error Cases
- Try inviting with invalid email
- Try revoking unassigned ticket
- Try unassigning checked-in ticket
- Observe toast error messages

---

## 🎯 Success Criteria

✅ Can view all purchased tickets
✅ Can invite someone (UNASSIGNED → INVITED)
✅ Can revoke invitation (INVITED → UNASSIGNED)
✅ Can unassign ticket (ASSIGNED → UNASSIGNED)
✅ Cannot unassign CHECKED_IN ticket
✅ Color-coded status indicators
✅ Red warning for unassigned tickets
✅ Proper error handling with toast notifications

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify mock data in `/lib/mock-ticket-data.ts`
3. Check service validations in `/lib/ticket-service.ts`
4. Review component state in React DevTools

Happy Testing! 🎉
