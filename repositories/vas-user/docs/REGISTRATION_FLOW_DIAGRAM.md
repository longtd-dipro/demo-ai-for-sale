# 🔄 Group Registration Flow Diagram

## Visual Flow: Immediate Validation at Registration Step

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER STARTS GROUP REGISTRATION               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  📋 REGISTRATION FORM                                           │
│  (/mypage/events/[id]/register)                                 │
│                                                                  │
│  ┌────────────────────────────────────────┐                    │
│  │ Select: 👥 グループ申込                 │                    │
│  │ Participant Count: [2] [3] [4] ...     │                    │
│  └────────────────────────────────────────┘                    │
│                                                                  │
│  Participant 1 (Applicant): yamada@example.com ✓               │
│  Participant 2: [sato@example.com      ]                       │
│  Participant 3: [newuser@test.com      ]                       │
│                                                                  │
│  Payment: Credit Card / Bank Transfer                          │
│  [申し込みを確定する]                                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  ⚡ VALIDATION STEP 1: CLIENT-SIDE                              │
│                                                                  │
│  ✓ Email format valid                                          │
│  ✓ No duplicate emails                                         │
│  ✓ All required fields filled                                  │
│  ✓ Seat selection complete (if offline)                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  ⚡ VALIDATION STEP 2: MEMBER EXISTENCE CHECK (API)             │
│                                                                  │
│  API Call: checkMemberExistence([                              │
│    'sato@example.com',                                         │
│    'newuser@test.com'                                          │
│  ])                                                             │
│                                                                  │
│  Response: [                                                    │
│    { email: 'sato@example.com',                                │
│      exists: true,                                              │
│      memberId: 'member-002',                                    │
│      memberName: '佐藤花子' }                                   │
│    { email: 'newuser@test.com',                                │
│      exists: false }                                            │
│  ]                                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │   Non-members?    │
                    └─────────┬─────────┘
                          YES │  NO
                ┌─────────────┴────┐
                │                  │
                ▼                  ▼
┌───────────────────────┐   ┌──────────────────┐
│  ⚠️  WARNING DIALOG   │   │  PROCEED DIRECT  │
│                       │   └──────────────────┘
│  🔔 参加者の一部は    │            │
│  まだ会員登録されて   │            │
│  いません             │            │
│                       │            │
│  未登録:              │            │
│  • newuser@test.com   │            │
│                       │            │
│  [戻る] [このまま]    │            │
└───────────────────────┘            │
          │         │                │
     BACK │         │ PROCEED        │
          │         └────────┬───────┘
          │                  │
          ▼                  ▼
    ┌─────────┐    ┌─────────────────────────────────┐
    │ GO BACK │    │  💳 PAYMENT PROCESSING          │
    │ TO FORM │    │                                  │
    └─────────┘    │  Create Registration            │
                   │  Charge Payment                  │
                   │  Create Tickets ↓                │
                   └─────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│  🎫 TICKET CREATION LOGIC                                       │
