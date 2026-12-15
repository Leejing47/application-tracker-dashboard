import { expect, test } from '@playwright/test';

test.describe('阶段二基线：看板、偏好与数据管理', () => {
  test('首次进入看板展示演示数据与状态统计', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('求职 / 实习投递进度追踪看板');
    await expect(page.getByRole('heading', { name: '我的投递' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(7);
    await expect(page.getByText('远山网络 · Web 开发实习生 · 已投递')).toBeVisible();

    const summary = page.getByRole('region', { name: '投递状态统计' });
    await expect(summary.getByText('面试')).toBeVisible();

    const storedCount = await page.evaluate(() => {
      const raw = window.localStorage.getItem('jobtrack.applications.v1');
      return raw ? (JSON.parse(raw) as unknown[]).length : -1;
    });
    expect(storedCount).toBe(7);
  });

  test('修改默认排序后刷新页面仍保留偏好', async ({ page }) => {
    await page.goto('/#/settings');

    const sortSelect = page.getByRole('combobox');
    await expect(sortSelect).toHaveValue('nextActionAt');

    await sortSelect.selectOption('updatedAt');
    await expect(page.getByRole('status').filter({ hasText: '默认排序已保存' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '偏好与演示数据' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('combobox')).toHaveValue('updatedAt');

    const storedSort = await page.evaluate(() => {
      const raw = window.localStorage.getItem('jobtrack.prefs.v1');
      return raw ? (JSON.parse(raw) as { sortBy: string }).sortBy : '';
    });
    expect(storedSort).toBe('updatedAt');
  });

  test('清空数据后刷新不回填演示数据，恢复演示数据后重新出现 7 条记录', async ({ page }) => {
    await page.goto('/#/settings');

    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('确定清空全部投递记录吗');
      await dialog.accept();
    });
    await page.getByRole('button', { name: '清空全部数据' }).click();
    await expect(page.getByRole('status').filter({ hasText: '投递记录已清空' })).toBeVisible();

    await page.getByRole('link', { name: '投递看板' }).click();
    await expect(page.getByText('还没有投递记录')).toBeVisible();

    await page.reload();
    await expect(page.getByText('还没有投递记录')).toBeVisible();
    const storedCountAfterClear = await page.evaluate(() => {
      const raw = window.localStorage.getItem('jobtrack.applications.v1');
      return raw ? (JSON.parse(raw) as unknown[]).length : -1;
    });
    expect(storedCountAfterClear).toBe(0);

    await page.getByRole('link', { name: '偏好与数据' }).click();
    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('确定恢复演示数据吗');
      await dialog.accept();
    });
    await page.getByRole('button', { name: '恢复演示数据' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: '演示数据和默认偏好已恢复' }),
    ).toBeVisible();

    await page.getByRole('link', { name: '投递看板' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(7);
  });

  test('模拟接口失败开关可以开启并关闭', async ({ page }) => {
    await page.goto('/#/settings');

    const failureSwitch = page.getByRole('checkbox', {
      name: '模拟接口失败（用于演示错误反馈与恢复）',
    });
    await expect(failureSwitch).not.toBeChecked();

    await failureSwitch.check();
    await expect(page.getByRole('status').filter({ hasText: '模拟接口失败已开启' })).toBeVisible();
    await expect(failureSwitch).toBeChecked();
    expect(
      await page.evaluate(() => window.localStorage.getItem('jobtrack.mock.failures.v1')),
    ).toBe('true');

    await failureSwitch.uncheck();
    await expect(page.getByRole('status').filter({ hasText: '模拟接口失败已关闭' })).toBeVisible();
    expect(
      await page.evaluate(() => window.localStorage.getItem('jobtrack.mock.failures.v1')),
    ).toBe('false');
  });

  test('页面可响应移动端视口且无横向滚动', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '我的投递' })).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
