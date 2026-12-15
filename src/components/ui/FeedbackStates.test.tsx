import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';

describe('EmptyState 与 LoadingState', () => {
  it('空状态展示标题、说明与操作入口', () => {
    render(
      <EmptyState
        title="还没有投递记录"
        description="新建一条投递后即可开始追踪进度。"
        action={<button type="button">新增投递</button>}
      />,
    );

    expect(screen.getByText('还没有投递记录')).toBeInTheDocument();
    expect(screen.getByText('新建一条投递后即可开始追踪进度。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '新增投递' })).toBeInTheDocument();
  });

  it('加载状态通过 status 角色播报默认文案', () => {
    render(<LoadingState />);

    const loading = screen.getByRole('status');
    expect(loading).toHaveTextContent('正在加载…');
    expect(loading).toHaveAttribute('aria-live', 'polite');
  });

  it('加载状态支持自定义文案', () => {
    render(<LoadingState label="正在保存投递记录…" />);

    expect(screen.getByRole('status')).toHaveTextContent('正在保存投递记录…');
  });
});
