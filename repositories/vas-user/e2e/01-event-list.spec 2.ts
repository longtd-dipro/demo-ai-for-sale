import { test, expect } from '@playwright/test'

// ============================================================
// 01-event-list.spec.ts
// Module: Event List Screen (/events)
// TC-01, TC-02, TC-04, TC-06, TC-03 (case 5 clicks card → detail)
// ============================================================

test.setTimeout(60000)

// Helper — chờ page hydrate xong (React handlers gắn) trước khi click
async function gotoEvents(page: import('@playwright/test').Page) {
  await page.goto('/events')
  await page.waitForLoadState('networkidle')
  // Đợi button "詳細を見る" xuất hiện và attached DOM (đã hydrate)
  await page.getByRole('button', { name: '詳細を見る' }).first().waitFor({ state: 'visible' })
  await page.waitForTimeout(1000)
}

// TC-01 — US-01: Event list page loads with card grid
test('TC-01: Event list page loads and displays card grid', async ({ page }) => {
  await gotoEvents(page)

  await expect(page).toHaveURL(/\/events/)
  await expect(page.getByRole('button', { name: '詳細を見る' }).first()).toBeVisible()
  await expect(page.getByText('投資').first()).toBeVisible()
  await expect(page.getByText('¥80,000').first()).toBeVisible()
})

// TC-02 — US-01: Event card badges (グループ申し込み / オンライン) display correctly
test('TC-02: グループ申し込み and オンライン badges show on correct cards', async ({ page }) => {
  await gotoEvents(page)

  await expect(page.getByText('グループ申し込み').first()).toBeVisible()
  await expect(page.getByText('オンライン').first()).toBeVisible()
})

// TC-04 — US-02: Category sidebar filter — single selection
test('TC-04: Selecting one category filters event cards', async ({ page }) => {
  await gotoEvents(page)

  await expect(page.getByText('カテゴリ')).toBeVisible()

  // Click 投資 category (sidebar checkbox area)
  await page.getByText('投資').first().click()
  await page.waitForTimeout(1000)

  // Vẫn còn card 投資 (¥80,000 là giá event 投資)
  await expect(page.getByText('¥80,000').first()).toBeVisible()
})

// TC-06 — US-03: Hero banner CTA — click "今すぐ申し込む →" navigate to /events/1
test('TC-06: Hero banner CTA click navigates to featured event detail', async ({ page }) => {
  await gotoEvents(page)

  // Scroll top, đảm bảo hero banner visible
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(500)

  await expect(page.getByText('おすすめイベント')).toBeVisible()
  const ctaBtn = page.getByRole('button', { name: '今すぐ申し込む →' })
  await expect(ctaBtn).toBeVisible()

  // Click CTA thật, chờ URL đổi
  await ctaBtn.click()
  await page.waitForURL(/\/events\/\d+/, { timeout: 15000 })
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1000)

  await expect(page.getByText('有料')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'キャッシュフロー最適化ワークショップ' })).toBeVisible()
})

// TC-03 — US-01: Click "詳細を見る" button trên card → navigate to /events/[id]
// NOTE: Case 5 — kết thúc trên màn Event Detail
test('TC-03: Click 詳細を見る button on card navigates to detail page', async ({ page }) => {
  await gotoEvents(page)

  // Scroll grid vào view
  const firstDetailBtn = page.getByRole('button', { name: '詳細を見る' }).first()
  await firstDetailBtn.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)

  // Click button đầu tiên, chờ URL đổi
  await firstDetailBtn.click()
  await page.waitForURL(/\/events\/\d+/, { timeout: 15000 })
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1000)

  // Assert — detail page rendered
  await expect(page.getByText('セミナー詳細に戻る')).toBeVisible()
  await expect(page.getByText('有料')).toBeVisible()
  await expect(page.getByRole('button', { name: '今すぐ予約する' })).toBeVisible()
})
