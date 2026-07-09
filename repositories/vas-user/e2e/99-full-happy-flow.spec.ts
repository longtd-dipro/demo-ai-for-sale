import { test, expect } from '@playwright/test'

// ============================================================
// 99-full-happy-flow.spec.ts
// TC-30: Complete E2E happy path — individual booking
// Flow (click-driven, không dùng page.goto workaround):
//   /events → click card → /events/1 → click 今すぐ予約する
//   → /checkout → click 注文を確定する → success popup
//   → click 一覧に戻る → /events
// ============================================================

test.setTimeout(120000)

test('TC-30: Full happy path — list → detail → checkout → popup → list (all via click)', async ({ page }) => {
  // ── Screen 1: Event List (/events) ──────────────────────────
  await page.goto('/events')
  await page.waitForLoadState('load')
  await page.waitForTimeout(1000)

  await expect(page).toHaveURL(/\/events/)
  await expect(page.getByText('おすすめイベント')).toBeVisible()
  await expect(page.getByText('¥80,000').first()).toBeVisible()

  // Chờ card grid hydrate xong
  const firstDetailBtn = page.getByRole('link', { name: '詳細を見る' }).first()
  await firstDetailBtn.waitFor({ state: 'visible' })
  await page.waitForTimeout(2000)

  // Act — click card đầu tiên (navigate → detail)
  await firstDetailBtn.click()
  await page.waitForURL(/\/events\/\d+/, { timeout: 15000 })

  // ── Screen 2: Event Detail (/events/[id]) ───────────────────
  await page.waitForLoadState('load')
  await page.waitForTimeout(1000)

  await expect(page.getByText('有料')).toBeVisible()
  await expect(page.getByRole('link', { name: '今すぐ予約する' })).toBeVisible()
  await expect(page.getByRole('button', { name: '個人申し込み' })).toBeVisible()
  await expect(page.getByText('¥80,000')).toBeVisible()
  await expect(page.getByText('カリキュラム／アジェンダ')).toBeVisible()
  await expect(page.getByText('13:00〜').first()).toBeVisible()
  await page.waitForTimeout(2000)

  // Act — click 今すぐ予約する (navigate → checkout)
  const bookNowBtn = page.getByRole('link', { name: '今すぐ予約する' })
  await bookNowBtn.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await bookNowBtn.click({ force: true })
  await page.waitForURL(/\/checkout/, { timeout: 15000 })

  // ── Screen 3: Checkout (/checkout) ──────────────────────────
  await page.waitForLoadState('load')
  await page.waitForTimeout(1000)

  await expect(page.getByText('CHECKOUT')).toBeVisible()
  await expect(page.getByText('ログイン情報').first()).toBeVisible()
  await expect(page.getByText('決済区分').first()).toBeVisible()
  await expect(page.getByText('座席選択').first()).toBeVisible()
  await expect(page.getByText('山田 太郎').first()).toBeVisible()

  // Scroll xuống participant form
  await page.getByText('参加者情報').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1000)
  await expect(page.getByPlaceholder('氏名').first()).toBeVisible()

  // Scroll xuống seat section
  await page.getByText('座席区分・座席選択').scrollIntoViewIfNeeded()
  await page.waitForTimeout(1000)
  await expect(page.getByText('メインホール')).toBeVisible()

  // Scroll xuống summary panel
  await expect(page.getByText('ご注文内容')).toBeVisible()
  await expect(page.getByText('合計金額')).toBeVisible()
  const confirmBtn = page.getByRole('button', { name: '注文を確定する' })
  await confirmBtn.scrollIntoViewIfNeeded()
  await expect(confirmBtn).toBeVisible()
  await page.waitForTimeout(1000)

  // Act — click confirm (trigger popup)
  await confirmBtn.click()
  await page.waitForTimeout(1500)

  // ── Screen 4: Success Popup ─────────────────────────────────
  await expect(page.getByRole('heading', { name: 'ご予約が完了しました！' })).toBeVisible()
  await expect(page.getByText('ご登録のメールアドレスに確認メールをお送りしました。')).toBeVisible()
  await expect(page.getByText(/キャッシュフロー最適化ワークショップ/)).toBeVisible()
  const backBtn = page.getByRole('link', { name: '一覧に戻る' })
  await expect(backBtn).toBeVisible()
  await page.waitForTimeout(1500)

  // Act — click 一覧に戻る (navigate → list)
  await Promise.all([
    page.waitForURL(/\/events$/, { timeout: 15000 }),
    backBtn.click(),
  ])

  // ── Return: Event List (/events) ────────────────────────────
  await page.waitForLoadState('load')
  await page.waitForTimeout(1000)

  await expect(page).toHaveURL(/\/events$/)
  await expect(page.getByRole('link', { name: '詳細を見る' }).first()).toBeVisible()
  await expect(page.getByText('おすすめイベント')).toBeVisible()
})
