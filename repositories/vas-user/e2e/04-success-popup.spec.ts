import { test, expect } from '@playwright/test'

// ============================================================
// 04-success-popup.spec.ts
// Module: Success Popup (overlay on Checkout)
// TC-27, TC-28, TC-28b, TC-28c, TC-29
// Case 5 (TC-29) ends with click "一覧に戻る" → /events
// ============================================================

test.setTimeout(90000)

// Helper: navigate to checkout and trigger success popup
async function openSuccessPopup(page: import('@playwright/test').Page) {
  await page.goto('/events/1')
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1000)
  await page.getByRole('link', { name: '今すぐ予約する' }).click()
  await page.waitForURL(/\/checkout/)
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1000)
  await page.getByRole('button', { name: '注文を確定する' }).click()
  await page.waitForTimeout(1000)
  await expect(page.getByText('ご予約が完了しました！')).toBeVisible()
}

// TC-27 — US-13, BR-08: Confirm order shows success popup overlay
test('TC-27: 注文を確定する triggers success popup with overlay', async ({ page }) => {
  // Arrange + Act
  await openSuccessPopup(page)

  // Assert — popup heading
  await expect(page.getByText('ご予約が完了しました！')).toBeVisible()

  // Assert — confirmation email message
  await expect(page.getByText('ご登録のメールアドレスに確認メールをお送りしました。')).toBeVisible()
})

// TC-28 — US-13: Success popup content is correct
test('TC-28: Success popup shows event tag, 一覧に戻る button, and × close button', async ({ page }) => {
  // Arrange + Act
  await openSuccessPopup(page)

  // Assert — heading (h2)
  await expect(page.getByRole('heading', { name: 'ご予約が完了しました！' })).toBeVisible()

  // Assert — event title in popup tag
  await expect(page.getByText(/キャッシュフロー最適化ワークショップ/)).toBeVisible()

  // Assert — 一覧に戻る button present
  await expect(page.getByRole('link', { name: '一覧に戻る' })).toBeVisible()

  // Assert — close × button present
  await expect(page.getByRole('link', { name: '×' })).toBeVisible()
})

// TC-28b — US-13: × close button dismisses popup and navigates to /events
test('TC-28b: × close button dismisses popup', async ({ page }) => {
  // Arrange + Act
  await openSuccessPopup(page)

  // Act — click ×
  await page.getByRole('link', { name: '×' }).click()
  await page.waitForTimeout(1000)

  // Assert — navigated to /events (onClose resets booking + router.push('/events'))
  await expect(page).toHaveURL(/\/events/)
  await page.waitForLoadState('domcontentloaded')
})

// TC-28c — US-13: Popup event tag shows participant count
test('TC-28c: Event tag in popup shows quantity of participants', async ({ page }) => {
  // Arrange — navigate with default quantity=1
  await openSuccessPopup(page)

  // Assert — event tag includes event title
  await expect(page.getByText(/キャッシュフロー最適化ワークショップ/)).toBeVisible()

  // Tag format: "📅 {title} ・ {quantity}名"
  await expect(page.getByText(/・ \d+名/)).toBeVisible()
})

// TC-29 — US-13: "一覧に戻る" navigates back to event list
// NOTE: This is the 5th case — ends on /events (セミナー一覧に戻る)
test('TC-29: 一覧に戻る in popup returns to /events list', async ({ page }) => {
  // Arrange + Act
  await openSuccessPopup(page)

  // Act — click 一覧に戻る
  await page.getByRole('link', { name: '一覧に戻る' }).click()
  await page.waitForTimeout(1000)

  // Assert — navigated to /events
  await expect(page).toHaveURL(/\/events$/)
  await page.waitForLoadState('domcontentloaded')

  // Assert — event list loaded
  await expect(page.getByRole('button', { name: '詳細を見る' }).first()).toBeVisible()
  await expect(page.getByText('おすすめイベント')).toBeVisible()
})
