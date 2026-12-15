import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MockApiError } from '../../api/mockApi';
import type { Application } from '../../domain/application';
import { localDateString } from '../../domain/applicationValidation';
import { ApplicationForm } from './ApplicationForm';

function makeApplication(overrides: Partial<Application> = {}): Application {
  return {
    id: 'app-1',
    company: '星河科技',
    position: '前端开发实习生',
    city: '上海',
    source: '学校就业网',
    jobUrl: '',
    appliedAt: '2026-12-01',
    status: '已投递',
    nextActionAt: '2026-12-20',
    notes: '留意邮件',
    updatedAt: '2026-12-15T08:00:00.000Z',
    ...overrides,
  };
}

describe('ApplicationForm', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('提交前进行字段校验，错误时保留输入且不调用提交', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ApplicationForm mode="create" existing={[]} onSubmit={onSubmit} onCancel={() => {}} />);

    await user.type(screen.getByLabelText('公司名称'), '晨光科技');
    await user.type(screen.getByLabelText('岗位链接'), 'not-a-url');
    await user.click(screen.getByRole('button', { name: '保存投递记录' }));

    expect(await screen.findByText('请填写岗位名称')).toBeInTheDocument();
    expect(screen.getByText('请输入有效的网址')).toBeInTheDocument();
    expect(screen.getByLabelText('公司名称')).toHaveValue('晨光科技');
    expect(screen.getByLabelText('岗位链接')).toHaveValue('not-a-url');
    expect(screen.getByLabelText('岗位名称')).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('创建时切换状态自动补充投递日期，提交规范化后的数据', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ApplicationForm mode="create" existing={[]} onSubmit={onSubmit} onCancel={() => {}} />);

    expect(screen.getByLabelText('投递状态')).toHaveValue('待投递');
    expect(screen.getByLabelText('投递日期')).toBeDisabled();

    await user.type(screen.getByLabelText('公司名称'), ' 晨光科技 ');
    await user.type(screen.getByLabelText('岗位名称'), ' 前端开发实习生 ');
    await user.type(screen.getByLabelText('城市'), '武汉');
    await user.type(screen.getByLabelText('来源'), '校园招聘');
    await user.type(screen.getByLabelText('岗位链接'), 'https://example.com/jobs/1');
    await user.selectOptions(screen.getByLabelText('投递状态'), '已投递');

    const today = localDateString();
    expect(screen.getByLabelText('投递日期')).toBeEnabled();
    expect(screen.getByLabelText('投递日期')).toHaveValue(today);

    await user.type(screen.getByLabelText('备注'), '准备作品集');
    await user.click(screen.getByRole('button', { name: '保存投递记录' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({
      company: '晨光科技',
      position: '前端开发实习生',
      city: '武汉',
      source: '校园招聘',
      jobUrl: 'https://example.com/jobs/1',
      appliedAt: today,
      status: '已投递',
      nextActionAt: '',
      notes: '准备作品集',
    });
  });

  it('接口失败时展示错误、保留输入并可重试成功', async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new MockApiError('MOCK_FAILURE', '模拟接口失败，请检查网络后重试'))
      .mockResolvedValueOnce(undefined);
    render(<ApplicationForm mode="create" existing={[]} onSubmit={onSubmit} onCancel={() => {}} />);

    await user.type(screen.getByLabelText('公司名称'), '晨光科技');
    await user.type(screen.getByLabelText('岗位名称'), '前端开发实习生');
    await user.type(screen.getByLabelText('备注'), '失败也要保留');
    await user.click(screen.getByRole('button', { name: '保存投递记录' }));

    expect(await screen.findByText(/模拟接口失败，请检查网络后重试/)).toBeInTheDocument();
    expect(screen.getByLabelText('公司名称')).toHaveValue('晨光科技');
    expect(screen.getByLabelText('备注')).toHaveValue('失败也要保留');

    await user.click(screen.getByRole('button', { name: '重试保存' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText('备注')).toHaveValue('失败也要保留');
    await waitFor(() => expect(window.sessionStorage.length).toBe(0));
  });

  it('未提交草稿会在重新打开表单时恢复，点击取消后清除', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { unmount } = render(
      <ApplicationForm mode="create" existing={[]} onSubmit={onSubmit} onCancel={onCancel} />,
    );

    await user.type(screen.getByLabelText('公司名称'), '草稿公司');
    await user.type(screen.getByLabelText('备注'), '尚未提交的备注');
    unmount();

    render(<ApplicationForm mode="create" existing={[]} onSubmit={onSubmit} onCancel={onCancel} />);
    expect(screen.getByLabelText('公司名称')).toHaveValue('草稿公司');
    expect(screen.getByLabelText('备注')).toHaveValue('尚未提交的备注');

    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('非终态记录公司+岗位重复时阻止提交', async () => {
    const user = userEvent.setup();
    const existing = [makeApplication({ status: '已投递' })];
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ApplicationForm mode="create" existing={existing} onSubmit={onSubmit} onCancel={() => {}} />,
    );

    await user.type(screen.getByLabelText('公司名称'), '星河科技');
    await user.type(screen.getByLabelText('岗位名称'), '前端开发实习生');
    await user.click(screen.getByRole('button', { name: '保存投递记录' }));

    expect(
      await screen.findByText('已有相同公司和岗位的进行中记录，请查看或编辑原记录'),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('编辑模式回填原记录、锁定状态，并为终态禁用下一步日期', () => {
    const record = makeApplication({ status: 'Offer', nextActionAt: '', notes: '等待确认' });
    render(
      <ApplicationForm
        mode="edit"
        initial={record}
        existing={[record]}
        onSubmit={vi.fn()}
        onCancel={() => {}}
      />,
    );

    expect(screen.getByLabelText('公司名称')).toHaveValue('星河科技');
    expect(screen.getByLabelText('投递状态')).toBeDisabled();
    expect(screen.getByLabelText('投递状态')).toHaveValue('Offer');
    expect(screen.getByLabelText('下一步日期')).toBeDisabled();
    expect(screen.getByLabelText('备注')).toHaveValue('等待确认');
    expect(screen.getByRole('button', { name: '保存修改' })).toBeInTheDocument();
  });

  it('编辑自身记录不判定重复，并提交完整字段', async () => {
    const user = userEvent.setup();
    const record = makeApplication();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ApplicationForm
        mode="edit"
        initial={record}
        existing={[record]}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );

    const notes = screen.getByLabelText('备注');
    await user.clear(notes);
    await user.type(notes, '更新后的备注');
    await user.click(screen.getByRole('button', { name: '保存修改' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        company: '星河科技',
        position: '前端开发实习生',
        status: '已投递',
        notes: '更新后的备注',
      }),
    );
  });
});
