# 📺 イベントセミナーオンライン受講 - Implementation Complete

## ✅ What Was Implemented

A dedicated page for **online and hybrid event attendance**, separate from registration management. Users can access Zoom links for upcoming events and view archives for past events (if allowed).

---

## 🎯 Page Purpose

**URL:** `/mypage/online-events`

**Purpose:**
- Attend online events via Zoom
- Watch event archives (見逃し配信)
- **NOT** for registration management
- **NOT** for payment status

---

## 📊 Display Logic (Critical Business Rules)

### Events Shown ONLY IF:
```typescript
✅ event.type IN ('オンライン', 'ハイブリッド')
✅ registration.status === '支払済み'
✅ NOT cancelled
✅ (Event upcoming OR archive available)
```

### Events Hidden IF:
```typescript
❌ Status: 未払い, キャンセル待ち, キャンセル済み
❌ Type: オフライン only
❌ Archive expired (if event ended)
```

---

## 🔘 Button Display Logic

### 📋 Decision Matrix:

| Scenario | Zoom Button | Archive Button |
|----------|-------------|----------------|
| Online – Upcoming | ✅ | ❌ |
| Online – Ended + archive=true | ❌ | ✅ |
| Online – Ended + archive=false | ❌ | ❌ |
| Hybrid (online selected) – Upcoming | ✅ | ❌ |
| Hybrid (offline selected) – Upcoming | ❌ | ❌ |
| Hybrid – Ended + archive=true | ❌ | ✅ (all attendees) |
| Not paid | ❌ | ❌ |
| Cancelled | ❌ | ❌ |

---

## 🎨 UI Design

### Card Layout (NOT Table):
```
┌──────────────────────────────────────────────────────────┐
│  ┌────────────┐  ┌──────────────────────────────────────┐│
│  │            │  │  [本日開催]                          ││
│  │  💻/🔗     │  │  VASマスタークラス 2026春           ││
│  │            │  │                                      ││
│  │ [オンライン] │  │  📅 2026-03-25 (水)                 ││
│  │            │  │  🕐 13:00 〜 17:00 (JST)            ││
│  │            │  │                                      ││
│  └────────────┘  │  ┌──────────────────────────────────┐││
│                  │  │ 💻 Zoom受講               🔗     │││
│                  │  └──────────────────────────────────┘││
│                  │  ミーティングID: 123 456 789          ││
│                  │  パスコード: VAS2026                 ││
│                  └──────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

### Status Badges:
- **本日開催** (Today) - 🟢 Green
- **開催まであと◯日** (Upcoming) - 🔵 Blue
- **アーカイブ配信中** (Archive) - 🟣 Purple
- **配信期間終了** (Expired) - ⚫ Gray

---

## 🔐 Security Implementation

### Zoom URL Access:
```typescript
handleZoomAccess() {
  // Production requirements:
  // 1. Validate user token on backend
  // 2. Check registration & payment status
  // 3. Log attendance timestamp
  // 4. Generate one-time access URL
  // 5. Open in new tab
  window.open(event.zoomUrl, '_blank', 'noopener,noreferrer')
}
```

### Archive URL Access:
```typescript
handleArchiveAccess() {
  // Production requirements:
  // 1. Validate user token on backend
  // 2. Check archive period (start/end dates)
  // 3. Verify payment status
  // 4. Generate secure streaming token
  // 5. Log view timestamp
  window.open(event.archiveUrl, '_blank', 'noopener,noreferrer')
}
```

⚠️ **NEVER expose raw URLs in frontend code in production!**

---

## 📅 Archive Period Display

### When Archive Button Shown:
```
┌────────────────────────────────────────┐
│ 📺 アーカイブ配信を視聴         🔗    │
└────────────────────────────────────────┘

アーカイブ配信期間：
2026年03月25日 18:00 ～ 2026年04月25日 23:59
```

### When Archive Expired:
```
┌────────────────────────────────────────┐
│ 配信期間終了                           │
└────────────────────────────────────────┘

