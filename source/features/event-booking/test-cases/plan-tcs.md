# Test Plan — Event Booking Feature

**Feature:** event-booking
**QC:** AI QC Manual Tester
**Date:** 2026-07-08
**Phase:** 1 (Frontend + Mock Data)

---

## 1. Test Objectives

1. Verify tất cả 57 Acceptance Criteria từ SPEC.md
2. Verify UI display khớp với Figma design (4 screens)
3. Verify happy path end-to-end hoàn chỉnh
4. Verify boundary values cho quantity selector
5. Verify sub-flows (group booking, hero CTA)

---

## 2. Test Types & Distribution

| Type | Count | Priority |
|---|---|---|
| Functional — Navigation & Flow | 8 TCs | 🔴 High |
| Functional — Form & Interaction | 10 TCs | 🔴 High |
| UI Verification — Layout & Color | 9 TCs | 🟡 Medium |
| Boundary Value | 4 TCs | 🔴 High |
| End-to-End Happy Path | 3 TCs | 🔴 High |
| Edge Cases | 4 TCs | 🟡 Medium |
| **Total** | **38 TCs** | |

---

## 3. Priority Matrix

| Priority | Criteria | TCs |
|---|---|---|
| 🔴 P1 — Must Test | Core flows, business rules, E2E | TC-01〜TC-15, TC-30〜TC-33 |
| 🟡 P2 — Should Test | UI verification, sub-flows, edge cases | TC-16〜TC-29 |
| 🟢 P3 — Nice to Test | Phase 2 deferred items (mock only) | TC-34〜TC-38 |

---

## 4. Test Modules & Coverage

### Module 1: Event List Screen
| TC Range | Coverage |
|---|---|
| TC-01〜TC-03 | Page load, card display, badges |
| TC-04〜TC-05 | Category filter, tab navigation |
| TC-06 | Hero banner + CTA navigation |
| TC-07 | Pagination display |

### Module 2: Event Detail Screen
| TC Range | Coverage |
|---|---|
| TC-08〜TC-10 | Event info display, instructor, curriculum |
| TC-11 | Notes accordion collapsed state |
| TC-12〜TC-13 | Booking sidebar tabs, price display |
| TC-14 | Back navigation |

### Module 3: Checkout Screen
| TC Range | Coverage |
|---|---|
| TC-15〜TC-16 | Page structure, step indicator |
| TC-17〜TC-18 | Login info section, payment timing |
| TC-19〜TC-20 | Quantity boundary (min/max) |
| TC-21〜TC-22 | Participant form, dynamic row add |
| TC-23〜TC-24 | Seat section, hall map display |
| TC-25〜TC-26 | Payment method tabs, card form |
| TC-27〜TC-28 | Order summary sticky, total display |
| TC-29 | Discount code field display |

### Module 4: Success Popup
| TC Range | Coverage |
|---|---|
| TC-30〜TC-31 | Popup display, message content |
| TC-32 | Return to list navigation |

### Module 5: End-to-End Flows
| TC Range | Coverage |
|---|---|
| TC-33 | Happy path individual booking |
| TC-34 | Group booking sub-flow |
| TC-35 | Hero CTA sub-flow |

### Module 6: UI Verification (Figma)
| TC Range | Coverage |
|---|---|
| TC-36 | Color theme purple `#7C3AED` consistency |
| TC-37 | Navbar, hero gradient UI |
| TC-38 | Card thumbnail gradients per category |

---

## 5. Test Environment

| Item | Value |
|---|---|
| Application | Next.js 16 / React 19 — `repositories/vas-user` |
| Data | Mock data (Phase 1) |
| Browser | Chrome latest (primary) |
| Viewport | 1440px desktop |
| Auth | Pre-logged in state (山田 太郎) |

---

## 6. Entry / Exit Criteria

**Entry:**
- [ ] Frontend app running (`npm run dev`)
- [ ] Mock data loaded
- [ ] SPEC.md và Figma design available

**Exit:**
- [ ] Tất cả P1 TCs executed
- [ ] 0 P1 bugs open (hoặc workaround documented)
- [ ] Test execution report complete

---

## 7. Out of Scope Reminder

- ❌ Real payment processing
- ❌ Backend API calls
- ❌ Email confirmation actual send
- ❌ Mobile viewport (Phase 2)
