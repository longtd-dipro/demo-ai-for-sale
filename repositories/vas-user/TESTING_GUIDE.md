# 🎫 Testing Guide - Group Registration & Ticket System

## 📍 Quick Start

### 1️⃣ Start Development Server
```bash
npm run dev
```

### 2️⃣ Access the Feature
1. Open browser: `http://localhost:3000/mypage/ivp`
2. Click on the **🎫 マイチケット** card
3. You'll be redirected to: `/mypage/tickets`

---

## 🎭 What You Can Test

### ✅ Current Features Available:

#### 1. **View My Tickets Dashboard**
- See all your purchased tickets
- Grouped by event
- Color-coded by status:
  - 🔴 Red = UNASSIGNED (not distributed yet)
  - 🟡 Amber = INVITED (email sent, waiting for claim)
  - 🟢 Green = ASSIGNED (linked to a member)
  - 🔵 Blue = CHECKED_IN (already participated)

#### 2. **Send Invitation**
- Find an UNASSIGNED ticket (red card)
- Click **「招待を送る」** button
- Enter recipient's email
- System changes status to INVITED

#### 3. **Revoke Invitation**
- Find an INVITED ticket (amber card)
- Click **「招待を取り消す」** button
- Ticket reverts to UNASSIGNED

#### 4. **Unassign Ticket**
- Find an ASSIGNED ticket (green card)
- Click **「割当解除」** button
- Ticket becomes UNASSIGNED again
- ⚠️ Cannot unassign if CHECKED_IN

#### 5. **View QR Code** (Coming soon)
- ASSIGNED tickets show **「QRコード表示」** button
- Click to display QR code for check-in

---

## 📊 Mock Data Available

### Current Test User
- **Name:** 山田太郎
- **Member ID:** member-001

### Event 1: 不動産投資セミナー 2026春
```
Registration ID: reg-001
Total Tickets: 3

Ticket #1: ✅ ASSIGNED to 山田太郎 (yourself)
Ticket #2: 📧 INVITED to child@example.com
Ticket #3: 🔴 UNASSIGNED ← Test inviting this one!
```

### Event 2: VASマスタークラス
```
Registration ID: reg-002
Total Tickets: 2

Ticket #4: 🔵 CHECKED_IN by 山田太郎
Ticket #5: ✅ ASSIGNED to 佐藤花子 ← Test unassigning this one!
```

---

## 🧪 Step-by-Step Test Scenarios

### Scenario 1: Invite Someone to an Event
```
1. Go to /mypage/tickets
2. Find "不動産投資セミナー 2026春"
3. Locate Ticket #3 (red UNASSIGNED card)
4. Click 「招待を送る」
5. Enter email: friend@example.com
6. Click 「招待メールを送信」

Expected:
✓ Toast: "招待を送信しました"
✓ Card turns amber (INVITED status)
✓ Shows invited email address
✓ Shows expiration date
```

### Scenario 2: Cancel an Invitation
```
1. Find Ticket #2 (amber INVITED card)
2. Click 「招待を取り消す」

Expected:
✓ Toast: "招待を取り消しました"
✓ Card turns red (UNASSIGNED)
✓ Email and token cleared
```

### Scenario 3: Remove Assignment
```
1. Find "VASマスタークラス" event
2. Locate Ticket #5 (green ASSIGNED to 佐藤花子)
3. Click 「割当解除」

Expected:
✓ Toast: "割当を解除しました"
✓ Card turns red (UNASSIGNED)
✓ Member removed
```

### Scenario 4: Try Invalid Actions (Error Cases)
```
Test A: Try to invite an already INVITED ticket
Expected: ❌ Error toast

Test B: Try to unassign a CHECKED_IN ticket
Expected: ❌ Error toast

Test C: Try to invite with invalid email
Expected: ❌ Error toast
```

---

## 🔍 What to Look For

