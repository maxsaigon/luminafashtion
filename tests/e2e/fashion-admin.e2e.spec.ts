import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

test.describe('Fashion Admin Panel', () => {
  let page: Page

  test.beforeAll(async ({ browser }, testInfo) => {
    await seedTestUser()

    const context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('can navigate to products list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/products')
    await expect(page).toHaveURL('http://localhost:3000/admin/collections/products')
    const listViewArtifact = page.locator('h1', { hasText: 'Products' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to create product view', async () => {
    await page.goto('http://localhost:3000/admin/collections/products/create')
    await expect(page).toHaveURL(/\/admin\/collections\/products\/[a-zA-Z0-9-_]+/)
    const titleArtifact = page.locator('input[name="title"]')
    await expect(titleArtifact).toBeVisible()
  })

  test('can navigate to categories list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/categories')
    await expect(page).toHaveURL('http://localhost:3000/admin/collections/categories')
    const listViewArtifact = page.locator('h1', { hasText: 'Categories' }).first()
    await expect(listViewArtifact).toBeVisible()
  })
})