アーカイブ配信期間：
2025年12月28日 13:00 ～ 2026年01月28日 23:59
```

---

## 🔄 Sorting Logic

Events sorted by:
1. **本日開催** (Today) - First
2. **開催まであと◯日** (Upcoming) - By nearest date
3. **アーカイブ配信中** (Archive) - By event date
4. Expired archives hidden

```typescript
sortedEvents.sort((a, b) => {
  const priorityOrder = { 
    today: 0, 
    upcoming: 1, 
    archive: 2, 
    expired: 3 
  }
  
  // Sort by priority, then by date
  return priorityOrder[statusA.type] - priorityOrder[statusB.type]
})
```

---

## 🎭 Hybrid Event Logic

### Case 1: User Selected オンライン参加
```
event.eventType === 'ハイブリッド'
event.attendanceType === 'オンライン参加'

Result:
✅ Show Zoom button (if upcoming)
✅ Show archive button (if ended + allowed)
```

### Case 2: User Selected 会場参加
```
event.eventType === 'ハイブリッド'
event.attendanceType === '会場参加'

Result:
❌ NO Zoom button (attending offline)
✅ Show archive button (if ended + allowed)
   → Archive available for ALL attendees
```

---

## 🗂️ Data Structure

### OnlineEventRegistration Interface:
```typescript
{
  id: string
  eventId: string
  eventName: string
  eventType: 'オンライン' | 'ハイブリッド'
  eventDate: string
  eventStartTime: string
  eventEndTime: string
  registrationStatus: '支払済み' | '未払い' | ...
  isCancelled: boolean
  
  // Hybrid specific
  attendanceType?: 'オンライン参加' | '会場参加'
  
  // Zoom access
  zoomUrl: string
  zoomMeetingId?: string
  zoomPasscode?: string
  
  // Archive settings
  allowMissedStreaming: boolean
  archiveUrl?: string
  archiveStartAt?: string  // ISO 8601 with timezone
  archiveEndAt?: string    // ISO 8601 with timezone
}
```

---

## 📦 Helper Functions

### 1. shouldDisplayEvent()
```typescript
// Check if event should be shown on page
// Rules: paid + not cancelled + (upcoming OR archive available)
```

### 2. getEventStatus()
```typescript
// Returns: { type, label, color, daysUntil }
// Types: 'upcoming' | 'today' | 'archive' | 'expired'
```

### 3. shouldShowZoomButton()
```typescript
// Check: event not ended + paid + not cancelled
// For hybrid: check attendanceType === 'オンライン参加'
```

### 4. shouldShowArchiveButton()
```typescript
// Check: event ended + allowMissedStreaming=true
// + within archive period
```

### 5. formatArchivePeriod()
```typescript
// Format: "2026年03月25日 18:00 ～ 2026年04月25日 23:59"
```

---

## 🧪 Test Scenarios

### ✅ Scenario 1: Upcoming Online Event
**Data:**
```
Event: VASマスタークラス 2026春
Type: オンライン
Date: 2026-03-25 (future)
Status: 支払済み
```

**Expected:**
- ✅ Shows on page
- ✅ Badge: "開催まであと◯日" (Blue)
- ✅ Zoom button visible
- ❌ Archive button hidden
- ✅ Shows Meeting ID & Passcode

---

### ✅ Scenario 2: Today's Event
**Data:**
```
Event: IVP定例会
Type: オンライン
Date: Today
Status: 支払済み
```

**Expected:**
- ✅ Shows on page
- ✅ Badge: "本日開催" (Green)
- ✅ Zoom button visible
- ❌ Archive button hidden

---

### ✅ Scenario 3: Past Event with Archive
**Data:**
```
Event: VASマスタークラス 2026冬
Type: オンライン
Date: 2026-01-20 (past)
Status: 支払済み
allowMissedStreaming: true
Archive period: Still valid
```

**Expected:**
- ✅ Shows on page
- ✅ Badge: "アーカイブ配信中" (Purple)
- ❌ Zoom button hidden
- ✅ Archive button visible
- ✅ Shows archive period

---

### ✅ Scenario 4: Hybrid - Online Attendance
**Data:**
```
Event: 不動産投資ハイブリッドセミナー
Type: ハイブリッド
attendanceType: オンライン参加
Date: 2026-04-10 (future)
Status: 支払済み
```

**Expected:**
- ✅ Shows on page
- ✅ Badge: "参加方法: オンライン参加"
- ✅ Zoom button visible
- ❌ Archive button hidden

---

### ✅ Scenario 5: Hybrid - Offline Attendance
**Data:**
```
Event: Same as above
attendanceType: 会場参加
```

**Expected:**
- ✅ Shows on page (but no Zoom button)
- ✅ Badge: "参加方法: 会場参加"
- ❌ Zoom button hidden (attending offline)
- ❌ Archive button hidden (event not ended yet)

---

### ❌ Scenario 6: Unpaid Event
**Data:**
```
Event: Any online event
Status: 未払い
```

**Expected:**
- ❌ Does NOT show on page
- User must go to 申込み履歴 to complete payment

---

### ❌ Scenario 7: Expired Archive
**Data:**
```
Event: 年末特別セミナー
Date: 2025-12-28 (past)
allowMissedStreaming: true
Archive end: 2026-01-28 (expired)
Current: 2026-02-24
```

**Expected:**
- ❌ Does NOT show on page (archive expired)
- Event completely hidden

---

### ❌ Scenario 8: No Archive Allowed
**Data:**
```
Event: IVP定例会
Date: Past
allowMissedStreaming: false
```

**Expected:**
- ❌ Does NOT show on page (no archive)
- User cannot access this event anymore

---

## 📱 Responsive Design

### Desktop (> 1024px):
```
┌─────────────────────────────────────────────────┐
│  [Thumbnail 280px]  [Content flexible width]   │
└─────────────────────────────────────────────────┘
```

### Mobile (< 1024px):
```
┌──────────────────────┐
│  Thumbnail (16:9)    │
├──────────────────────┤
│  Content             │
│                      │
│  [Button full-width] │
└──────────────────────┘
```

---

## 🔗 Navigation

### From IVP MyPage:
```
/mypage/ivp
  → Click "セミナーオンライン受講" card
  → Navigate to /mypage/online-events
