import { expect, test } from '@playwright/test';

test.describe('阶段三核心流程：投递新增、详情与状态流转', () => {
  test('流程一：校验失败保留输入，新增记录、更新状态后看板与统计同步并可持久化', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '新增投递' }).click();
    await expect(page).toHaveURL(/#\/applications\/new$/);
    await expect(page.getByRole('heading', { name: '新增投递记录' })).toBeVisible();

    await page.getByLabel('公司名称').fill('晨光科技');
    await page.getByRole('button', { name: '保存投递记录' }).click();
    await expect(page.getByText('请填写岗位名称')).toBeVisible();
    await expect(page.getByLabel('公司名称')).toHaveValue('晨光科技');
    await expect(page).toHaveURL(/#\/applications\/new$/);

    await page.getByLabel('岗位名称').fill('前端开发实习生');
    await page.getByLabel('城市').fill('武汉');
    await page.getByLabel('来源').fill('校园招聘');
    await page.getByLabel('岗位链接').fill('https://example.com/jobs/1');
    await page.getByLabel('备注').fill('准备作品集');
    await page.getByRole('button', { name: '保存投递记录' }).click();

    await expect(page.getByRole('status').filter({ hasText: '投递记录已创建' })).toBeVisible();
    await expect(page).toHaveURL(/#\/applications\/.+/);
    await expect(page.getByRole('heading', { name: '晨光科技 · 前端开发实习生' })).toBeVisible();
    await expect(page.getByText('准备作品集')).toBeVisible();

    await page.getByRole('button', { name: '返回看板' }).click();
    await expect(page).toHaveURL(/#\/board$/);
    await expect(
      page.getByRole('link', { name: /晨光科技 · 前端开发实习生 · 待投递/ }),
    ).toBeVisible();
    const summary = page.getByRole('region', { name: '投递状态统计' });
    await expect(
      summary.locator('article').filter({ hasText: '待投递' }).locator('strong'),
    ).toHaveText('2');

    await page.getByRole('link', { name: /晨光科技 · 前端开发实习生 · 待投递/ }).click();
    await page.getByLabel('下一状态').selectOption('已投递');
    await page.getByRole('button', { name: '更新状态' }).click();
    await expect(page.getByRole('status').filter({ hasText: '状态已更新为 已投递' })).toBeVisible();
    await expect(page.locator('[data-status="已投递"]')).toBeVisible();

    await page.getByRole('button', { name: '返回看板' }).click();
    await expect(
      page.getByRole('link', { name: /晨光科技 · 前端开发实习生 · 已投递/ }),
    ).toBeVisible();
    await expect(
      summary.locator('article').filter({ hasText: '已投递' }).locator('strong'),
    ).toHaveText('2');

    await page.reload();
    await expect(
      page.getByRole('link', { name: /晨光科技 · 前端开发实习生 · 已投递/ }),
    ).toBeVisible();
    await page.getByRole('link', { name: /晨光科技 · 前端开发实习生 · 已投递/ }).click();
    await expect(page.getByRole('heading', { name: '晨光科技 · 前端开发实习生' })).toBeVisible();
    await expect(page.getByText('准备作品集')).toBeVisible();
  });

  test('流程二：接口失败保留输入并可恢复重试，编辑与状态流转后看板同步', async ({ page }) => {
    await page.goto('/#/settings');
    const failureSwitch = page.getByRole('checkbox', {
      name: '模拟接口失败（用于演示错误反馈与恢复）',
    });
    await failureSwitch.check();
    await expect(page.getByRole('status').filter({ hasText: '模拟接口失败已开启' })).toBeVisible();

    await page.getByRole('link', { name: '投递看板' }).click();
    await page.getByRole('link', { name: /远山网络 · Web 开发实习生 · 已投递/ }).click();
    await expect(page.getByRole('heading', { name: '远山网络 · Web 开发实习生' })).toBeVisible();

    await page.getByRole('button', { name: '编辑信息' }).click();
    await page.getByLabel('备注').fill('模拟失败保留的备注');
    await page.getByRole('button', { name: '保存修改' }).click();
    await expect(page.getByText(/模拟接口失败，请检查网络后重试/)).toBeVisible();
    await expect(page.getByLabel('备注')).toHaveValue('模拟失败保留的备注');
    await expect(page.getByRole('button', { name: '重试保存' })).toBeVisible();

    await page.getByRole('link', { name: '偏好与数据' }).click();
    await failureSwitch.uncheck();
    await expect(page.getByRole('status').filter({ hasText: '模拟接口失败已关闭' })).toBeVisible();
    await page.getByRole('link', { name: '投递看板' }).click();
    await page.getByRole('link', { name: /远山网络 · Web 开发实习生 · 已投递/ }).click();
    await page.getByRole('button', { name: '编辑信息' }).click();
    await expect(page.getByLabel('备注')).toHaveValue('模拟失败保留的备注');
    await page.getByRole('button', { name: '保存修改' }).click();
    await expect(page.getByRole('status').filter({ hasText: '投递记录已更新' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '远山网络 · Web 开发实习生' })).toBeVisible();
    await expect(page.getByText('模拟失败保留的备注')).toBeVisible();

    await page.getByLabel('下一状态').selectOption('面试');
    await page.getByRole('button', { name: '更新状态' }).click();
    await expect(page.getByRole('status').filter({ hasText: '状态已更新为 面试' })).toBeVisible();
    await expect(page.locator('[data-status="面试"]')).toBeVisible();

    await page.getByRole('button', { name: '返回看板' }).click();
    await expect(
      page.getByRole('link', { name: /远山网络 · Web 开发实习生 · 面试/ }),
    ).toBeVisible();
    const summary = page.getByRole('region', { name: '投递状态统计' });
    await expect(
      summary.locator('article').filter({ hasText: '面试' }).locator('strong'),
    ).toHaveText('2');
  });

  test('终态记录锁定状态，删除需二次确认并从看板与统计移除', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /木棉软件 · 前端工程师 · Offer/ }).click();
    await expect(page.getByRole('heading', { name: '木棉软件 · 前端工程师' })).toBeVisible();
    await expect(page.getByText('终态记录已锁定')).toBeVisible();
    await expect(page.getByLabel('下一状态')).toHaveCount(0);

    await page.getByRole('button', { name: '删除记录' }).click();
    const dialog = page.getByRole('dialog', { name: '确认删除投递记录' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: '取消' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '木棉软件 · 前端工程师' })).toBeVisible();

    await page.getByRole('button', { name: '删除记录' }).click();
    await page
      .getByRole('dialog', { name: '确认删除投递记录' })
      .getByRole('button', { name: '确认删除' })
      .click();
    await expect(page.getByRole('status').filter({ hasText: '投递记录已删除' })).toBeVisible();
    await expect(page).toHaveURL(/#\/board$/);
    await expect(page.getByRole('listitem')).toHaveCount(6);
    await expect(page.getByRole('link', { name: /木棉软件/ })).toHaveCount(0);
    const summary = page.getByRole('region', { name: '投递状态统计' });
    await expect(
      summary.locator('article').filter({ hasText: 'Offer' }).locator('strong'),
    ).toHaveText('0');
  });

  test('新增表单与详情页在移动端视口无横向滚动', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto('/#/applications/new');
    await expect(page.getByRole('heading', { name: '新增投递记录' })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      ),
    ).toBe(false);

    await page.goto('/#/applications/demo-4');
    await expect(page.getByRole('heading', { name: '白露智能 · React 开发实习生' })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      ),
    ).toBe(false);
  });
});