│                                                                  │
│  For Each Participant:                                          │
│                                                                  │
│  ┌─────────────────────────────────────────────────┐           │
│  │ Participant 1 (Purchaser)                       │           │
│  │ ✓ Always ASSIGNED                               │           │
│  │ ✓ member_id = yamada (member-001)              │           │
│  │ ✓ qr_code = QR_TICKET_001 ← GENERATED          │           │
│  └─────────────────────────────────────────────────┘           │
│                                                                  │
│  ┌─────────────────────────────────────────────────┐           │
│  │ Participant 2: sato@example.com                 │           │
│  │ ✓ Member EXISTS → ASSIGNED                      │           │
│  │ ✓ member_id = sato (member-002)                │           │
│  │ ✓ qr_code = QR_TICKET_002 ← GENERATED          │           │
│  └─────────────────────────────────────────────────┘           │
│                                                                  │
│  ┌─────────────────────────────────────────────────┐           │
│  │ Participant 3: newuser@test.com                 │           │
│  │ ⏳ Member NOT EXISTS → INVITED                   │           │
│  │ ⏳ invited_email = newuser@test.com             │           │
│  │ ⏳ invitation_token = TOKEN_xxxxx               │           │
│  │ ⏳ qr_code = null (generated after claim)       │           │
│  │ 📧 Send invitation email                        │           │
│  └─────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│  ✅ COMPLETION SCREEN                                           │
│  (/mypage/events/complete)                                      │
│                                                                  │
│  🎉 イベント申込が完了しました                                   │
│  申込番号: #REG-1234567890                                       │
│                                                                  │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                   │
│  📊 チケット配布状況                                             │
│  [2枚 配布済み] [1枚 招待中]                                    │
│                                                                  │
│  ✓ 配布済みチケット（QRコード発行済み）                          │
│  ┌────────────────────────────────┐                            │
│  │ 1  山田 太郎                    │  [QR表示] ← CAN VIEW NOW  │
│  │    yamada@example.com          │                            │
│  └────────────────────────────────┘                            │
│  ┌────────────────────────────────┐                            │
│  │ 2  佐藤花子                     │  [QR表示] ← CAN VIEW NOW  │
│  │    sato@example.com            │                            │
│  └────────────────────────────────┘                            │
│                                                                  │
│  📧 招待中のチケット（会員登録待ち）                             │
│  ┌────────────────────────────────┐                            │
│  │ 3  未登録ユーザー               │  招待メール送信済み         │
│  │    newuser@test.com            │  会員登録後に配布           │
│  └────────────────────────────────┘                            │
│                                                                  │
│  [イベント一覧に戻る] [マイチケットで管理]                       │
└─────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
        ┌─────────────────────┐       ┌─────────────────────┐
        │  📅 EVENT LIST      │       │  🎫 MY TICKETS      │
        │  (All events)       │       │  (Optional mgmt)    │
        └─────────────────────┘       └─────────────────────┘
```

---

## Key Decision Points

### 1️⃣ Member Existence Check
```
IF member exists:
  → status = ASSIGNED
  → qr_code = GENERATED IMMEDIATELY
  → User can view QR right away
  
IF member does NOT exist:
  → status = INVITED
  → qr_code = null (until claim)
  → Send invitation email
  → User must register first
```

### 2️⃣ User Acknowledgment
```
IF non-members detected:
  → SHOW WARNING DIALOG
  → User explicitly chooses:
     - Go back and fix
     - OR proceed knowing status
  
IF all members exist:
  → PROCEED DIRECTLY
  → No warning needed
```

### 3️⃣ Completion Screen Transparency
```
NO HIDDEN STATES
✓ Show exactly what happened
✓ Clear ticket status
✓ QR access for assigned
✓ Clear next steps for invited
```

---

## Comparison: OLD vs NEW

### ❌ OLD FLOW (Confusing)
```
Register → Pay → All UNASSIGNED → Go to My Tickets → Invite → Wait
                                                      ↑
                                            User must do this
                                            to know status
```

### ✅ NEW FLOW (Clear)
```
Register → Validate → Warning (if needed) → Pay → Immediate Assignment
                                                   ↓
                                          Completion shows status
                                          User knows everything
```

---

## Visual Legend

| Symbol | Meaning |
|--------|---------|
| ✓ | Success / Completed |
| ⏳ | Pending / Waiting |
| ⚠️ | Warning / Attention needed |
| 🔔 | Dialog / Notification |
| 📧 | Email sent |
| 💳 | Payment processed |
| 🎫 | Ticket created |
| 🎉 | Success state |
| ⚡ | Validation step |

---

## Time to Resolution

### OLD FLOW:
```
User registers → 5 min later checks My Tickets → Sees UNASSIGNED
→ Confused? → Contacts support → 30 min wasted
```

### NEW FLOW:
```
User registers → Immediate confirmation with status
→ Clear understanding → 0 support queries
```

---

**This diagram explains the entire flow visually!** 🎨