```

### Header Link:
```
← マイページに戻る → /mypage/ivp
```

### Description Link:
```
"申込み履歴" → /mypage/events-tabs
```

### Empty State Button:
```
"イベント一覧を見る" → /mypage/events
```

---

## 📄 Files Created

```
lib/
  └── online-events-data.ts          (Mock data + helpers)

app/mypage/
  └── online-events/page.tsx         (Main page component)
```

---

## 🎯 Key Features

✅ **Conditional Display Logic**
- Only shows paid, not cancelled, online/hybrid events

✅ **Smart Button Display**
- Zoom for upcoming events
- Archive for past events (if allowed)
- Context-aware for hybrid events

✅ **Status Badges**
- Today (Green)
- Upcoming with countdown (Blue)
- Archive available (Purple)
- Expired (Gray)

✅ **Security Placeholders**
- Token validation (production)
- One-time URLs (production)
- Attendance logging

✅ **Hybrid Event Support**
- Respects user's attendance choice
- Archive available for all after event

✅ **Archive Period Management**
- Shows start/end dates
- Disables button after expiry
- Auto-hides expired events

✅ **Empty State**
- Clear message
- Link to browse events

✅ **Responsive Design**
- Card layout adapts to screen size
- Full-width buttons on mobile

✅ **No Linter Errors** ✅

---

## 🚀 How to Test

```bash
npm run dev

# Navigate to:
http://localhost:3000/mypage/online-events
```

**Test Flow:**
1. See 3 upcoming online/hybrid events
2. Check status badges (本日開催, 開催まで◯日)
3. See Zoom buttons for upcoming events
4. Click Zoom button → Opens in new tab
5. Scroll to past event with archive
6. See purple "アーカイブ配信中" badge
7. See archive period displayed
8. Click archive button → Opens streaming
9. Check hybrid event shows attendance type badge

---

**Implementation Status:** ✅ Complete  
**Security:** ⚠️ Mock URLs (needs backend integration)  
**Ready for:** QA Testing & Backend Integration
