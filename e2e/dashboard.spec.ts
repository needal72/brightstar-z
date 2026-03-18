import { test, expect } from '@playwright/test'

test.describe('Dashboard E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display dashboard metrics', async ({ page }) => {
    await expect(page.locator('text=Total Leads')).toBeVisible()
    await expect(page.locator('text=High-Value Pipeline')).toBeVisible()
  })

  test('should navigate to Navigator tab', async ({ page }) => {
    const navigatorTab = page.locator('button:has-text("Navigator")')
    await navigatorTab.click()
    await expect(page).toHaveURL(/.*navigator/i)
  })

  test('should navigate to Scoring tab', async ({ page }) => {
    const scoringTab = page.locator('button:has-text("Scoring")')
    await scoringTab.click()
    await expect(page).toHaveURL(/.*scoring/i)
  })
})
