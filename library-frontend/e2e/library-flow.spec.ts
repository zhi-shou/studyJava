import { expect, test, type Page } from '@playwright/test'

const API_BASE = process.env.E2E_API_BASE_URL ?? 'http://localhost:8080'

async function login(page: Page, username: string) {
  await page.goto('/login')
  await page.getByPlaceholder('输入读者账号').fill(username)
  await page.getByPlaceholder('输入密码').fill('123456')
  await page.getByRole('button', { name: '登 录' }).click()
  await expect(page).toHaveURL(/\/books/, { timeout: 15_000 })
}

async function authToken(page: Page): Promise<string> {
  return page.evaluate(() => {
    const raw = localStorage.getItem('library-auth')
    if (!raw) return ''
    try {
      const parsed = JSON.parse(raw) as { state?: { token?: string } }
      return parsed.state?.token ?? ''
    } catch {
      return ''
    }
  })
}

async function firstBookId(page: Page): Promise<number> {
  const token = await authToken(page)
  const res = await page.request.get(`${API_BASE}/books`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  expect(res.ok()).toBeTruthy()
  const json = (await res.json()) as { data: { id: number }[] }
  expect(json.data.length).toBeGreaterThan(0)
  return json.data[0].id
}

async function publicReviewContents(page: Page, bookId: number): Promise<string[]> {
  const res = await page.request.get(`${API_BASE}/book/${bookId}/reviews`)
  expect(res.ok()).toBeTruthy()
  const json = (await res.json()) as {
    data: { list: { content: string | null }[] }
  }
  return json.data.list.map((item) => item.content ?? '').filter(Boolean)
}

/**
 * 评论审核：读者发评 → 管理员铃铛处理 → 未登录读者可见
 * 运行前请启动后端 (8080) 与前端 (5173)，并已执行 010～012 migration
 */
test.describe('评论审核流程', () => {
  test('读者发评后管理员审核展示，全体读者可见', async ({ browser }) => {
    test.setTimeout(60_000)
    const reviewText = `E2E审核测试 ${Date.now()}`

    const readerContext = await browser.newContext()
    const readerPage = await readerContext.newPage()
    await login(readerPage, 'zhaoyun')
    const bookId = await firstBookId(readerPage)

    await readerPage.goto(`/books/${bookId}`)
    await expect(readerPage.getByRole('heading', { name: '读者评论' })).toBeVisible({
      timeout: 10_000,
    })

    const reviewAction = readerPage.getByRole('button', { name: /写评论|修改我的评论/ })
    await reviewAction.click()
    await readerPage.locator('#review-content').fill(reviewText)
    await readerPage.getByRole('button', { name: '提交评论' }).click()
    await expect(readerPage.getByText(reviewText)).toBeVisible({ timeout: 10_000 })

    await expect
      .poll(async () => publicReviewContents(readerPage, bookId), { timeout: 10_000 })
      .not.toContain(reviewText)

    const adminContext = await browser.newContext()
    const adminPage = await adminContext.newPage()
    await login(adminPage, 'admin')
    await adminPage.goto('/admin/reviews')

    await expect
      .poll(async () => {
        const res = await adminPage.request.get(`${API_BASE}/admin/notifications/unread-count`, {
          headers: { Authorization: `Bearer ${await authToken(adminPage)}` },
        })
        const json = (await res.json()) as { data: number }
        return json.data
      }, { timeout: 15_000 })
      .toBeGreaterThan(0)

    await adminPage.getByRole('button', { name: /消息通知/ }).click()
    await adminPage.getByText(reviewText).click()
    await expect(adminPage.getByRole('dialog', { name: '处理评论' })).toBeVisible()
    await adminPage.getByRole('button', { name: '展示给读者' }).click()
    await expect(adminPage.getByRole('dialog', { name: '处理评论' })).toBeHidden({
      timeout: 10_000,
    })

    await expect
      .poll(async () => publicReviewContents(adminPage, bookId), { timeout: 10_000 })
      .toContain(reviewText)

    await readerContext.close()
    await adminContext.close()
  })
})

test.describe('图书馆核心流程', () => {
  test('读者登录后可访问书架与我的借阅', async ({ page }) => {
    await login(page, 'zhaoyun')

    await expect(page.getByText('夜间图书馆')).toBeVisible()
    await page.goto('/borrows/mine')
    await expect(page.getByRole('heading', { name: '我的借阅' })).toBeVisible({ timeout: 10_000 })
  })
})
