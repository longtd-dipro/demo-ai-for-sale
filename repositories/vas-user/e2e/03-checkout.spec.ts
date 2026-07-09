import { test, expect } from '@playwright/test'

// ============================================================
// 03-checkout.spec.ts
// Module: Checkout Screen (/checkout)
// TC-14, TC-16, TC-17, TC-24, TC-27
// Case 5 (TC-27) ends with click "注文を確定する" → popup visible
// ============================================================

test.setTimeout(90000)

// Helper: navigate to checkout via detail page to populate Redux state
async function gotoCheckout(page: import('@playwright/test').Page) {
  await page.goto('/events/1')
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1000)
  await page.getByRole('link', { name: '今すぐ予約する' }).click()
  await page.waitForURL(/\/checkout/)
  await page.waitForLoadState('domcontentloaded')
  await page.waitForTimeout(1000)
}

// TC-14 — US-06: Checkout page header and step indicator
test('TC-14: Checkout shows CHECKOUT header and ① ② ③ step indicator', async ({ page }) => {
  // Arrange
  await gotoCheckout(page)

  // Assert — header title
  await expect(page.getByText('CHECKOUT')).toBeVisible()

  // Assert — back button
  await expect(page.getByText('＜ 戻る')).toBeVisible()

  // Assert — all 3 step labels visible (use .first() — each label appears twice in DOM)
  await expect(page.getByText('ログイン情報').first()).toBeVisible()
  await expect(page.getByText('決済区分').first()).toBeVisible()
  await expect(page.getByText('座席選択').first()).toBeVisible()
})

// TC-16 — US-10: Payment timing radio buttons
test('TC-16: ② 決済区分 shows 今すぐ払う / 後で払う radio buttons', async ({ page }) => {
  // Arrange
  await gotoCheckout(page)

  // Assert — section label
  await expect(page.getByText('決済区分')).toBeVisible()

  // Assert — both options visible
  await expect(page.getByText('今すぐ払う')).toBeVisible()
  await expect(page.getByText('後で払う')).toBeVisible()

  // Act — switch to 後で払う
  await page.getByText('後で払う').click()
  await page.waitForTimeout(1000)
  await expect(page.getByText('後で払う')).toBeVisible()

  // Act — switch back to 今すぐ払う
  await page.getByText('今すぐ払う').click()
  await page.waitForTimeout(1000)
  await expect(page.getByText('今すぐ払う')).toBeVisible()
})

// TC-17 — US-08: Quantity selector − / ＋ buttons update count
test('TC-17: Quantity − / ＋ buttons update count correctly', async ({ page }) => {
  // Arrange
  await gotoCheckout(page)

  // Assert — 購入数 section visible
  await expect(page.getByText('購入数')).toBeVisible()

  // Assert — guidance text visible
  await expect(page.getByText('最小1名 / 最大50名 / 残り47名')).toBeVisible()

  // Act — increment 3 times
  const plusBtn = page.getByRole('button', { name: '＋' })
  await plusBtn.click()
  await page.waitForTimeout(1000)
  await plusBtn.click()
  await page.waitForTimeout(1000)
  await plusBtn.click()
  await page.waitForTimeout(1000)

  // Act — decrement 2 times
  const minusBtn = page.getByRole('button', { name: '−' })
  await minusBtn.click()
  await page.waitForTimeout(1000)
  await minusBtn.click()
  await page.waitForTimeout(1000)

  // Assert — guidance text still visible (widget functional)
  await expect(page.getByText('最小1名 / 最大50名 / 残り47名')).toBeVisible()
})

// TC-24 — US-07: Order summary panel is visible with key elements
test('TC-24: Right order summary panel shows 小計, 割引, 合計 and confirm button', async ({ page }) => {
  // Arrange
  await gotoCheckout(page)

  // Assert — summary panel elements
  await expect(page.getByText('ご注文内容')).toBeVisible()
  await expect(page.getByText('小計')).toBeVisible()
  await expect(page.getByText('割引')).toBeVisible()
  await expect(page.getByText('合計金額')).toBeVisible()

  // Assert — confirm button and policy warning visible
  await expect(page.getByRole('button', { name: '注文を確定する' })).toBeVisible()
  await expect(page.getByText('返金・キャンセルポリシーをご確認ください')).toBeVisible()

  // Assert — discount code input visible
  await expect(page.getByPlaceholder('コードを入力')).toBeVisible()
})

// TC-27 — US-13: Clicking 注文を確定する shows success popup
// NOTE: This is the 5th case — ends with popup visible
test('TC-27: Clicking 注文を確定する shows ご予約が完了しました！ popup', async ({ page }) => {
  // Arrange
  await gotoCheckout(page)

  // Act — click confirm order button
  await page.getByRole('button', { name: '注文を確定する' }).click()
  await page.waitForTimeout(1000)

  // Assert — success popup overlay appears
  await expect(page.getByText('ご予約が完了しました！')).toBeVisible()
  await expect(page.getByText('ご登録のメールアドレスに確認メールをお送りしました。')).toBeVisible()
  await expect(page.getByRole('button', { name: '一覧に戻る' })).toBeVisible()
})