### Visual Indicators
- ✅ **Red warning badge** on summary if unassigned tickets exist
- ✅ **Color-coded ticket cards** (red/amber/green/blue)
- ✅ **Status badges** with clear labels
- ✅ **Action buttons** appear based on ticket status

### Functional Validation
- ✅ Cannot invite already invited/assigned tickets
- ✅ Cannot unassign checked-in tickets
- ✅ Cannot unassign your own ticket
- ✅ Email format validation
- ✅ Proper toast notifications (success/error)

### UI/UX
- ✅ Responsive layout
- ✅ Smooth transitions
- ✅ Clear hierarchy (event → tickets)
- ✅ Helpful descriptions
- ✅ Consistent spacing and colors

---

## 📂 File Locations

```
lib/
├── ticket-system-types.ts      # Domain model & types
├── mock-ticket-data.ts         # Sample data
└── ticket-service.ts           # Business logic

app/mypage/
├── ivp/page.tsx               # Added マイチケット link
└── tickets/page.tsx           # My Tickets Dashboard

docs/
└── TICKET_SYSTEM_TESTING_GUIDE.md  # Detailed guide

scripts/
└── test-ticket-system.js      # Console test helpers
```

---

## 🐛 Known Limitations (To Be Implemented)

1. ⏳ **Claim Flow** (`/ticket/claim?token=xxx`)
   - Recipient receives email
   - Clicks claim link
   - Logs in/registers
   - System validates and assigns ticket

2. ⏳ **QR Code System**
   - Generate unique QR per ticket
   - Display QR in modal
   - Scanner interface for check-in

3. ⏳ **Real Email Sending**
   - Currently just mock
   - Need email service integration

4. ⏳ **Database Integration**
   - Currently using mock data
   - Need API routes + DB

5. ⏳ **Admin Dashboard**
   - Force assign tickets
   - View all states
   - Audit logs

---

## 💡 Tips for Testing

### Browser Console
```javascript
// Open DevTools (F12)
// View current tickets state
console.log(mockTickets)

// Check user's summary
console.log(getTicketSummary('member-001'))
```

### Reset Mock Data
```bash
# If you want to reset state
# Just refresh the page
# Mock data reloads fresh each time
```

### Test Different Users
```javascript
// In mock-ticket-data.ts
// Change current user ID to test different perspectives
const currentUserId = 'member-002' // Instead of member-001
```

---

## 🎯 Success Checklist

Before marking this feature complete, verify:

- [ ] Can access /mypage/tickets from IVP page
- [ ] Dashboard shows correct ticket counts
- [ ] Red warning appears for unassigned tickets
- [ ] Can invite someone (UNASSIGNED → INVITED)
- [ ] Can revoke invitation (INVITED → UNASSIGNED)
- [ ] Can unassign ticket (ASSIGNED → UNASSIGNED)
- [ ] Cannot unassign CHECKED_IN ticket
- [ ] Cannot unassign own ticket
- [ ] Email validation works
- [ ] Toast notifications appear correctly
- [ ] Status badges show correct colors
- [ ] Action buttons are context-aware

---

## 📞 Need Help?

1. **Check Documentation:**
   - `/docs/TICKET_SYSTEM_TESTING_GUIDE.md` - Detailed guide
   - `/scripts/test-ticket-system.js` - Console helpers

2. **Review Code:**
   - `/lib/ticket-system-types.ts` - Type definitions
   - `/lib/ticket-service.ts` - Business logic
   - `/app/mypage/tickets/page.tsx` - UI component

3. **Debug:**
   - Open React DevTools
   - Check component state
   - View console logs

---

## 🚀 Next Phase

Once this is validated, next steps:
1. Implement claim flow UI
2. Build QR code generator/scanner
3. Create email templates
4. Build API routes
5. Database integration
6. Admin dashboard

---

Happy Testing! 🎉

For questions or issues, check the browser console or review the mock data in `/lib/mock-ticket-data.ts`.
