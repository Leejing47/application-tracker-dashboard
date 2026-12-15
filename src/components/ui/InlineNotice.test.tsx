import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InlineNotice } from './InlineNotice';

describe('InlineNotice', () => {
  it('成功提示使用 status 角色，展示标题和内容', () => {
    render(
      <InlineNotice tone="success" title="保存成功">
        投递记录已更新
      </InlineNotice>,
    );

    const notice = screen.getByRole('status');
    expect(notice).toHaveAttribute('data-tone', 'success');
    expect(notice).toHaveTextContent('保存成功');
    expect(notice).toHaveTextContent('投递记录已更新');
  });

  it('错误提示使用 alert 角色，并可关闭', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <InlineNotice tone="error" onDismiss={onDismiss}>
        模拟接口失败，请重试
      </InlineNotice>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('模拟接口失败，请重试');
    await user.click(screen.getByRole('button', { name: '关闭提示' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('未传 onDismiss 时不渲染关闭按钮', () => {
    render(<InlineNotice tone="info">共 7 条投递记录</InlineNotice>);

    expect(screen.queryByRole('button', { name: '关闭提示' })).not.toBeInTheDocument();
  });
});
