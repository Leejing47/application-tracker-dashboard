import { expect, test } from '@playwright/test';

test.describe('看板搜索与个人展示偏好', () => {
  test('按关键词和状态筛选投递记录', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('搜索投递').fill('青禾');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText(/青禾数据 · 软件工程实习生/)).toBeVisible();

    await page.getByLabel('筛选状态').selectOption('面试');
    await expect(page.getByText('没有匹配的投递记录')).toBeVisible();

    await page.getByLabel('筛选状态').selectOption('笔试');
    await expect(page.getByRole('listitem')).toHaveCount(1);
  });

  test('保存列表密度与待办高亮阈值，并在看板应用', async ({ page }) => {
    await page.goto('/#/settings');

    await page.getByLabel('列表密度').selectOption('compact');
    await expect(page.getByRole('status').filter({ hasText: '偏好设置已保存' })).toBeVisible();
    const highlightThreshold = page.getByLabel('待办高亮阈值（天）');
    await highlightThreshold.fill('1');
    await highlightThreshold.blur();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const raw = window.localStorage.getItem('jobtrack.prefs.v1');
          return raw
            ? (JSON.parse(raw) as { highlightWithinDays: number }).highlightWithinDays
            : -1;
        }),
      )
      .toBe(1);
    await expect(highlightThreshold).toHaveValue('1');

    await highlightThreshold.fill('2');
    await highlightThreshold.blur();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const raw = window.localStorage.getItem('jobtrack.prefs.v1');
          return raw
            ? (JSON.parse(raw) as { highlightWithinDays: number }).highlightWithinDays
            : -1;
        }),
      )
      .toBe(2);
    await expect(highlightThreshold).toHaveValue('2');

    await page.getByRole('link', { name: '投递看板' }).click();
    await expect(page.locator('.board-list')).toHaveClass(/board-list--compact/);
    await expect(
      page.locator('.board-list__item--upcoming').filter({ hasText: '远山网络' }),
    ).toBeVisible();

    await page.reload();
    await expect(page.locator('.board-list')).toHaveClass(/board-list--compact/);
  });
});
