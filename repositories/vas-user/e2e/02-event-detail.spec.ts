import { test, expect } from '@playwright/test'

// ============================================================
// 02-event-detail.spec.ts
// Module: Event Detail Screen (/events/[id])
// TC-08 ~ TC-13
// Case 5 (TC-13) ends with click "今すぐ予約する" → /checkout
// ============================================================

test.setTimeout(60000)

// Helper: navigate to event detail page for event id=1
async function gotoDetail(page: import('@playwright/test').Page) {
  await page.goto('/events/1')
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1000)
}

// TC-08 — US-04: Event detail displays 有料 badge, title, description, meta row
test('TC-08: Event detail shows 有料 badge, title, description, meta row', async ({ page }) => {
  // Arrange
  await gotoDetail(page)

  // Assert — 有料 badge
  await expect(page.getByText('有料')).toBeVisible()

  // Assert — event title as h1
  await expect(page.getByRole('heading', { name: 'キャッシュフロー最適化ワークショップ' })).toBeVisible()

  // Assert — meta row items (emoji prefix spans)
  await expect(page.getByText(/📅/).first()).toBeVisible()
  await expect(page.getByText(/📍/).first()).toBeVisible()
  await expect(page.getByText(/👥/).first()).toBeVisible()
})

// TC-09 — US-04: Curriculum timeline displays 4 time slots
test('TC-09: Curriculum section renders vertical timeline with 4 items', async ({ page }) => {
  // Arrange
  await gotoDetail(page)

  // Assert — curriculum heading
  await expect(page.getByText('カリキュラム／アジェンダ')).toBeVisible()

  // Assert — all 4 curriculum time slots visible
  // Note: '13:00〜' also appears in meta row (⏰ 13:00〜17:00) — use first()
  await expect(page.getByText('13:00〜').first()).toBeVisible()
  await expect(page.getByText('14:30〜')).toBeVisible()
  await expect(page.getByText('15:30〜')).toBeVisible()
  await expect(page.getByText('16:30〜')).toBeVisible()
})

// TC-10 — US-04: Notes accordion is collapsed by default, expands on click
test('TC-10: 注意事項 accordion shows collapsed by default, ∨ arrow visible', async ({ page }) => {
  // Arrange
  await gotoDetail(page)

  // Assert — accordion toggle visible and closed
  await expect(page.getByText('受講に関する注意事項')).toBeVisible()
  await expect(page.getByText('∨')).toBeVisible()

  // Assert — body content hidden by default
  await expect(page.getByText('キャンセルポリシー')).toBeHidden()

  // Act — click to expand
  await page.getByText('受講に関する注意事項').click()
  await page.waitForTimeout(1000)

  // Assert — body now visible
  await expect(page.getByText('キャンセルポリシー')).toBeVisible()
})

// TC-11 — US-04: Back navigation from detail to event list
test('TC-11: セミナー詳細に戻る link returns user to event list', async ({ page }) => {
  // Arrange
  await gotoDetail(page)

  // Act — click back button
  await page.getByText('セミナー詳細に戻る').click()
  await page.waitForTimeout(1000)

  // Assert — navigated back to /events
  await expect(page).toHaveURL(/\/events$/, { timeout: 15000 })
  await page.waitForLoadState('domcontentloaded')
  await expect(page.getByRole('link', { name: '詳細を見る' }).first()).toBeVisible()
})

// TC-13 — US-06: "今すぐ予約する" navigates to checkout
// NOTE: This is the 5th case — ends on /checkout
test('TC-13: 今すぐ予約する button navigates to /checkout', async ({ page }) => {
  // Arrange
  await gotoDetail(page)

  // Assert — sidebar booking tabs visible
  await expect(page.getByRole('button', { name: '個人申し込み' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'グループ申し込み' })).toBeVisible()

  // Assert — price displayed
  await expect(page.getByText('¥80,000')).toBeVisible()

  // Act — click book now
  await page.getByRole('link', { name: '今すぐ予約する' }).click()
  await page.waitForTimeout(1000)

  // Assert — navigated to checkout
  await expect(page).toHaveURL(/\/checkout/, { timeout: 15000 })
  await page.waitForLoadState('domcontentloaded')
  await expect(page.getByText('CHECKOUT')).toBeVisible()
})
