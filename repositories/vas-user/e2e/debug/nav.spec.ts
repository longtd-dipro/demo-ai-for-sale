import { test, expect } from '@playwright/test'

test('debug: wait for Fast Refresh to stop then click', async ({ page }) => {
  let lastRefresh = Date.now()
  page.on('console', msg => {
    if (msg.text().includes('Fast Refresh')) lastRefresh = Date.now()
  })
  
  await page.goto('/events')
  await page.waitForLoadState('domcontentloaded')
  
  // Wait until no Fast Refresh for 2 seconds
  let stableMs = 0
  while (stableMs < 2000) {
    await page.waitForTimeout(500)
    stableMs = Date.now() - lastRefresh
  }
  
  const heroBtn = page.getByRole('button', { name: '今すぐ申し込む →' })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  
  await heroBtn.click()
  await page.waitForTimeout(3000)
  
  console.log('After click URL:', page.url())
  expect(true).toBe(true)
})
