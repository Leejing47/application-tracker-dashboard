import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi, MockApiError } from '../../api/mockApi';
import type { Application } from '../../domain/application';
import { ApplicationDetail } from './ApplicationDetail';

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
    notes: '留意邮件回复',
    updatedAt: '2026-12-15T08:00:00.000Z',
    ...overrides,
  };
}

function renderDetail(application: Application, applications?: Application[]) {
  const onRefresh = vi.fn().mockResolvedValue(undefined);
  const onNotify = vi.fn();
  const onNavigate = vi.fn();
  render(
    <ApplicationDetail
      applicationId={application.id}
      applications={applications ?? [application]}
      onRefresh={onRefresh}
      onNotify={onNotify}
      onNavigate={onNavigate}
    />,
  );
  return { onRefresh, onNotify, onNavigate };
}

describe('ApplicationDetail', () => {
  beforeEach(() => window.sessionStorage.clear());

  it('仅展示合法的下一状态，选择撤回时展示说明', async () => {
    const user = userEvent.setup();
    renderDetail(makeApplication({ status: '已投递' }));

    const select = screen.getByLabelText('下一状态');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      '请选择下一状态',
      '笔试',
      '面试',
      'Offer',
      '已拒绝',
      '已撤回',
    ]);
    expect(screen.getByRole('button', { name: '更新状态' })).toBeDisabled();

    await user.selectOptions(select, '已撤回');
    expect(screen.getByText('撤回说明')).toBeInTheDocument();
    expect(
      screen.getByText('撤回后记录仍保留在看板并参与统计，但状态会锁定为终态，无法继续推进。'),
    ).toBeInTheDocument();
  });

  it('终态记录锁定状态，不提供下一状态选择', () => {
    renderDetail(makeApplication({ status: 'Offer', nextActionAt: '' }));

    expect(screen.getByText('终态记录已锁定')).toBeInTheDocument();
    expect(screen.queryByLabelText('下一状态')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '更新状态' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '编辑信息' })).toBeInTheDocument();
  });

  it('更新状态成功后刷新共享数据并给出反馈', async () => {
    const user = userEvent.setup();
    const application = makeApplication();
    const transitionSpy = vi
      .spyOn(mockApi, 'transitionApplication')
      .mockResolvedValue({ ...application, status: '面试' });
    const { onRefresh, onNotify } = renderDetail(application);

    await user.selectOptions(screen.getByLabelText('下一状态'), '面试');
    await user.click(screen.getByRole('button', { name: '更新状态' }));

    await waitFor(() => expect(transitionSpy).toHaveBeenCalledWith('app-1', '面试'));
    await waitFor(() => expect(onRefresh).toHaveBeenCalledTimes(1));
    expect(onNotify).toHaveBeenCalledWith('状态已更新为 面试');
    expect(screen.getByLabelText('下一状态')).toHaveValue('');
  });

  it('更新状态失败时保留所选状态并允许重试', async () => {
    const user = userEvent.setup();
    const application = makeApplication();
    vi.spyOn(mockApi, 'transitionApplication')
      .mockRejectedValueOnce(new MockApiError('MOCK_FAILURE', '模拟接口失败，请检查网络后重试'))
      .mockResolvedValueOnce({ ...application, status: '面试' });
    const { onNotify } = renderDetail(application);

    await user.selectOptions(screen.getByLabelText('下一状态'), '面试');
    await user.click(screen.getByRole('button', { name: '更新状态' }));

    expect(await screen.findByText(/模拟接口失败，请检查网络后重试/)).toBeInTheDocument();
    expect(screen.getByLabelText('下一状态')).toHaveValue('面试');
    expect(screen.getByLabelText('下一状态')).toBeEnabled();

    await user.click(screen.getByRole('button', { name: '重试更新状态' }));
    await waitFor(() => expect(onNotify).toHaveBeenCalledWith('状态已更新为 面试'));
  });

  it('编辑信息时调用更新接口，成功后返回详情并提示', async () => {
    const user = userEvent.setup();
    const application = makeApplication();
    const updateSpy = vi
      .spyOn(mockApi, 'updateApplication')
      .mockResolvedValue({ ...application, notes: '更新后的备注' });
    const { onRefresh, onNotify } = renderDetail(application);

    await user.click(screen.getByRole('button', { name: '编辑信息' }));
    expect(screen.getByRole('heading', { name: '编辑投递记录' })).toBeInTheDocument();
    expect(screen.getByLabelText('投递状态')).toBeDisabled();

    const notes = screen.getByLabelText('备注');
    await user.clear(notes);
    await user.type(notes, '更新后的备注');
    await user.click(screen.getByRole('button', { name: '保存修改' }));

    await waitFor(() =>
      expect(updateSpy).toHaveBeenCalledWith(
        'app-1',
        expect.objectContaining({ notes: '更新后的备注', status: '已投递' }),
      ),
    );
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(onNotify).toHaveBeenCalledWith('投递记录已更新');
    expect(
      await screen.findByRole('heading', { name: '星河科技 · 前端开发实习生' }),
    ).toBeInTheDocument();
  });

  it('删除前二次确认，取消不删除，确认后返回看板并刷新', async () => {
    const user = userEvent.setup();
    const application = makeApplication();
    const deleteSpy = vi.spyOn(mockApi, 'deleteApplication').mockResolvedValue({ success: true });
    const { onRefresh, onNotify, onNavigate } = renderDetail(application);

    await user.click(screen.getByRole('button', { name: '删除记录' }));
    const dialog = screen.getByRole('dialog', { name: '确认删除投递记录' });
    expect(dialog).toHaveAccessibleDescription(
      '确定删除「星河科技 · 前端开发实习生」吗？删除后无法恢复，也不再参与统计。',
    );

    await user.click(within(dialog).getByRole('button', { name: '取消' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(deleteSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: '删除记录' }));
    await user.click(screen.getByRole('button', { name: '确认删除' }));

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith('app-1'));
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('#/board'));
    expect(onNotify).toHaveBeenCalledWith('投递记录已删除');
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('删除失败时保留确认弹窗并允许重试', async () => {
    const user = userEvent.setup();
    const application = makeApplication();
    const deleteSpy = vi
      .spyOn(mockApi, 'deleteApplication')
      .mockRejectedValueOnce(new MockApiError('MOCK_FAILURE', '模拟接口失败，请检查网络后重试'))
      .mockResolvedValueOnce({ success: true });
    const { onNavigate } = renderDetail(application);

    await user.click(screen.getByRole('button', { name: '删除记录' }));
    await user.click(screen.getByRole('button', { name: '确认删除' }));

    expect(await screen.findByText('删除失败')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '确认删除投递记录' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '重试删除' }));
    await waitFor(() => expect(deleteSpy).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('#/board'));
  });

  it('记录不存在时展示空状态并可返回看板', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <ApplicationDetail
        applicationId="missing"
        applications={[]}
        onRefresh={vi.fn().mockResolvedValue(undefined)}
        onNotify={vi.fn()}
        onNavigate={onNavigate}
      />,
    );

    expect(screen.getByText('找不到这条投递记录')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '返回看板' }));
    expect(onNavigate).toHaveBeenCalledWith('#/board');
  });
});
